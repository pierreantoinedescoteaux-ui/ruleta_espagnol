# Ruleta handoff

**[Current handoff](RESUME.md)** · Ritmo 1.51.0 remains public. The 1.52.0 [travel lesson](BRONZE-GOALS.md#lost-property) exercises approved alternatives in recall and conversation, with the original study keys preserved.

**1.54.0 trial.** [Meaning links](MEANING-MAP.md) reuse the existing 2,111 cards. Run the optional authoring comparison outside the checkout. Changes in the app use reviewed data only.

## Earlier handoff

**Vuelta 1.39.0 • main.** [Resume](RESUME.md) · [Learning grid](LEARNING-GRID.md) · [Roadmap](ROADMAP.md). The rest of this file records earlier iterations.

## Vuelta 1.39.0

Public GitHub Pages release from 5721fec at the original app URL. The previous public revision was 88b1c0a. The live app keeps the ruleta.v1 key. Preview origins require manual backup transfer through Réglages. See [installation](../README.md).

[Sessions](NEXT-STEP.md) support out-of-order practice, an independent second attempt and short later reviews. Free practice and sessions share reviewed language variants. The [rule book](RULE-LESSONS.md) has six lessons. Daily practice spans modes and remains separate from verb statistics. See the [simulated reviews](PLAYTEST.md). Keep Rumba 78b8834 for comparison.

## Rumba 1.38.0

[Guided practice](NEXT-STEP.md) links the existing bilingual frame engine to free practice, review and optional Sprint. Cali starts with production and accepts reviewed alternatives. [Rules](LEARNING-GRID.md) keep vocabulary practice scoped to the series. All grammar stops are open. [Storage notes](ARCHITECTURE.md) cover out-of-order wins and per-session bookmarks. Use feature/pista at f0f47ae for rollback. Its independent preview remains at /pista/.

## Pista 1.37.0

[Sentence guidance](NEXT-STEP.md) uses coach.js to classify narrow differences and choose one [review](MEMORY.md) from existing evidence. coach-ui.js shares the verb sheet and assembly controls across route, topic and venue surfaces. Set-scoped review uses the ordinary conjugation scheduler. No storage migration. Hilo remains the rollback point.

## Hilo 1.36.0

[Parcours · Cali](NEXT-STEP.md) uses path.js for bilingual frames, scheduling and shared word evidence, path-ui.js for practice, and settings.caliRoute for validated per-stop offsets. Older profiles default to the first goal. Keep the last free activity under settings.lastGoal. Test both through the hilo, path_bridge and seguir mobile flows.

## Foco 1.35.0

Use gapError in correction.js for an exact reviewed slot in a complete Spanish model. Attach the series’ transient Set to queueRepair and call repairButton at its checkpoint. Existing storage handles duplicate and translated rows. No new learner field. [Examples and limits](MEMORY.md).

## Seguir 1.34.0

The home action resolves settings.lastGoal against the catalog. A submitted attempt replaces it. A lookup or temporary filter does not. Review candidates use current membership and due dates. See [scope](NEXT-STEP.md).

## Rumbo 1.33.0

Use rounds.js for question counts and keep the new-word rate independent. The shared Sprint rotation stores up to 2,048 recent meaning keys. The example rotation stores up to 256 reviewed lines and counters. Old saves initialize both histories empty. Only the model text is kept, never the spoken or typed response. The guided home route remains a [design proposal](NEXT-STEP.md).

## Cadencia 1.32.0

Shared word cues keep a short target and its original progress key while showing the whole situation. Adaptive review and Sprint offer five or ten fresh words. The Sprint clock continues under speech, across score screens and through study breaks. Stage names stay off category headings. See [remaining checks](BACKLOG.md#current-priorities).

## Puentes • vocabulary inside grammar

The [practice groups](RULE-LESSONS.md) keep individual grades while the same scheduler powers word intake and format selection in topics and [Mémoire](MEMORY.md). The bus exercise now distinguishes a known verb substitution from a duration error. The vocabulary shortcut reuses reviewed cards and 12 additional meanings. [Sound settings](SOUND.md) keep the percussive feedback and make recorded praise optional. See [Resume](RESUME.md) for checks and remaining review.

## Claves • coordinated release

[Five rule pilots](RULE-LESSONS.md), [pace and prior knowledge](PACE-AND-RULES.md), [colors and time](TRIAL-COLORS.md) and [two topic trials](TRIALS.md) share one release. New dialogue moves are in js/intent-data.js and selected through js/intent.js. Existing authored stories retain their scripts. Restore Rituales from 15bbfb6. Rule evidence is optional in version 1 saves and backups.

## After Rituales • four-round planning checkpoint

Codex and Claude Code share the new batching policy. [Next cycle](NEXT-CYCLE.md) records the ten decisions, research, trial subjects and repeatable coverage checks. The two discovery trials exposed mismatched senses for senderismo and cita. Use the shared sense review before connecting generated responses. No learner-facing changes.

## After Rituales • design audit

The learner prioritizes transferable rules before mass expansion, an in-round intake control and an option to demonstrate prior knowledge. [Design findings and candidate scan](PACE-AND-RULES.md) distinguish these from current Mix, Sprint and the four-mode fast track. No runtime or save changes.

## Rituales 1.29.0

- The learner heard no praise after fast spoken answers. Automatic advance now leaves space for a matching recording after the model and before listening again. Try all six in Réglages → Audio. Check real Android audio routing separately.
- All seven shared dialogue roles use reviewed actions and follow-ups. Running, feelings and the older café dialogue use a separate exchange engine. Check those directly when changing behavior. See [generator trials](GENERATOR-AUDIT.md).
- The third source of practice, translated examples, now has a cross-topic check for ambiguous French cues. Keep the meaning attached to each exercise when introducing colloquial variants.

## Selección 1.28.0

[Tri express](MEMORY.md) brings existing Spanish knowledge into rotation with no retyping. The same progress is available in filtered lists and the toucan dictionary. [Music](SOUND.md) stays at half volume during recognition and retries interrupted playback. Physical phone testing remains open. Search [pasaste](VERB-DATA.md) for a question and response in the preterite.

## Pistas 1.27.0

A vocabulary miss could appear twice and produce an unanswerable « la ___ ». [Mes erreurs](MEMORY.md) now separates word recall, translated sentence blanks and exact verb retries. Older saves recover matching meanings or teach the model first. [Dialogue](GENERATOR-AUDIT.md) pairs exercises with appropriate actions in Gym and Salsa. Search *pec deck* for Musculation.

## Palabras 1.26.0

[Mes mots and Mémoire](MEMORY.md) use a single progress history. The personal list includes untested favorites and imports. Compatible sets inherit Sprint, practice modes and reviewed conversations. Venue sentences now share form grading. The [everyday audit](COVERAGE.md) found 167 of 170 targets after adding 46 meanings. One [introductions role](GENERATOR-AUDIT.md) supports neighborhood and family. Four [Spanish cheers](VOICE-SOURCES.md) have matching captions. Earlier preview saves stay isolated. Roll back to Memoria at 19167cf.

## Memoria 1.25.0

[Cross-topic practice and shared behavior audit](MEMORY.md) connects activity across books, vocabulary review, Sprint, verb drills, form search and roulette. Nine previously skipped topic verbs now reach the open roster. Previous level awards remain intact. The [everyday checklist](COVERAGE.md#the-49-checks) still has 49 candidates for content review.

## Rotación 1.24.0

[Production inventory](TOPIC-WORKFLOW.md) tested on [quantities](QUANTITIES.md) and [daily life](DAILY.md). The catalog grew from 418 to 520 senses, including [20 everyday verbs](DAILY-VERBS.md). [Coverage](COVERAGE.md) distinguishes taught targets, dictionary leads, offline forms and optional reading evidence. No CEFR labels shipped.

Personal cards join Libre rotations. Paired examples can feed sentence exercises. [Supported verbs](VERB-DATA.md) enter roulette and review. A shared counteroffer can change a plan and its recap. [Musical milestones](SOUND.md) reuse the dance sheet. Expressive recordings remain open.

## Topic production tools • feature/topic-workflow

[Reusable brief and character rendering](TOPIC-WORKFLOW.md) tested on two situations, a subject and a proposed category. A high overlap with generic verbs no longer drives visual suggestions. The Gym lift, Sprint duet and band regenerated byte for byte. No change to app size, learner saves or audio. Recorded praise still needs suitable voices and rights. Next, try the café action alongside common vocabulary and shared dialogue work.

## Familias 1.23.0

Gesto showed 67 roulette verbs in A–Z. It hid ten lesson verbs and personal verbs filed elsewhere. Literal category matching also missed aliases and parent groups. The new combined library leaves the 418 teaching cards, private IDs and level goals separate. A–Z shows 78 catalog entries plus personal senses. Import lookup is a much larger translation source with no guarantee of teaching examples or inflections.

Reviewed theme-7 first. Added regular *beber* to the -ER lesson and verified forms against [SpanishDict](https://www.spanishdict.com/conjugate/beber) and [RAE](https://dle.rae.es/beber). Contrast [tomar](https://dle.rae.es/tomar) in *tomo agua* and *tomo el bus*. The subject preview found 68 reviewed verb entries. Keep drinking verbs outside noun slots. Applied that rule to theme-17 next. Checked the drinks link, *¿Quieres pedir un tinto?*, twelve lines and 3/6/10/9-turn samples. No new dialogue role or dropped target. Generator audit found zero missing targets across 142 views.

Reviewed origin/main a66e427. Read CONTEXT.md for the original brief. The user wants a beginner-friendly first round and a more immersive Colombian setting. Preserve the existing French UI, offline support, local progress and active recall. Reuse suitable code and libraries. Prefer generated art for scenes.

## First playtest and proposed priorities

1. Speaking asks for a complete sentence before supplying the words. All 67 verbs and four tenses are active initially. Offer a guided first round alongside free play. Show a French intention, a Spanish sentence with the verb missing, and optional vocabulary help. Keep the same sentence through the reveal with a natural French translation. Keep typing scoped to the missing words.
2. Pair reviewed sentences with translations. Avoid arbitrary time and verb combinations such as “Soy de Canadá todos los días.” Example for salir, ustedes, near future — “Vous allez sortir danser ce soir ?” → “¿___ a bailar esta noche?” → “¿Van a salir a bailar esta noche?” Explain that salir a bailar means sortir danser. Fade support on repeat attempts.
3. Reproduced with one missed salir|irA|4 item in makeSession with review enabled. The second draw returned an unrelated saber item. Keep review within the chosen errors or end it when exhausted. Add a regression test.
4. Proposed art direction for approval — generate a single Valle de Cocora scene with mist, wax palms, coffee foliage and a painted chiva. Carry the same setting into play. Use yellow for the main action, deep blue for structure and red for accents. Keep text in HTML. Let a completed session advance the journey.

Existing conjugation suite passed 21 checks. Implemented in v1.1. The route uses existing XP with one shared landscape. The original findings below and above describe v1.0.

At 412×915 the home illustration cropped out the palms. Oral play showed “Vamos a comprar frutas mañana.” followed by a grammar note about eating. Use the actual example in the explanation — “On va acheter des fruits demain.” Keep the subject and action consistent.

## Journey branch

Version 1.2 is a private preview on feature/journey-chapters. The public release is 1.1. Keep the original five XP thresholds for returning players. Each challenge can unlock the next stop early. Lessons count completion and challenges use the learner’s self-grades. Guided prompts stay on for story cards without changing the free roulette preference.

Checked all 40 forms and legacy saves with node --test tests/*.test.mjs. Chromium at 412×915 covered two lessons, failed and passed challenges, all five stops and offline reload. Physical phone audio and real learner pacing remain unverified.

## Grammar path release 1.3

Supersedes the geography-first preview. The learner wants coherent tense families, teaching before recall, visible future material, and speech feedback. Keep the path independent of XP. Travel dialogue challenges are optional. Existing artwork is provisional. The next art pass should explore bold vintage graphic art. Avoid generic painterly scenery. Assess the style on one screen before generating a set.

Verified eight Node suites, the map at two mobile sizes, typed failure and retry into irregular present, simulated speech mismatch and success, and offline progress. Real es-CO speech recognition still needs physical phone testing.

## Companion to Speak

The learner uses Speak for AI conversation. Keep Ruleta useful for lookup, French grammar comparisons, quick pattern recognition and active recall. The learner explicitly requested multiple choice as an independent mode. Quizzes under Lexique do not update XP, the map or the error schedule. No Speak account or data exchange is involved.

Verified the eight themes on narrow screens, accent-insensitive search, scoring, correction rounds and offline reopening. See docs/SPEAK.md for the product research and sources.

## Next build after 1.4 · shared handoff for Claude Code and Codex

Start from the published v1.4 baseline (f587d34). Follow [NEXT.md](NEXT.md) for priorities and creative direction, [REUSE.md](REUSE.md) for evidence and licensing, and [WORD-BUILDING.md](WORD-BUILDING.md) for French explanations. These notes supersede earlier scenery proposals. This is a documentation update only.

The first change should let a learner understand a pattern, save a useful word, practise it with familiar vocabulary in the roulette and return to the same explanation from Lexique. Test the café lesson, existing saves, backup and offline use before expanding. Keep review, mic and free play available.

A separate local branch contains vocabulary work (3d8fb67, 224 entries in 17 topics, including 32 word-building prompts) and an unapproved map and sprite experiment (e5a39b4). Neither commit is required to use these docs. If the vocabulary work is available, review it independently and check the service worker file list. Otherwise work against the 132 entries in main. Avoid duplicating later contributions by checking the current branch first.

The direction is a colorful miniature Colombian world with nature, movement, dance and an exploration theme. Confirm one phone composition before making final assets. No new art batch, dependency, data import or voice license is approved by this brief. Record the next verified work and remaining questions here.

## Café pilot · feature/cafe

The branch includes 240 Lexique cards across 18 topics. The 92 additional bilingual cards were recovered independently of the art experiment. The 16 original, trilingual café entries live in data/cafe.csv. Run `python3 scripts/import-cafe.py` when editing them and add `--check` to verify the generated module. English fields are optional. A quiz direction requires complete, distinct labels throughout a set. No third-party dictionaries are bundled.

Test **Commander au café** on Accueil. Five words lead into recognition, the shared tomar explanation, five typed forms and an oral comparison. The score measures unaided forms only. The oral question uses self-comparison. The existing microphone is still available in roulette. Saved items and the best score travel in the standard backup, separate from verb scheduling and course unlocks. Older entries use the Spanish and French labels as a composite save key, so migrate these keys before rewriting labels.

Verified all Node suites, CSV freshness and a 390 × 844 Chromium run with bookmark, reverse word formation, English quiz, perfect café result and offline search. Offline testing registered the service worker explicitly on localhost. Check real phone audio, delayed recall and lesson pacing next. Keep the art checkpoint separate.

## Plaza pilot · 1.6 candidate

Four interactive places share a grammar comparison, 5 essentials and additional words, saved cards, a quiz, an optional sprint, a typed sentence drill and four-turn dialogue. The original conjugation course remains independent. See [context search](CONTEXT-SOURCES.md) and [sound credits](SOUND.md). Three.js 0.160.0 is pinned in vendor/ with its MIT notice. A still rendered from the same scene covers missing WebGL. The preview uses new art and sound for feedback, pending approval. No personalized bio, credentials or candidate corpus in the public build.

Next priorities depend on the learner's review. Everyday introductions, directions, family, travel, feelings and opinions come early. Running, hiking, dancing and social invitations can mix in early too. Later test culture, city life, housing and history. Write sparse local vocabulary carefully. Avoid assuming language produced by a template is valid outside its reviewed combinations. Keep any new verbs and dialogue goals tied to vocabulary actually visible on that unit.

## Aventura · 1.7 · feature/aventura

The learner approved autonomous work on two complementary paths. Keep French primary. Offer English where the source actually includes it. Prefer reviewed material, data importers and scripted variation. Preserve the no-account, no-build static app. The six cities on the grammar map illustrate the existing 24 steps. Progress uses the same `ruleta.v1` record, four correct answers out of five and no new XP locks. `feature/cafe` at 69d9774 is the previous checkpoint. Public Pages uses main. Browser storage is scoped to the origin, so export in Réglages before switching hosts.

- **Accueil** resumes the current gate. **Aventure** opens a scrollable mainland Colombia map with tappable cities, lessons, locked previews and reference tables. **Choisir un temps** opens an independent five-turn deck. A targeted irregular deck only draws forms that differ from the regular pattern. Conditional practice is available immediately and is opt-in for random roulette.
- **La plaza** gives open access to café, bus, salsa and gym. Start with essentials or jump into conversation, a word quiz or a timed sprint. Choose a single missing verb or translate a full sentence. Four venues, four tenses, three subject forms and four complements produce 192 linked French–Spanish prompts. These are constrained, reviewed patterns. Dialogue choices branch according to the reply. Free paraphrases remain a job for Speak. Keep the [source audit](REUSE.md) and [candidate counts](CONTEXT-SOURCES.md) separate from shipped, verified content.
- **Réglages** offers opt-in world music, a quieter roulette arrangement, music volume, sound effects and automatic microphone start. Recognition uses the browser and can send audio to its provider. Recognition compares transcripts and requires an exact or listed answer. Keep typing, tap and self-check available. The mic defaults to manual after a backup import. In structured typed drills accents count because *hablo* and *habló* have different meanings. Ordinary roulette retains self-rating.
- **Celebrations** use bilingual exclamations, a recorded guitar and percussion arrangement and animated performers. Each successful first attempt in a sprint brings in a musician up to four. The shared plaza stage changes lighting and camera at city finales. The four exercise backgrounds and fallback still come from this stage. The map uses Natural Earth mainland geometry with original landmarks. Baloo 2 and Nunito are served locally with OFL notices. See [sound credits](SOUND.md).
- **Regeneration** is optional. Run `python3 scripts/render-plaza.py` for venue stills and fallback. For the sprint strip and dashboard icons, serve the root over localhost and save the results from `scripts/band.js` and `scripts/medallions.js` as PNG. All assets needed to run offline are committed. The WebGL and PNG versions share the same venue links.
- **Verification** with `python3 scripts/smoke.py` and the manual checks includes Node tests, CSV freshness, phone-size Chromium, a simulated mic refusal followed by a 4/5 typed gate, retained scores and saved vocabulary, offline reload and a 5/5 sprint with pause, simulated voice selection and four musicians. Check the feel of the music and real recognition on a physical phone. Human Colombian cheers, richer regional arrangements and unrestricted dialogue interpretation are outside this version. Gather feedback on this one stage before building more scenery.

## Repaso · 1.8 candidate · feature/repaso

Keep the 1.7 test link and the public app unchanged while the learner tries Aventura. Branch from 9a5b0d1. This pass focuses on remembering vocabulary after closing a quiz. No new service or assets are required.

- `js/catalog.js` is the shared source for 19 themes, 247 unique cards and every Plaza venue. Append new topics to preserve browser history. Legacy gym favorites now resolve. Three old Spanish–French keys for *un tinto*, *la cuenta* and *la propina* map to stable café IDs in `js/stars.js`. Preserve any unknown keys in backups.
- Quizzes, sprints and café recognition record the initial choice against the original card, including translated quiz directions. First misses become due immediately. A first correct recognition schedules the next day. Stars without a history are available immediately. Accueil and Lexique show due counts, prioritizing misses and favorites. Choose **De mémoire** within any theme or Mes mots for up to five prompts even when nothing is due. A single favorite works.
- `js/review.js` stores a separate `wordReview` object in `ruleta.v1`. No speech audio or transcripts are stored by this feature. Words earn no grammar progress, XP or streak credit. A hint, reveal or missed recall schedules another try in ten minutes. A due, unassisted recall advances through 1, 3, 7, 14 and 30 local calendar days. Early practice cannot inflate the interval. These are initial defaults to evaluate. Export a backup before using an earlier build that does not know this field.
- `js/recall.js` checks the card target and a few explicit alternatives, highlighting accent and article differences. Unmatched recognition can be edited before grading. Free paraphrases may differ from the target. Check real speech and pacing separately.
- Added simple future to all four situations, bringing them to 240 combinations. Fixed the French contrast between near and simple future, some meanings of *conocer* and *saber* and a salsa cue. Automated checks cover structural consistency across 6,030 roulette examples with selected linguistic fixtures. A fluent reviewer should still check new meanings and regional language.
- Passed `node --test tests/*.test.mjs` across 20 files, `python3 scripts/import-cafe.py --check` and `python3 scripts/smoke.py`. The browser checks include gym saves after reload, one-card recall, uncertain voice correction, article feedback, due scheduling, sprint recognition, offline reload and adventure gates. Use simulated browser recognition only for interaction tests.

## Práctica · 1.9 candidate · feature/pratique

Built on Repaso (0dc7c62). Preserve the 1.7 test and GitHub Pages for comparison. The learner wants to practise first and look up information as needed. Read [the lesson design guide](LESSONS.md) before adding content. The earlier café interruption came from our own pilot.

- Accueil launches the current grammar round or last practical goal directly. Unlocked stops play directly. Books show optional reference material. Locked stops still preview the lesson. No grammar gate blocks a location.
- Four venues have eleven short sets with one communication goal each. Reuse the same cards for recognition, contextual blanks, the book, stars and Repaso. The main verbs appear with their meaning and table control. Mots and Phrases preserve separate drafts during a visit. The guided café pilot remains optional and opens on the first question.
- `js/lesson.js` applies corrections by actual form, family and tense. `js/verb-sheet.js` shares five swipeable tenses across the map, roulette, drill, café, situations and lexicon. The guess about prior knowledge affects hints only. Review it against playtest results.
- New optional settings are `lastPlace` and `round.<slug>`. Missing or invalid entries fall back to the first goal. No change to the production storage key. For a side-by-side private test only, the hosted subdirectory uses a separate cache and a separate save seeded from the earlier preview on first use. Saves then evolve independently.
- Verified 22 Node test files, generated CSV freshness and the four mobile Chromium flows in `scripts/smoke.py`. Checked the 320px map, 412px practice screens, touch swipe, nested dialogs, saved drafts, simulated speech, legacy progress, review and offline reload. Real-device speech quality and learner pacing still require a playtest.

## Brújula · 1.10 candidate · feature/boussole

Built on 1ae9d11. [Roadmap](ROADMAP.md) and [backlog](BACKLOG.md) are the shared planning artifacts. Keep updates incremental. The next design pass should combine the learner’s incoming design notes with a modular inland street prototype. The existing island remains for this playtest.

- Two explicit home paths. Grammaire keeps existing gates. Situations suggests café → gym → salsa → bus, preserving open access and each venue’s saved position. Gym starts on social goals 2 and 3, then equipment 0 and 1. Choose the current goal from the dropdown. The gym dialogue now talks about a routine, running outdoors and making plans.
- Six illustrated categories, four curated mixed collections and a shared offline index. All 281 cards have a grammatical type, semantic family, category and contextual tags. Added ten social chunks and 24 body, landscape and animal cards. See [how to extend search](ARCHITECTURE.md#search-and-navigation). Phosphor icons are a local MIT-licensed subset.
- The private test copy uses an isolated storage key and service worker cache. On this origin it seeds from the 1.9 preview first, then the original preview if present. Production retains `ruleta.v1`. No cross-device sync. Previous previews and GitHub Pages stay unchanged.
- Verified 24 Node test files, CSV freshness and five Chromium flows including lookup from an unfinished answer, gym dialogue, irregular drills, collection quizzes, direct vocabulary links, Back, offline access, review and simulated voice. Confirm pacing, voice and sound on a physical phone.

## Brújula · 1.10.1 candidate · feature/reprise

- The learner wants larger dependency-aware batches, efficient handoffs and growth in content, activities and scenes. Codex and Claude share [routing instructions](../AGENTS.md), [current decisions](LEARNER.md) and [a restart point](RESUME.md). Both have seven paired roles. The simulated learner explores gaps while explicit choices remain authoritative.
- A simulated phone session on 1.10 found that Gym → Dialogue → Hoy voy a correr → Continuer → exit to find *genou* lost Camila’s second turn. Typed phrases survived. Added Chercher inside the dialogue and tested both the question and feedback on return. French subtitles support free choices. Only Spanish labels count for speech matching.
- Consolidated place, goal and activity data. Stable venue keys connect phrase patterns, scenes, exercise links, icons and pins. All 16 activity and venue shortcuts are indexed. Existing saved goal indices stay unchanged. See [extension notes](ARCHITECTURE.md#search-and-navigation).
- Verified the integration with `python3 scripts/checkpoint.py --mobile`. Private preview checks cover 320px and 412px screens, offline navigation and separate progress seeded from the previous preview. No real speech service was exercised.

## Brújula · 1.10.2 candidate · feature/themes

- The learner wants a few topic and practice suggestions, with detailed word lookup inside the group. The UI uses a reversible four-result cap. Exact verbs still open tables. An exact word can highlight its card after opening its topic. Lexique remains available for full-text lookup.
- A simulated mobile learner successfully practised three emotion verbs and returned to the filtered list. The first pass missed French elisions in *l’haltère* and a word-class query typed inside the topic. Added regression checks for both. The next work on content coverage and generated topic sentences stays in [the brief](TOPIC-PRACTICE.md).

## Carnet · 1.11.0 candidate · feature/carnet

The learner wants a short global category list that leads straight to a specific card. Added singular and plural foot aliases and precise verb links while retaining the table shortcut. Ambiguous forms keep their alternatives. Added personal categories, manual entry, editable [offline dictionary suggestions](DICTIONARY.md), notes, review and backup validation. Used the existing Baloo 2, Nunito and Colombian color palette for custom category labels.

A simulated learner saved a greeting, reopened it, practised and returned to results. The review surfaced confusion between the favorite count and notebook size and a missing local note match. Updated the favorite labels and included notes in Lexique search. Verified the eight mobile journeys, offline import and save isolation. Broader regional coverage and optional dictated field parsing remain in [the backlog](BACKLOG.md).

## Carnet · 1.11.1 candidate · feature/compact

Moved search into the header and shortened routine controls. Kept explanations for learning, microphone privacy and backups. Lexique opens local filtering on demand. A simulated learner found three emotion verbs and saved a new word. Reproduced a broken arrow and wrapping in the wider search shortcut at 320 px and verified the new label **Partout** on one line. Added checks for header placement, touch size, focus, dismissal and return across views.

## Carnet · 1.11.2 candidate · feature/minimal

Switched to icon-only navigation and grouped settings while keeping the same local preferences. A simulated learner changed the round length and sound, found Lexique and flagged the clock as ambiguous for errors. Replaced the clock hands with an exclamation mark inside a retry arrow. Mobile checks cover all five links, setting types, reload and keeping at least one tense selected.

## Relieve · 1.12.0 candidate · feature/relieve

Replaced old navy page styling with shared cream, plum, berry, yellow and teal colors. Added a Blender relief, six regional miniatures, four venue tiles and matching practice backgrounds. Source meshes stay outside the offline cache. [Rendering and reuse](IMAGES.md).

A simulated phone session reached Bogotá, previewed a locked round and opened Salsa through the plaza. Changed locked trophies to locks after the mixed signal was reproduced. Verified mobile layouts, six city jumps, visible pins and offline venue loading. The interactive plaza and progress format are unchanged.

## Ritmo 1.13 • feature/ritmo

The three free-practice packs share recognition, recall and review. 391 distinct cards now support 25 topics. The 264 exchange variants use 66 reviewed patterns. The offline source audit checks CEFR and vocabulary leads before adoption. The long Sprint and Gym use animated plaza performers. Read [current priorities](ROADMAP.md) before acting on earlier entries. Colombia is reserved for the mixed curriculum when ready. No Pages release in this pass.

## Voz 1.14 • feature/voz

Home and search now identify Phrases libres. Speak the blank or a whole model sentence. Unknown speech stays editable. Confirmed single-word misses can become focused cloze retries. Verb tables change the translated example with the person and tense. Shared playback, mic controls, settings and French glosses work across practice. The offline editor [drafts a unit](UNIT-DRAFTS.md) and checks combinations against the same target classification used for answer choices. Two running replies were revised while preserving card keys. The curriculum map stays deferred. Private test build only.

## Flujo • continuous topic practice

The learner approved a shared practice flow after settling twelve questions. [The brief](TOPIC-PRACTICE.md) records the decisions and the limits of the first three scenarios. Reuse the authoring checks and stable sense IDs for the next topic. Keep complex decisions in a single numbered proposal, allow multi-part voice answers and proceed autonomously once settled. Skip the questionnaire for routine changes. Voz at 8d8107f is the rollback point. GitHub Pages remains separate.

## Compás • topic levels and supporting vocabulary

The learner chose a larger proportional foundation, independent evidence, three days per higher level, a four-mode 95% shortcut and permanent awards. [The practice brief](TOPIC-PRACTICE.md#approved-progression-and-initial-calibration) distinguishes the agreed rules from the numerical tuning. Flujo at d70e338 is the rollback point. Simulated mobile review led to three changes. Progrès now avoids implying today cannot count, common alternate date proposals work, and À revoir filters the book. The live site is unchanged.

## Impulso • shared practice and feedback

The learner asked for easier pacing, longer microphone capture, broader review and fewer repeated conversations. The common shelf now covers 26 topics and four collections. Generic Mix uses the same scheduler and level evidence as the three reviewed dialogue packs. See [topic practice](TOPIC-PRACTICE.md) for controls, score semantics, dialogue limits and the rollout boundary. The earlier Compás preview remains a rollback point.

## Mosaico • grouped practice and verb filters

All 30 practice sets now have miniatures. Learners can filter verb lists and drills and mark familiar words with an eye. Gym and Salsa reuse the shared scheduler with reviewed bilingual sentence rows. Existing progress keys stay in place. The next content pass should use these rows for linked conversations and increase variation for single-prompt targets.

## Encuentro • reviewed conversation patterns

The eight design decisions are recorded in [learner decisions](LEARNER.md) and [practice](TOPIC-PRACTICE.md). The first sequential trials joined Gym to body parts and Café to snacks. The same mechanism covers Salsa, animals and the social coffee pack. Review the [content queue](CONTENT-QUEUE.md) before expanding, then [check the generated examples](RELATED.md). The separate [voice audit](VOICE-SOURCES.md) found a possible crowd layer. No solo cheer has been shipped.


## Ágil 1.20.1 • Spoken pacing

The learner found that short vocabulary answers incurred both a pause for more speech and a feedback countdown. In word recognition and recall, a matching final transcript of up to three words can bypass both waits. Answer playback, manual mode and decisions still take priority. Tap, typing, errors and correction rounds retain normal feedback. Sprint respects its study breaks and milestones.

Short recognized replies in the free conversation engine allow 800 ms for a continuation. Unrecognized, incomplete and longer replies keep the 1,250 ms pause. Speech restarts that clock. The initial silence window is unchanged. These are app timers after the browser reports speech. Recognition latency remains device-dependent.

## Matices 1.21.0 • Variation after a successful answer

Café, Émotions and Course à pied now produce 224 more bilingual prompts from existing cards. A mobile test of preferir produced four identical structures in succession despite the new choices. Favor a new pattern for that target after success, before ranking for simplicity. Preserve easier repairs and avoid exact repeats first. The rotation is local to the session. Card identities, saved progress and dialogue routes are unchanged.

The Café catalog review caught a French elision issue in four drink examples. Only elide the independent preposition de before a vowel at a slot boundary. Keep the verb in « Je te commande un café » intact. The reviewed drink and snack pairings still fit. No new links were published.

## Sonidos 1.22.0 • Pronunciation starter

The learner promoted a small coaching pilot ahead of the next conversation pass. [R and RR](PHONETICS.md) pairs articulatory coaching with recorded contrasts and ephemeral local imitation. Existing recall, microphone defaults and mastery stay independent. A simulated learner could identify the correct choice by color after a miss but wanted explicit feedback. The correction now names the target sound, and the double-R tip explains the active word before introducing the initial R rule.

## Gesto 1.22.1 • Tongue placement

Replaced the rotating tongue illustration with a [scrubbable side view](PHONETICS.md). The tip flexes toward a fixed alveolar ridge and the airflow path changes between contacts. The diagram runs in slow motion. Kept the recordings, recording permissions and learner progress unchanged. On narrow phones the first pass clipped the tongue label. The mobile test now checks all label bounds and the contact positions.
