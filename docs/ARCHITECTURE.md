# Architecture

Static site, no build. `index.html` loads `js/app.js` as an ES module. `sw.js` caches files for offline use.

## Independent work across Ruleta

[Area guides A–G and coordinator](areas/README.md) · [Goal instructions](RESEARCH-GOALS.md)

**Product map, proposed boundaries.** At the highest level we build the course, teach a person and run the app. A library can do useful work in just one of these places. Independence means a team can demonstrate a result with fixed inputs from the neighbors. It does not require separate apps, servers or copies of progress.

| Work area | Owns | Can work independently with | Must agree on |
|---|---|---|---|
| Language resources and editing | Importing, licensing, checking and linking Spanish and French meanings, expressions, grammar, examples and context | A held-out list of meanings and counterexamples | Stable IDs, sources, constraints and uncertainties |
| Course and curriculum | Communicative outcomes, prerequisites, subject and skill sequence, usefulness and frequency | A frozen catalog and equal learning budgets | Target IDs, alternatives and milestones. Course priority must survive gaps in the generator. |
| Practice and conversation | Constructing activities, roles, dialogue turns, accepted alternatives and explanations | A supplied task request and sample answers, without a learner database | What the prompt gave away, intended meaning and observations. Test generation and grading separately. |
| Personal tutor | Memory, evidence, spaced review, diagnosis, pacing, challenge and what Continue requests next | Scripted histories and a fixed task bank | Learner intent, bookmark, target, allowed support and one saved observation per attempt |
| Goals and calendar | Allocating lessons over dates, estimates, catch-up, completed work and actual practice days | A sample course, dates and a completion history | Stable lesson links, historical completion and credit for work done early |
| Experience and navigation | Home, map, search, reference, onboarding, settings, exercise controls, feedback and Back | Mock lessons, synthetic states and actual click paths | The chosen destination, return point, draft, visible next action and accessibility |
| Device and data services | Offline content and updates, speech capabilities, profile storage, sign-in, backup and recovery | Synthetic profiles, device states and version changes | Versioned data, isolation, restore, failure and fallback behavior |

**A test for the boundaries.** Move a trip date. The plan changes, the language facts and learner evidence stay fixed. Replace a grammar library. Its outputs must pass a shared set of task checks without changing the calendar. Disable speech. Typed practice keeps the same target. Start a lesson from a calendar day. Its unit, return destination and earned evidence must survive a restart. These cross-area checks complement the [integration review](INTEGRATION.md).

**Parallel work.** The [reuse experiments](ENGINE-RESEARCH.md#small-reuse-trials) support any row. Keep them independent of the team building the product. While a component is tested, the curriculum can be compared on a fixed catalog, the tutor replayed on synthetic histories, and existing broken destinations or update loops checked against the current app. Wait for the teaching decisions before redesigning what Continue promises. Bring the parts together through a short learner journey before expanding the feature.

## Learning systems

**Design proposal for R273–275 and R277.** The [north star](LEARNING-DESIGN.md#north-star) is one learner experience. These are decisions we can test and change independently inside the offline app. Some already have implementations. The full loop remains experimental.

### Three views of the same lesson

1. **Design the course.** Describe what Spanish makes possible and decide which abilities are worth teaching in what order. The course can exist before anyone signs in.
2. **Teach one person.** Use their goal, history and place in that course to choose the next target, how to practise it and how much support to give. Create a task, interpret their answer and remember what they demonstrated.
3. **Deliver the experience.** Continue, a calendar day, a selected verb and a dialogue can all use that loop. The calendar budgets work over dates. The interface carries the learner's intent, where to return and the next action. Offline storage and backup preserve that state. A change of date, screen or device should never create evidence of learning.

### Who decides what

| Decision | What it passes on | How to test it in isolation |
|---|---|---|
| Language knowledge | Stable IDs for meanings, forms, patterns and relationships, with sources and confidence. Separate grammatical requirements and intended meaning from preferences such as what people wear in the rain. | Hide whole families and situations. Check discovered links, missing links, exceptions and review time against independent judgments. |
| Curriculum | Ordered communicative goals, prerequisites, useful vocabulary and alternative paths. See [how to compare sources](CURRICULUM-PLACEMENT.md#comparing-curricula). | Rank the same reviewed catalog several ways. Inspect what a learner can actually say at each milestone. |
| Learner memory | Evidence by skill, context, time and help received. Keep meaning, inflection and independent use distinguishable. Links suggest possibilities for practice. | Replay identical observations. A revealed answer, a duplicate save or a related word must never create independent recall. |
| Next activity and pacing | One goal and a reason to introduce, retrieve, contrast or combine it. Read the course, learner memory, bookmark and explicit scope. | Replay successive [Continue decisions](LEARNING-DESIGN.md#what-continue-means) with a fixed bank. Check advancement, recovery from difficulty and return from chosen review. |
| Teaching method and difficulty | A request specifying what the learner has to supply, the kind of question, familiar context, cues and allowed variation. | Hold the goal fixed. Compare a short explanation, discrimination, recall and full production. Check that help leaves the intended decision for the learner or is recorded as help. |
| Task generation | An authored or composed prompt, intended meaning, expected decisions, accepted alternatives and what the prompt already reveals. Report unsupported requests so the caller can choose another example. | Supply requests by hand. Inspect unseen combinations for meaning, grammar, varied situations, repeated pairs and accidental difficulty. |
| Assessment | Observations for learner memory. Distinguish communicative success, demonstrated choices, specific errors and uncertainty. | Feed in reviewed paraphrases, partial answers and ambiguous mistakes without a generator. Check false credit and false rejection separately. |

Only learner memory applies an observation to progress, once. Use shared identifiers and small examples at these boundaries. A new relation, source, exercise or generator should be replaceable without rewriting every consumer. Keep [the extension test](ENGINE-RESEARCH.md#extending-the-engine) and a working fallback for gaps.

### What changes independently

Consider a learner who knows *botas* and *manzanas* and is learning to express likes. The course introduces agreement with the thing liked. The scheduler chooses that target today. Teaching might begin with *Me ___ las botas* and a choice between *gusta* and *gustan*. A later French cue, *J’aime les pommes*, requires the learner to supply the whole reply. Generation changes the situation and checks the article and number. Assessment of *Me gusta las manzanas* can isolate the agreement mismatch while preserving evidence for *manzanas*. One slip leaves uncertainty about the cause. A later contrast with a singular noun helps check it. A suitable paraphrase can communicate the preference while leaving *gustar* untested.

- **New material** could be *encantar* in a short, supported example. **Greater difficulty** could mean using only familiar words to explain a preference without a cue. Test the teaching method separately by keeping the same reply and support while comparing a brief explanation before practice with feedback after an attempt. **Transfer** changes the situation in which a known decision is required. All three can vary separately.
- **Pace** changes how often new targets enter. Treat roughly 60–80% success as a hypothesis about sustained challenge. Compare similar independent attempts over time. Do not aim for errors or hold back a successful learner to hit a percentage. Preserve chosen drills and give completed review a way forward.
- **Longer-term progress** needs evidence across time and contexts. A harder prompt, a later curriculum position, a completed task and a stable skill are different facts.

### Research order

Start with one shared pack of reviewed goals, vocabulary, example requests, answers and synthetic histories. Agree on the intended meaning and what would count as evidence. Then separate the investigations.

- **Language data and composition** are the first feasibility risk. Can we reuse a relationship in a new unit without hand-picking every combination? Compare data discovery on fixed examples and generation on verified data before joining them.
- **Curriculum ordering** can proceed in parallel on the current catalog. Freeze task difficulty and learner history. Do not let the easiest words to generate determine what deserves teaching.
- **Assessment and adaptation** can use hand-checked replies and scripted histories before generation is reliable. First vary assessment with the same answers, then vary scheduling with the same observations, then vary support for the same target.

Join the parts early in one offline journey through introduction, practice, a different unit, a delayed check and the next Continue. Trace the reason for each choice, the exact credit, the return destination and any fallback. Compare with the existing path. A passing simulation establishes behavior. Whether people remember more requires later learner evidence. Save failures by the decision that caused them in the [research record](ENGINE-RESEARCH.md#evidence-for-the-north-star). Keep broad UI changes dependent on that evidence.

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

## Daily goals · 1.61

An absent `settings.learningGoal` uses the existing numeric `settings.goal` and `dayCount`. The optional plan selects either a word count and theme IDs or a level and local deadline. Word evidence can carry a local `firstWin` date for an individual meaning. Objective records can carry a `firstPass` date. Never synthesize those dates from earlier scores. There is no stored transcript or separate widget database. The [goal rules](GOALS.md) also cover the single streak, daily rollover and the difference between a word win and a level objective.

Older releases can reject unknown evidence fields. If a rollback is necessary, keep the new evidence validator and save model in the restoring build. Avoid opening the same progress in parallel browser tabs on different versions.

## Chapters
js/chapters.js holds story prompts. js/trip.js builds fixed sessions using the same item keys and conjugator as free roulette. Errors feed normal review. js/itinerary.js presents the route. The optional badges array in ruleta.v1 stores zero-based "stop-lesson" IDs, with lesson 2 denoting the mixed challenge. Old saves default to an empty list. No XP is reset.

## Grammar path and speech
The course field on ruleta.v1 counts consecutive rounds passed, from 0 through 24. coursePassed contains out-of-order wins above that prefix. courseStep is an optional recommendation, never a grade. A result of 4/5 or 5/5 adds the selected win and merges any consecutive wins. Old saves work with an empty list and no pointer. Keep five-card rounds and search on the same course.js IDs.

The [session planner](NEXT-STEP.md) uses settings.sessionId and settings.sessions keyed by pack ID. Each session stores slot identities, due review keys, cycle, scene, cursor, assistance and one outcome code per submitted or skipped turn. The UI reconstructs reviewed rows through free-engine.js and frames.js. Validate shape, keys and cursor before use. A removed personal card leaves one skipped slot. Unsupported plans can be rebuilt without touching word evidence. Keep transcripts and draft answers out of the bookmark.

Vuelta accepts one result prefix per scene, including empty gaps before a later scene. The active cursor must equal that prefix length. Bookmarks preserve assistance and preview state elsewhere. Each scene has at most one return entry with two catalog surfaces, a frame index, a local date and help or completion flags. Resolve the surfaces against the original groups before rendering. Returns can survive a route replay. The delayed exercise uses the same free-practice assessor. Only the sentence earns credit when an accepted paraphrase omits the targeted expression.

The daily goal uses countPractice in store.js. One submitted exercise adds one attempt across the main modes, including a supported answer or error. A completed free dialogue with input counts once. A skip, passive lookup, automatic reveal or ungraded retry earns nothing. Verb grading counts by default. Paths with their own submission count pass count:false to grade. The streak updates once per local date, independent of XP, verb total or a settings edit. The standalone pronunciation challenge keeps its own score.

mic.js and voice-input.js use browser SpeechRecognition. Automatic start defaults on after interaction and waits for playback. Saved opt-outs persist. Importing a backup disables automatic recording. Closing help does not resume recording. The browser may process audio remotely and need a connection. Ruleta persists neither audio nor transcripts. spoken.js compares words to a conjugation or guided example. Free practice also recognizes the whole line when completing a blank. A mismatch permits retry. Playback uses the current autoplay and rate settings. Quick settings reuse the same controls and event handlers as Réglages.

correction.js identifies an isolated edit between a shared prefix and suffix. repairs.js keeps at most 40 distinct target and cue pairs in repairs on ruleta.v1. A cue comes from the model with one word replaced by a blank. Legacy saves start empty. Validate imported rows. Five at a time appear under Mots à reprendre. Only independent exact recall removes a pair. The exercise awards no mastery for the original phrase. Never infer a new card sense from spelling alone. Full sentence attempts do not penalize all their component words.

target-kind.js supplies the same word, expression and phrase heuristics to the editor and practice tools. Quiz and Sprint prefer three distractors of matching shape when available. The editor must review homonyms. gloss.js combines local word forms, conjugations, notebook entries and exact Spanish dictionary matches. Lookups exclude controls and assessed answer buttons.

## Search and navigation

The offline index in `js/search-index.js` builds from the catalog, course units, tense forms and metadata. The search controller in `js/search.js` uses `suggestions()` to show up to four destinations. Use `search()` only to inspect full index coverage. Keep individual words within Lexique. Exact verbs and inflected forms may open the shared table. An exact word can highlight a card after its topic is opened. Compound queries such as *verbes émotions* store a word class and group ID in history, then filter the same source cards for browsing and practice. Test broad and exact queries through the compact list when adding content. Query and scroll state live in browser history. A single active venue draft can be held in memory across a lookup. The dialogue returns through the same in-memory draft. Close and detach it before lookup, then reopen the same turn with manual voice input. A second suspended venue replaces the earlier one. Reloading starts a fresh question.

When extending Ruleta:

1. Append topics and goals so saved IDs keep their meaning. Use the stable source card key from `js/stars.js`. Keep display order independent of storage order. Add each place once in `js/catalog.js` with a permanent slug, icon, aliases and goals. Use the same slug in `js/situations.js` for phrase patterns and `js/dialogue.js` for scenes. For a world pin, pair the link in `index.html` with coordinates in `js/plaza.js` and a fallback in `css/plaza.css`. The suggested route in `js/route-plan.js` can change independently. See [lesson rules](LESSONS.md).
2. Assign a grammatical type, semantic family and subcategory in `js/taxonomy.js`. Add relevant situation tags. For example, *la rodilla* is a noun under *Sport et santé → Jambes et pieds*, also tagged for running. Lists for these properties are generated from the same cards. Curate only a few mixed collections on the opening screen. The section map supplies the tile, title and search entry together.
3. Catalog cards, groups, verb forms and course stops are indexed automatically. Add aliases for common ways a learner might ask. For a new venue activity, add its ID, label, aliases and hint to `activities` in the catalog. Attach its action to `panels` or `overlays` in `js/contexts.js`. The tabs and search shortcuts for every place come from that same list. For a standalone page, register a destination and connect its action to the controller. Add an icon and preserve access restrictions. Use the search controller’s Back behavior and test queries with accents, phonetic aliases and ambiguous forms. Search uses local matches and selected aliases. It does not translate arbitrary input.
4. Run `node --test tests/*.test.mjs`, `python3 scripts/import-cafe.py --check` and `python3 scripts/smoke.py`. Check offline navigation, old saves, out-of-order grammar wins and microphone state after a lookup. Bump the cache version and include new modules and assets in `sw.js`.

### Reusable icons

The offline sprite uses a selected subset of [Phosphor Icons](https://github.com/phosphor-icons/core) 2.1.1 under the [MIT license](../vendor/phosphor.LICENSE). The generator maps the secondary fill to a CSS variable. To refresh it, run `npm pack @phosphor-icons/core@2.1.1 --ignore-scripts` in a temporary directory, then `python3 scripts/icons.py /path/to/phosphor-icons-core-2.1.1.tgz` from the repo. No runtime package or image generation is required.

## Map and shared units

[Atlas](ATLAS.md) derives the map from `mapTopics` and the existing verb board. Keep topic IDs stable. Group and order them in `js/unit-path.js`. The source of a medal is the topic’s earned level or the corresponding verb skill. A filter, a new city and a change of order have no score of their own. `#rondes` keeps the original course and its independent progress.

The same search button moves between views. Preserve it on local map redraws as well as route changes. The `unit_routes` browser test opens all destinations, filters, closes a lesson and goes to Lexique offline.

## Personal vocabulary

- The source catalog remains immutable. In `js/notebook.js` a personal card has a persistent `mine-` ID, Spanish, French, grammatical class and category. Optional fields include English, tags, example, translation, tip, note and the original dictionary headword. Use the private ID for editing. Use `keyFor` for stars, review and practice. A new card with a unique bilingual match can share `catalogKey` with that meaning. Standalone cards with earlier history keep their original keys.
- `notebook.cards`, optional `notebook.drafts` and `notebook.notes` are local to the existing save and its backups. A draft without French stays out of practice. The `mine:` topic uses the shared practice screen once any translated card exists. Validate before restore. Older saves work without the field. Reject a failed write in the editor. Only the learner can confirm deleting their own card. Removal clears evidence and stars owned by that private ID. A shared catalog meaning keeps its evidence and star. Backups contain private notes. No cloud account or device sync.
- `js/library.js` joins the notebook to canonical catalog groups at read time. Use the same group objects and replace the cards array on edits. Resolve class, bilingual hints for unclassified nouns, category aliases, comma-separated tags and subtheme parents. Manual categories override hints. A–Z adds all catalog verbs. Keep built-in indices stable and sort at display time. On an exact ES/FR overlap prefer the editable private row in the list. New words enter Libre vocabulary via extraWords, leaving graded pools and reviewed sentence slots unchanged.
- `js/lexicon.js` displays those lists and favorites. Render user strings as text. Global search includes personal topics and tag matches, retaining the four-destination limit. Detailed note lookup belongs inside Lexique. Ambiguous word matches should leave the choice to the learner. Exercise controllers can use personal cards for recall and eligible choice quizzes. When a private example and its translation contain a usable target, `exampleLines` and `withLibrary` supply a sense-keyed Libre row. Graded levels, authored dialogue roles and unrelated homonyms remain independent.
- `js/verb-roster.js` supplies the same conjugations for lessons, table, filters, roulette and review. Resolve curated examples first, then the [offline forms](VERB-DATA.md). A supported private verb joins Tous and Mes ajouts. The 20/40 subsets remain fixed. Retain inactive review evidence after deletion without scheduling removed personal verbs. Never infer regularity from an ending alone.
- `js/notebook-ui.js` loads on demand. The service worker caches the editor and [dictionary](DICTIONARY.md) for offline use. Exact matches can suggest fields. Offer separate options for ambiguous words. Save gaps for the [private handoff](ATLAS.md#complete-private-fields) in `js/notebook-exchange.js`. Preview and validate missing fields against the original snapshot before applying them. Never replace the reviewed course with generated candidates. Keep the dictionary data license and history links intact.

## Word routes · 1.62

`word-home.js` projects individual bilingual meanings from the normal unit order. The search sheet uses `filter-menu.js` with inclusion and exclusion. Only explicit selections persist as `settings.wordThemes` and `settings.wordOmit`. The earlier single `wordTheme` remains readable. No membership or grades are copied to a separate word path.

`similar.js` indexes short spelling fragments on demand, scores candidates using edit distance and prior evidence, and reuses the quiz deck’s collision checks. The current group and previous-group exclusions live only in memory. `free.js` uses the ordinary introduction, word quiz, independent recall and feedback. `correction.js` and `quiz.js` share contrast notes. No fuzzy key can grant answer credit.

[Local handoff](CONTENT-CHECKS.md#personal-additions-at-release-time) keeps imports and reports out of the shipped app. Existing personal entries stay editable. Drafts cannot be scheduled.

## Cross-topic review

[The audit](MEMORY.md) identifies shared and independent behavior. `study-cards.js` resolves published and private review keys. `memory.js` projects existing word and verb evidence into a temporary practice set. `review.js` owns the four bands and ordering. `memory-ui.js` launches the regular word flow or passes a verb subset to `makeSession`. Importing or deleting a notebook card replaces the cards array and invalidates both search and membership indexes.

## Ritmo word evidence

Existing keyFor resolves the Spanish/French pair or a stable explicit ID. Matching headwords do not by themselves identify a meaning. The optional evidence object on ruleta.v1 holds per-key boolean flags for shown, recognized, assisted, recalled, known and missed. Missing records start empty. Legacy positive wordReview levels preserve Sprint eligibility. A successful independent recall can unlock speed practice early without changing the due date. A miss or assisted recall suspends eligibility until a new independent success. A correct supported choice schedules review. It cannot unlock Sprint. Metadata-only notebook edits retain history. Changing the ES/FR pair removes obsolete review evidence for that personal ID.

The generator draws from reviewed patterns, preserves one sense key across packs, weights new and missed meanings and keeps a nonzero chance for familiar ones. Current hint fading still uses the family and tense heuristic in lesson.js. The mini-drill never advances gates and ignores already shown forms for grading. Timed scores remain independent of grammar and course progress.

## Continuous topic practice (Flujo)

- `js/free-data.js` retains stable bilingual cards and simple frames. `js/frames.js` validates compatible named slots shared with the [authoring tool](UNIT-DRAFTS.md). `examples(id)` and `variations(id)` are separately enumerable for audits. Pools are cached per opened topic. Check product size before adding a new dimension.
- `js/flow.js` selects a meaning before choosing a sentence so a large set of combinations cannot dominate a topic. One session tracks recent prompts, Mix chains and spaced retries. A filter change applies to future sentences. `js/free.js` coordinates controls, assisted introductions, microphone and modal return. `js/flow-feedback.js` grades a submitted answer and isolates single-word repairs.
- `js/exchange.js` pauses at each decision. Only an accepted option advances the plan. Each topic supplies a branching generator and supported focus words. `js/exchange-ui.js` keeps drafts and history in memory. An uncertain transcript stays editable. An unfamiliar phrasing can be matched to a specific intent by the learner. The next milestone waits for the end of the exchange.
- Local `flowSkills` records right, help, miss and self counts by task and sense key, conjugation key or complete conversation topic. Old backups default to an empty object. No speech or learner text goes into these counters. Optional `flowName` and `flowCity` settings are part of local backups and may be spoken when used in dialogue. `flowTense` and `flowInf` store preferences. Unsupported filters fall back to available forms for the topic.
- Only independent word recall unlocks Sprint. Its continuous variant shuffles one deck at a time and keeps a cumulative score. Five and thirty retain their end-of-round repair and finale.

## Compás • 1.16.0

See [progression rules](TOPIC-PRACTICE.md#approved-progression-and-initial-calibration). The local `topicProgress` object is optional in legacy saves. It contains per-pack ordered tiers of stable meaning keys, an earned count, manual choice or automatic recommendation, local active/seen/weak evidence and a dialogue counter. Store at most three local success dates per stage and twenty first-attempt results per exercise family. No raw answers or audio. Global word evidence remains independent. Changing a translation can change its key, so migrate that key or retain the original explicit ID when editing the catalog.

- `js/levels.js` scopes targets and promotion evidence. A pack may provide its own ordered `starters` list. Snapshot membership protects a started stage when the data expands. `js/flow.js` applies these scopes alongside filters, group sizes and retries. An explicit tense can still surface a target beyond the level. `js/free.js` routes practice, scoped Sprint and demonstrated dialogue meanings into the same history.
- `js/frames.js` joins supporting senses to the selected noun using reviewed surface forms in each language. `js/flow-feedback.js` distinguishes agreement, a known contrast, a reviewed equivalent and a comparison the learner must decide. Only a mapped supporting error receives per-sense attribution. Unknown language cannot safely be scored automatically.
- `js/exchange.js` returns actual learner evidence shared by approved variants, never partner text. The UI shows regional notes with relationship and neutral wording. A completed scene advances its sequence even if the learner needed support. Assisted answers cannot create independent mastery.
- `scripts/subject.mjs`, `scripts/draft-pools.mjs` and `scripts/draft-unit.mjs` reuse compatible slot groups and identify unmapped senses. See [authoring](UNIT-DRAFTS.md). Publishing a new full pack still requires approved phrases, linked dialogue goals, tests, art and registration.

## Impulso • 1.17.0

- `topics.js` uses stable catalog positions and collection IDs. Keep the topic array append-only. Pass a vocabulary-only set to `createFlow` as the fourth argument. A group has choices and recall until its own bilingual frames and branching conversations pass review. Keep earned stages and global sense keys when adding support.
- `topicProgress[id].pace` is optional. Stage days, earned rings and conversation sequence survive export. Starting an exchange advances its sequence without grading. A confirmed missed sense is saved at the decision, before the final dialogue callback. Never persist spoken or typed attempts.
- `mistakes.js` joins unresolved review records to the catalog, venue models, authored intentions and notebook. Use the latest explicit recall flag before older due-date flags. Spaced review and active mistakes have different lifetimes. Avoid putting unsupported venue verbs in Roulette.
- `advance.js` tracks safe feedback actions. Use data-advance for a single ordinary next action and data-advance="off" for choices. Pause during speech output, nested help, a hidden tab or a manual hold. Keep score gates explicit.
- `mic.js` combines finalized segments from continuous Web Speech results, allows up to nine seconds of initial quiet and retries early silence within a bounded window. Each activity event refreshes the speech timeout. After a final segment allow 1.25 seconds for more speech. A unique Sprint choice can complete immediately. Browser and OS audio focus can override music and mic behavior.

## Mosaico • 1.18.0

- `topic-art.js` maps the stable catalog indices and collection keys to reusable renders. The shelf can reorder cards for display. Never reorder the underlying catalog. Every new topic needs a unique local render, an offline entry, a section and a search check.
- `known.js` reuses existing familiarity evidence and rule preferences. Self-reported knowledge can skip the introduction. It never writes a recall grade, favorite or stage score.
- `verb-filters.js` and `drill.js` classify conjugations using the table. A verb is irregular overall if any supported simple tense has irregular forms. The near future retains the infinitive. An unverified table may only match the ending. Keep the full pack for level persistence and supply a temporary `practiceItems` set for the scheduler, book and Sprint.
- `venue-lines.js` expands small bilingual frames. Every target in a sentence-enabled custom pack needs compatible rows. The scheduler enables gaps and production for such packs and keeps dialogue exclusive to authored exchanges. Test every headword, partner response, French slot, alternative and retry. Add a specific search shortcut without expanding generic results.

## Encuentro • 1.19.0

- The editor pipeline runs from `related.mjs` through `preview-subject.mjs`. `content-review.mjs` compares stable fingerprints with the reviewed catalog. The default checkpoint lists outstanding groups. Validation requires an explicit, single-group editorial decision. See [the protocol](RELATED.md).
- `social-data.js` supplies bilingual roles, exact sense pairs, optional serving forms, linked topics and approved bindings. `social.js` composes sentence rows and exchanges. It has no Gym, coffee or city branch. Shared utterances and controlled choices use the existing exchange UI. The scheduler retains all cards in vocabulary rotations, including meanings with no valid sentence.
- One practice sheet owns its memory, separated by role. The generator advances only on valid choices. Early exit clears the turn without grading or committing it. Existing authored scenarios still run through `exchange.js`. Filters never alter stored tier membership.

## Brújula • 1.20.0

- `group-practice.js` derives topic relationships from whole-set inclusion of stable sense keys. A listed category must be fully contained by its parent. `facet-<field>-<title>` is the existing search-list ID with a practice prefix. Preserve it or migrate it when renaming categories. The stored membership and reviews still use original keys. No new storage schema.
- Build a lazy index of reviewed scenario rows by sense. Match a reviewed social role only within an approved source group and restrict the role pool to the active cards. Existing examples can supply a target slot when the learner's group has no authored variants. Match observed words, never an arbitrary substring. An unknown personal card can practise recall immediately. Sentences require a usable example and translation.
- `lookup.js` opens over the current task. An actual search counts as help in free practice. `lookup-index.js` searches the local notebook, catalog, English cues and limited dictionary suggestions. The full dictionary is loaded on demand. Only the editor commits additions. Tap definitions use nearby text and the exact tapped occurrence. Controls remain interactive.
- Check small, mixed and single-card views in `tests/group-practice.test.mjs`. Rebuild the hourglass with the existing Blender kit using `scripts/topic-time.py`.

## Optional travel rewards

The [album](VOYAGE.md#how-to-change-it) is part of the local profile. The [engine](../js/souvenirs.js) receives plain metrics. It knows no vocabulary, exercise, scene coordinates, prices or animations. The campaign adapter reads existing records and translates them to metrics on load and on the existing save path. Rewards cannot change XP, word scores or scheduling. The renderer owns the current hunt and asks for a stamp only on a correct hit. Dated finds are ordered per scene. A duplicate or an out-of-order index is ignored.

Older profiles have no album. Reconcile qualifying destinations silently without inventing past discoveries. Preserve earned IDs across rule changes. Loading a damaged local album salvages independent learning history. Reject an invalid album on explicit import before writing any replacement profile. Cache all four new views, the original landscape and the modules as one release.
