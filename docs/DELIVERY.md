# Paso · autonomous delivery plan

[Current delivery check](DELIVERY-CHECK.md) · [Next design pass](REDESIGN.md)

The first trials were private builds against [the feature checks](FEATURES.md). The learner subsequently requested publication of the combined Ritmo build with offline feedback. The latest priority is a complete practice loop with enough real data to exercise it. Broad vocabulary import and additional advanced dialogues follow it.

| Step | Acceptance | Evidence to save |
|---|---|---|
| 1. Recover decisions | Preserve the numbered interview in Ritmo, link each requested behavior to a test or an explicit gap. Distinguish a trial from user approval. | [Decisions](LEARNER.md), [interview](RITMO.md), [log](REVIEW.md) |
| 2. Separate skills | Family, exception and individual verb forms track tense and person. Spanish cues only expose the word. French cues can earn recall. Revisit a weak form and return to the same dialogue. | Wall, Roulette, sentence credit and resume checks |
| 3. Finish a pass | Introduce the word, hide it, test from French, recall the same batch, then speak where there is a compatible goal. End cleanly otherwise. Over 80% increase novelty, below 60% retry before slowing, allow undo. | Pace boundary cases, small groups, guided credits, phone-sized pass and reload |
| 4. Validate the data | Keep a sense separate from a surface spelling. Derive quick links in both directions. Require reviewed forms and compatible pools at generation time. Prove several level-one situations without expanding all the higher levels. | Metadata queue, links, replay and pilot checks |
| 5. Integrate | Verify progress migration, offline files and mobile flows. Reopen failed requirements. Stage one versioned trial, publish only the review documents, record remaining phone checks. | [Resume](RESUME.md), version and Git checkpoint |

On interruption, start at the first failed or unverified check. Do not duplicate content, transcript text or test counts. Preserve the difference between a vocabulary gap and a missing scenario. No data-fill percentage is a measure of learner mastery.

## Evidence · Ritmo 1.41.2

- **Verbs.** The wall, mixed practice, Spanish and French cues and lesson return have regression checks. All 103 built-in practice verbs have bilingual examples. Of 4,635 person and tense prompts, 4,605 have direct examples and 30 rare forms have a usage note. Personal imports can still lack examples.
- **Practice.** Tests cover the 60% and 80% boundaries, retry, undo, recognition versus recall, a two-card session and an interrupted handoff. Dialogue now pauses for a choice. With both Bronze goals complete the first option is vocabulary at level 2. Repeated misses on a harder scenario offer an easier one. Suggestions never award a level.
- **Catalog.** 627 study meanings have a French cue, word class, category and example pair. Of 383 level-one positions, 82 lead directly to dialogue and 301 to sentences. None lack both. The inspection export links 223 slot uses to meanings. The eight generated scenarios pass 168 decision paths. Three Bronze pilots also pass replay checks. The 3,960 sampled turns contained 657 distinct Spanish tokens and no missing lookups. This cannot prove every reading correct.
- **Integration.** The full 1.41.1 run passed 102 Node test files and 54 mobile Chromium flows. The 1.41.2 recommendation change passed the 102 files again, 10 related mobile flows and one new level-transition flow. That is 55 distinct mobile flows across the batch. The staged build matched 277 offline assets and cached 280 responses. A 360 × 740 isolated Chromium profile resumed the same counteroffer offline after reload without altering its source save.
- **Delivery.** GitHub main received the three review documents only at `20bb897`. The trial uses its own local save. Phone dictation, audio focus and spoken turn timing need physical Android checks. Remaining partial items and steps to reproduce are in [the review log](REVIEW.md). A review result is still required before a public app release.

## Evidence · Ritmo 1.42.0

The [second phone interview](PRACTICE-REVIEW.md) covers R36–55, with 17 changes available in the trial and three partial. The [selection guide](MECHANISMS.md) records which decisions share a scheduler and which still have format-specific constraints.

- **Navigation and practice.** Verify the running search and Home route, totals, level filters and book. Fresh trials covered eight entries on two study pages, the same eight from memory, reload at a question and at the summary, help without losing a draft and transition to the running conversation. The short trial made three errors in four attempts, retried only those three, stopped and switched modes. Dismissing the menu kept the draft. Applying a new exercise changed the resume target before an answer. Screens were inspected down to 320 CSS pixels.
- **Conjugation.** The regular placement test covers each of three families and five persons. The 14/15 boundary moves practice on without manufacturing retained credit. Separate tests cover multi-day evidence, weak persons, optional contrasts, a smaller saved cap, French production, mixed review and the next recommendation. A mobile pass caught a low-contrast back arrow on the drill sheet and now checks its header layout.
- **Feedback.** Check the weekly running cue, the correct bottle phrase beside a wrong verb, multiple missed parts, manual overrides, ambiguous answers and café prompts. The app can track identifiable pieces without inferring every speech intention. Unmapped replies, incomplete unknown-term support and real Android audio remain open. The louder Sprint track is a trial.
- **Release boundary.** The private build uses the brio save and cache. A synthetic earlier profile seeded the new save. After a running counteroffer the offline reload restored the same turn and preserved the earlier save. All 281 offline assets plus index, worker and manifest were checked on the staging server. Public commit 4da1889 changed only the log, feature checks, selection guide and conversation notes. The installed release stayed at 1.39.0.
- **Integration.** All 109 Node test files and 57 mobile Chromium flows passed. The device-sized runs include two new guided flows. The changed exercise menu and settings summary also passed focused checks after the combined run started. The final source passed the 109 files again. Catalog review had 35 groups and no pending changes. The scenario audit covered eight recipes and 168 paths. These are browser and automated checks, separate from sign-off or Android hardware behavior.

## Evidence · Ritmo 1.43.0

- **R56–58.** Check the direct multi-select with several tenses on the wall, verb filters in a subject and intersections in Mes mots. Compare present and completed past columns. Quick settings start with Pratique collapsed. The drill buttons fit a single row with 44 px targets across 12 widths from 320 to 540 px in microphone and keyboard layouts.
- **R59–60.** Automated feedback saves immediately. Manual ratings wait for an explicit grade. In mobile Chromium, leave after Tableau, resume, give a correct answer and leave before Continuer. Expect 2 XP and one guided form. Repeat offline. Check exact pending forms for mixed, exception, placement and spaced review rounds. Verify caps of 5, 10, 15, 20 and 30 with the new setting on and off.
- **Boundary.** Private trial in /claridad/ with an isolated cache and local save. Verified 282 assets plus the page, manifest and service worker. A synthetic profile from an earlier trial retained its XP, left the source intact and resumed a running counteroffer offline. The verb drill also survived offline reloads. Only the review and selection documents changed on GitHub main at e196cd8. Phone speech behavior and learner approval remain separate.
- **Integration.** All 58 mobile Chromium flows passed. Focused checks repeated wall and interrupted practice after layout changes. The final automated suite passed all 111 Node test files. These are repeatable regression checks. They do not count words or substitute for learner testing.

## Evidence · Ritmo 1.44.0

- **R61–64.** Mobile Chromium accepted a simulated *hablo* transcript for *habló*, displayed the correction and advanced. Repeated *come* and *bebe* for *comí* and *bebí* reopened the family comparison. Tested skill-specific follow-ups, regular contrasts, early completion and assistance.
- **R65–70.** Tested preparation for selected replies, a combined lesson, bypass, assisted choices, repeat draws and cross-topic changes. At 360 and 412 px a harder manual scene preserved the guided cursor after reload. Back and horizontal swipes protected inputs and scrolling. Short conversations reached by search and switching via Autre dialogue were retested after fixes.
- **R71–74.** Tested a 100-word pool, narrow collections, thresholds, favourites, carryover, two isolated errors, delayed recall and exercise selection. The mobile test saw ×1 become ×1.75 after five counted answers with introductions between them. Annuler restored ×1. Speech output used a stub. Android transcription, real audio, physical gestures and long-term learning still require the learner.
- **Integration.** The final checkpoint passed 114 Node test files with 35 content groups and zero pending reviews. All 59 mobile Chromium flows passed across the full sweep and focused reruns. The first sweep caught older navigation assumptions and actual routing bugs. R75–76 are deferred.
- **Release.** Private /cadence/ served all 284 precached assets, the page, worker and manifest. A prior save seeded a separate key. Simulated offline reload restored the running counteroffer and an assisted verb round. Compare /claridad/ at 5a83f1d. Public main at 0ce016d has the four learner guides and the unchanged Vuelta application.

## Release plan · Ritmo 1.45.0

1. R78–79. Capture a quick rating, version and exercise context through existing controls. Keep notes on the device and out of progress backups. Allow voluntary export, editing and removal.
2. R80. Separate reusable content risks from local misunderstandings. Put concrete checks in the vocabulary and subject authoring paths. Preserve context for future authors.
3. R81. Check old progress, interrupted notes, offline relaunch, export, a paused Sprint, and the mobile practice suite. Publish to the existing Pages path and verify the served files. The previous public revision is 9184845.

### Evidence · Ritmo 1.45.0

- R78–79 and R82. Verified two different turns of the running scenario and an untouched draft, search by ID and reference, accents, plain text rendering, edits, deletion, storage failure, filtered and complete downloads. Captured a verb correction and a rule exercise by their source IDs. Sprint stayed paused until manual resume. The app stores no microphone recording in reports.
- R80. Both content workflows point to [recurring checks](CONTENT-CHECKS.md). Verified the generated Gym brief and a pending catalog review fixture. The current catalog has 35 reviewed groups with no pending changes. Semantic fit still requires review.
- R81. Local mobile Chromium upgraded a synthetic 1.39.0 installation to 1.45.0, retaining 812 XP and the selected length of 15. The new cache contained 289 entries. With networking disabled, a new page recovered an unfinished report and downloaded it. Physical Android sharing and microphone behavior remain device checks.
- The final automated checkpoint passed 115 Node test files. All 60 mobile flows passed across the sweep and targeted reruns. The first sweep caught a missing space in the exported bilingual prompt and a stale expectation that a fully missed word set would immediately require typed recall. The corrected check exercises adaptive review with choices.

## Plan · living acceptance checks

- **R84**. Connect current learner outcomes and existing tests, including app areas that predate the phone reviews. Keep future ideas, known gaps and device checks visible.
- **R85**. Run the app suite, save a dated, linked log and let focused reruns update only the features they checked. Distinguish current evidence from old or incomplete runs.
- **R86**. Make missing coverage, outdated requirements and accidental reversions visible during integration. Preserve the change of decision and the reviewed example. Give a reviewer a repeatable way to check one feature without re-reading the project.
- **R87**. Plan complex software and computer work by default. Save the project and local Codex preferences. These workflow changes are separate from the installed app.

## Verification · requirements and regression checks

[Current results](TEST-STATUS.md) · [Run a check](TESTING.md)

- The [first baseline](test-runs/2026-12-22T164651Z-full.md#A19) found one failed mobile flow. The test looked up the saved cue *le dimanche*, while practice shows *tous les dimanches* for *los domingos*. It now uses the displayed cue, asserts the weekly meaning and preserves existing saves. [The focused retest](test-runs/2026-12-22T164829Z-focused.md#A19) passed, including the same batch in recall. The existing weekday tests distinguish a single Sunday.
- Verification of the requirement links found that R06 also needed the automatic transition check D02. Adding that link marked only R06 for retesting. The coverage check now rejects a parent that omits a detail explicitly assigned to it in the product brief.
- R61 is the short handoff example. The browser simulates *hablo* for *habló*. The correction tests distinguish missing accents from changing the ending in *yo habla* for *yo hablo*. Real device audio remains a separate check.
- In the [complete rerun](test-runs/2026-12-22T165927Z-full.md) all 115 Node suites and 60 mobile Chromium flows passed. [A19](test-runs/2026-12-22T165927Z-full.md#A19) passed in the full sequence. Device checks, partial delivery and learner approval remain separate in the dashboard. No installed app files changed.

## Plan · units, private words and audits

1. **R88**. Inventory older features by reachable entry point. Separate current value, overlap, dormant code and suggested changes. Preserve the learner's choice on removals.
2. **R89–90**. Keep the full suite. Add an on-demand audit that reuses recent unchanged evidence, rechecks navigation and keeps a phone queue with archived outcomes.
3. **R91**. Make the map a view of existing category, context and verb progress. Derive a suggested order with no locks. Verify every destination and a filtered return. Preserve the old rounds and their progress separately. Leave the full curriculum redesign for later.
4. **R92–94**. Suggest metadata locally, use shared practice for usable personal words, and offer an optional combined export with feedback and gaps. Apply only matching additions the learner chooses to import. Preserve progress and personal notes.
5. Verify the common routes, corrections, import and offline behavior with synthetic data, run all checks and save the report. Keep installed behavior and work under review distinct.

## Installed version · route audit and phone queue

The [selective audit](test-runs/2026-12-22T171732Z-audit.md) passed all 13 selected suites and flows. It reused 128 recent outcomes at their original dates. The [five phone checks](TEST-STATUS.md#à-tester-sur-le-téléphone) and [older feature inventory](OLDER-FEATURES.md) describe 1.45.0. A reported pass is archived against the tested version. The [workflow review](test-runs/2026-12-22T171840Z-review.md) used temporary examples for the archive checks. The installed app and all learner data are unchanged.


## Trial · Atlas and personal words

[Trial guide](ATLAS.md) · [Installed features to review](OLDER-FEATURES.md) · [Expected results](REVIEW.md#atlas-and-notebook--1460-under-review)

- **Map.** The fresh profile has 54 main stops and 74 additional verb skills across six cities. The route check opens each of the 33 topics and 95 verb skills and checks the destination. Separate tests cover medal thresholds, adding a dependency, retaining progress and leaving skipped activities unearned. No attempt was made to validate an ideal learning order or to replace the old rounds.
- **Navigation regression.** The [first run](test-runs/2026-12-22T172209Z-full.md#R91) passed. A further offline test found that returning from a lesson could remove the shared search button when the map redrew. Lexique opened blank. The map now keeps that button, and the route test changes filters, leaves Course à pied, adds *mochila* to Lexique offline and checks the save after a reload.
- **Isolation.** An isolated mobile Chromium profile copied a sample save into the trial. After reloading offline, it retained its 321 XP, earlier course step and new sheet. The original profile had no notebook changes. The staged files match the tested app with separate cache and storage names. This does not verify an update on the learner’s Android device.
- **Private vocabulary.** Tests distinguish two senses of *loro*, a known bilingual entry and an incomplete draft. The combined file accepts reviewed missing values, rejects invalid or conflicting changes and leaves scores and notes out of the export. Practice uses the normal topic screen. No public dictionary entries were added.
- **After the fix.** All 118 Node suites and 63 mobile Chromium flows passed in the [full rerun](test-runs/2026-12-22T173211Z-full.md). The [workflow checks](test-runs/2026-12-22T173216Z-review.md) passed separately. The next audit would run the navigation checks and retain 136 current automated results within seven days if nothing changed. Phone results still belong to the installed version.

## Optional map music · Atlas 1.46.1

[R95](test-runs/2026-12-22T191157Z-full.md#R95) passed with the [full rerun](test-runs/2026-12-22T191157Z-full.md). The simulated clock checks the actual guitar and percussion notes on either side of a lesson break. The mobile flow checks both settings, both maps and leaving the map. A separate offline Chromium check measured output on Carte, silence in Course à pied, sound on return and silence after switching it off. The previous preview’s saved preference was unchanged. The listener’s musical preference remains open. The five phone checks still refer to the installed version.

## Camino de montaña · Atlas 1.47.0

[Three arrangements](SOUND.md#camino-de-montaña) · [Where to listen](ATLAS.md#listen-on-the-map) · [Full run](test-runs/2026-12-22T201404Z-full.md#R96)

- The listener chose the new guitar piece and identified the old high melody as sound 4. The trial uses the original for Accueil and Plaza, Calma on Carte and optional Carrera for timed Sprint. The installed version stays on 1.45.0.
- The offline mobile flow checks which recording starts and where it resumes. The Sprint fixture initially lost its practice history before launch. Seeding it after opening the café fixed that check. Separate Chromium measurements confirmed output on Carte, silence in a lesson, audio on return, and silence on mute. The earlier preview kept its saved preference.
- With all four Sprint musicians active, a two-loop capture used one continuous guitar source. Each loop had 384 scheduled hits aligned with the tempo map. Listen for speech balance on the target phone. The automated test uses a simulated microphone.
- All 118 Node suites and 64 mobile Chromium flows passed. The 16 tracker tests passed separately. The five existing device checks remain open for the installed app.

## Content rehearsal · 1.48.0 on feature/atlas-carnet

See the [three rounds and next decision](EXPANSION.md). The [full run](test-runs/2026-12-22T204332Z-full.md) covered 119 code suites and 65 mobile browser flows. Two assumptions about unchanging data and a single engine failed. The [targeted rerun](test-runs/2026-12-22T204603Z-audit.md) passed 28 of 28 checks on the unchanged app, including the updated checks and their dependents. Keep the installed release on 1.45.0 and the existing music trial on 1.47.0. No deployment requested.

## Everyday Spanish · 1.50.4 on feature/atlas-carnet

[Coverage and learner checks](A1-A2.md) · [Two conversations](BRONZE-GOALS.md) · [Objectives](COMPETENCIES.md) · [Evidence index](TEST-STATUS.md)

- Measured against 1.49.1, the preview adds 804 playable meanings, 1,143 bilingual examples and 97 shared placements. All 13 priority groups reach 20. All 21 new topics start with at least 20 cards in a fresh profile. The two new Bronze conversations have three decisions each. The 19 other new topics teach words and sentences. Silver, Gold and unscripted dialogue remain separate.
- The [first run](test-runs/2026-12-23T003842Z-full.md) exposed three outdated mobile fixtures for animal groups, choices and sections. Updated counts and the reference examples passed [all 197 checks](test-runs/2026-12-23T005018Z-full.md). The next review separated *la publicité* from *l’annonce publicitaire*. A [later randomized Sprint](test-runs/2026-12-23T010307Z-full.md) revealed that the test used the saved label for *los domingos* instead of its displayed cue. Checking all 59 running and 16 café prompts found one mismatch before correcting the helper and none afterward.
- The next editorial pass added 35 of the 804 meanings in 14 topics. Two overlapping senses such as *el partido* and *el partido político* now get different credit even within one answer. The [partial run](test-runs/2026-12-23T005554Z-full.md) exposed a missing second practice example for *crecer* and two changed inventories. Stopped the browser portion to fix those issues. The corrected lesson has 119 cards and 273 prompts. Its focused checks passed. [Crecer](https://www.spanishdict.com/conjugate/crecer) and [chatear](https://www.spanishdict.com/conjugate/chatear) match the reference for the 60 forms checked across six tenses and five person groups.
- The [source check](../scripts/check-pcic-links.py) accepted reordered examples and rejected a changed source revision, duplicate or missing references, a wrong subject area, an empty French translation and inactive or ambiguous targets. The private data remains outside Git. The literal comparison has [45 remaining wording flags](A1-A2.md#what-is-still-missing). It cannot verify every possible use.
- [Model answers](../scripts/check-objectives.py) passed at 320 and 412 pixels for all 164 situations, including 102 A1–A2 tasks, 10 B1 examples and 52 verb tasks. An old profile retained its history when trying a new situation on another date. These checks verify the model answers and app behaviour. A learner still needs to try original responses.
- [Upgrade checks](../scripts/check-learning-update.py) started with synthetic saves on 1.45.0 and 1.49.1. After the new service worker took control, both offline reloads preserved the six-card animal enrolment, recall evidence and audio setting. Libre showed all 24 cards. Search opened the pharmacy offline. Going offline before worker activation can leave the previous build visible.
- The [final full run](test-runs/2026-12-23T011258Z-full.md) passed 128 code suites and 69 mobile Chromium flows. The [focused rerun](test-runs/2026-12-23T011307Z-focused.md) with the corrected Sprint test passed all 43 affected checks on the same app fingerprint. The combined index is current for 178 outcomes. The glossary scan found no missing lookup among 5,056 tokens. Dialogue replay covered 4,678 turns. Lookup availability still requires contextual review.
- With other checks stopped, three alternating cold Chromium runs on local HTTP gave median home times including fonts of 1,953 ms on 1.49.1 and 1,929 ms on 1.50.4. Opening the verb wall took 408 then 444 ms. The first usage lesson took 287 then 304 ms. The initial JavaScript grew from 2,347,291 to 2,587,746 raw bytes, about 10%. These small timing samples cannot estimate mobile download speed. Keep R107 open for on-demand content and test on a phone before another large expansion.
- No production deployment. The five previously requested hardware checks remain in the [phone queue](TEST-STATUS.md). The preview adds three optional [learner checks](A1-A2.md#three-useful-checks) for the two conversations and a second situation.

## Spanish in context · 1.51.0 on feature/atlas-carnet

[Counts, interpretation and reproduction](FOUNDATION-COVERAGE.md) · [What to try](REVIEW.md#spanish-in-context--1510-preview) · [Evidence by requirement](TEST-STATUS.md)

- Compared with `b372ccc`, seven new topics and 19 expanded topics add 573 cards in three rounds of 288, 260 and 25. All 2,040 card identifiers have bilingual examples, labels, parts of speech and paths. They represent 2,039 distinct Spanish–French pairs. A second card for *rápidamente* is a pre-existing word formation exercise. The spreadsheet export was compared with all 2,040 four-field tuples, including both examples of that pair.
- The editorial pass rechecked the 286 source references. The independent frequency sample rose from 437 to 696 spellings within practice targets. The source tests rejected altered, missing, duplicated and misassigned references, blank translations and ambiguous or inactive targets. The coverage probe also rejected missing or repeated IDs, missing glosses and empty input.
- Early checks caught repeated cards, the two main-square wordings, a search collision for *quartier*, and vocabulary leaking into dialogue prerequisites. A later check caught a work category wired as a conversation. Testing actual generated answers caught pace variants rejected when the task also checked the conjugation. All 92 alternative trials in the running and topic sentence scan then passed. Ordinary choices and changed intent remain distinct. See [counterexamples](../tests/import-check.test.mjs).
- Eleven additional infinitives bring the supported verb roster to 142. The 330 forms for the added verbs matched the corresponding [SpanishDict](https://www.spanishdict.com/conjugate/desaparecer) tables by surface spelling. Automated checks covered two example frames per form. The glossary scan covered 5,591 tokens and dialogue replay covered 4,750 turns, both with zero missing lookup results. The 17 generated scenarios passed 360 decision paths. A lookup hit still needs meaning checks in context.
- [Model answers](../scripts/check-objectives.py) passed 164 situations at each of 320 and 412 pixels, including the legacy profile on a different day. [Synthetic offline upgrades](../scripts/check-learning-update.py) from 1.45.0 and 1.50.4 retained 6 and 20 enrolled animal cards respectively, recall evidence and the audio setting. Both reached all 24 cards in Libre and opened the pharmacy offline.
- [Full run](test-runs/2026-12-23T020010Z-full.md) · all 129 code suites and 69 mobile Chromium flows passed against the preview fingerprint. The log names the starting Git revision. The changed files that produced the fingerprint are included with the run. All 182 tracked outcomes have a current status. This excludes hardware confirmation and learner approval.
- Three alternating cold Chromium trials over local HTTP showed a median home load including fonts of 2,349 ms on 1.50.4 and 2,439 ms on 1.51.0. Initial JavaScript grew from 2,587,746 to 2,735,069 bytes before compression. The dictionary and objective bundle stayed out of the initial requests. The 90 ms difference is a small local sample. Measure on a phone before scaling further.

## 1.51.0 published · 2026-12-23

The learner requested the latest version. Main advanced from `8b4d018` to `ebd8564`. The app fingerprint `5023e6968b6a859b1cab` matches the [tested release](test-runs/2026-12-23T020010Z-full.md). The upgrade rehearsal from the previous public commit preserved the six-card Bronze selection, recall evidence and audio setting and opened the pharmacy offline. All 28 sampled live files matched local bytes, including the service worker, homepage, vocabulary batches and guitar track. Keep device checks open. Open the usual app online and reopen after installation. Never clear storage to force an update.

## Objets perdus · 1.52.0 trial · 23 December 2026

[R125 · lesson and boundaries](BRONZE-GOALS.md#lost-property) · [How answers are grouped](WORD-PIPELINE.md#where-synonyms-help) · [Applied lessons from past checks](EDGE-CASES.md#what-to-reuse-from-the-earlier-runs).

The [first pass](test-runs/2026-12-23T054148Z-full.md) stopped with 47 incomplete checks after a separate learner exercise exposed the rejected backpack synonym. The [final build](test-runs/2026-12-23T055440Z-full.md) passed 129 Node suites and 69 mobile Chromium flows. The two phone-width reports and regression together cover both branches, independent word evidence and the clerk's response. Automated checks leave five [device observations](TEST-STATUS.md) open. The PWA files grew by 15,461 bytes before compression. An upgrade from 1.51.0 in isolated Chromium kept the prior 20-card Bronze selection, practice evidence and playback setting. The public version remains 1.51.0.

## Guided visit and internet support · 1.53.0 trial · 23 December 2026

[R126–127 · lessons](BRONZE-GOALS.md#study-imports) · [Meaning links](WORD-PIPELINE.md#linked-meanings-in-practice) · [Curriculum review](test-runs/2026-12-23T061738Z-review.md) · [Full results](test-runs/2026-12-23T062353Z-full.md).

The new tests first exposed a lost word inside *señal* and category links that only worked in one direction. Both fixes passed the focused retry. A separate dialogue check caught incorrect bus-ticket credit for a museum answer. The completed build passed 130 Node suites and 69 mobile Chromium flows. Both situations opened from the map and completed offline via search. The 412 × 915 check confirmed that *la clave* received contextual credit and *la contraseña* counted as exposure in the agent’s reply.

The [repeatable comparison](WORD-REPLAY.md#compare-accepted-answers) verified credit after backup and restore for 40 standalone alternatives. Separate upgrades from 1.51.0 and 1.52.0 retained the Bronze selection, prior practice and offline access. The static app grew by 29,587 bytes before compression compared with 1.52.0. Five hardware checks remain open. No change to the public release.

## Shared meanings · 1.54.0 trial · 23 December 2026

[R129–131 · scope and examples](MEANING-MAP.md) · [Full results](test-runs/2026-12-23T180448Z-full.md) · [Process and source review](test-runs/2026-12-23T180454Z-review.md).

The bilingual scan proposed the wrong category for a computer file. It stayed out of the app. During implementation, loss and theft branches missed the common object in preparation. A repeated Wi-Fi answer within a single reply could trigger a false ambiguity. The shared checks now cover these cases, gender agreement, the actual word credited and rejection of a different color or a physical key.

The first run completed its suites but the tracker rejected the report when the verification script changed. The clean run on 1fc4c7e passed all 131 Node suites and 70 mobile Chromium flows. A separate offline upgrade from 1.51.0 and 1.53.0 retained XP, word evidence and the pending scenario’s opening question, options and selections. On local HTTP the harness explicitly registered the worker and waited for the old cache to retire before switching offline. The unscored examples sheet passed checks at widths 320, 412 and 1024. Five checks still need a phone. The public release is unchanged.

## 1.54.0 published · 2026-12-23

The learner requested deployment once checked. Main advanced from `f948f86` to `3a09bf2`. The runtime fingerprint `8c8a595cea40f55220c6` matched the [201 passing checks](test-runs/2026-12-23T180448Z-full.md). The release adds three situations to the previous public version, with related vocabulary, 21 two-way practice pairs and reviewed wording changes in two scenarios. [Six release outcomes](test-runs/2026-12-23T181408Z-focused.md) were rechecked after updating the delivery labels.

All 27 public responses checked against the tested files matched byte for byte, including the homepage, worker and every changed runtime file. In a clean 412 × 915 Chromium profile, the live page loaded 1.54.0, accepted *la mochila* in the book for *el morral*, showed *la bolsa* as a related item and retained the recall record after offline reload. Open the installed app online, then close and reopen it. Check the version in **Réglages**. Preserve site storage. Physical phone checks remain open.

The release leaves XP unchanged. Verified the travel story thresholds and the previous-challenge alternative. A category may have multiple links for discovery. *La leche* has both **Ingrédients** and **Boissons** under one ID. The current *el archivo* card says *le fichier*. A separate archive sense could have other links.

## Public release · 2026-12-26

Published the tested 1.57.0 build at 3548fe3 on the existing GitHub Pages origin while reviewing the new alternatives. Checked the page, service worker and representative changed modules against the [212 passing checks](test-runs/2026-12-26T035219Z-full.md).

Published 1.58.0 at 5fbb767 after [all 214 checks passed](test-runs/2026-12-26T043021Z-full.md). Public responses for the root, page, service worker and six changed modules matched the release byte for byte. A fresh phone-sized Chromium profile opened the live release, went offline, submitted *el coche* for *la voiture*, saw *el carro* as an alternative and could continue. Reloading offline retained recall for the word used. The installed application keeps its original save key. Preview data uses a separate origin. Physical dictation remains a device check.

## Shared proficiency · 1.59.0

R150–156 keep the bilingual keys and existing saves. The first scheduler trial exposed premature level previews, an overly broad cooldown in explicit reviews and low dialogue priority after a miss. Those fixes passed 66 focused tests. The [integrated run](test-runs/2026-12-26T053219Z-full.md) then passed 217 of 219 checks. Both failures shared one body-parts book assertion. Testing the score and the translation separately passed on both routes and [all 24 affected suites and flows](test-runs/2026-12-26T053535Z-focused.md), with the same app fingerprint. Android voice and the learner’s judgement of the pace stay open. Prior release reference `2fdf8d2`.

## Rumbo · 1.60.0

1. Preserve progress keys and separate verb meaning from conjugation. Order the foundations, reuse exact clock constructions, show synonym lists, pair contrasts and pin vocabulary filters. Working branch checkpoint `3518ac1`.
2. Compare everyday routes and remove competing entry points. Give the map, reference, practice and corrections distinct roles. Connect next steps to what was actually recalled. A learner walkthrough found a lost theme choice. The picker now remembers explicit choices, with a Back and reload regression. [Before and after](JOURNEYS.md). App `fafa5d8`.
3. Check the combined change. The original single-word repair test asserted a permanent timer flag. The replacement waits beyond the actual delay with an empty field and again after a wrong retry, then checks that a correction resumes without another scored question. The Sprint variety check had 19 single words and 21 expressions. Clear the default format before checking for 30 distinct targets in two rounds of 15. The earlier tab test required empty labels. The 1.60 discovery trial requires a matching short label without clipping. Retain the same 48 px minimum and icon checks at 320 and 412 px.
4. Publish after the evidence index is current. Verify the public files, an independent mobile profile and offline use. The previous public revision is `88101ff`. If a regression requires a rollback, restore the corresponding app sources with a fresh worker version. Preserve learner storage.

## Rumbo · 1.61.0

- **Outcome.** Keep the single daily bar. Use the established answer counter, word identities, practice lists and existing course challenges. Preserve answer goals and streak dates. [Counting rules and phone routes](GOALS.md).
- **Verification.** The 320 px walkthrough sets, cancels and saves goals. It checks a live quiz, Back, reload, an A2 challenge and returning to the standard answer mode. The first full run passed every mobile flow. One Node test simulated a document without browser event support. Its replacement checks two refreshes and zero new progress on a revealed answer and immediate retry.
- **Update and offline check.** A temporary 412 × 915 mobile profile upgraded from the cached 1.60 release carrying 7 / 30 answers, previous vocabulary evidence and a three-day streak. After disconnecting, launching the manifest shortcut, answering the first new colour and reloading, the profile showed 1 / 1 and a four-day streak. This simulates opening the shortcut URL. Android launcher availability still needs a device.
- **Recovery.** Prior release `8fb377c`. If needed, restore the corresponding app files under a fresh cache version. Preserve the profile. Older versions that validate vocabulary evidence strictly will not recognize the new first-success field.

## Rumbo · 1.62.0

- **What to try.** [Mots proches, new-word practice, Lexique and Verbes](WORDS.md). Background music stays opt-in. Calme is the default arrangement. Personal entries stay local and the combined feedback export is voluntary.
- **Verification.** The [full run](test-runs/2026-12-26T154058Z-full.md) passed 148 code suites and 82 of 83 browser flows. The browser reached its 11-second page load limit before testing *mango* while a second isolated walkthrough was running. The [same Lexique flow and its seven code suites](test-runs/2026-12-26T154122Z-focused.md) passed on their own with no code or timeout changes. The [32 related edge checks](test-runs/2026-12-26T154309Z-focused.md) passed too.
- **Offline update.** An isolated 412 × 915 Chromium profile updated the installed worker from 1.61 to 1.62 and retained a three-day streak, 7 of 30 answers and prior vocabulary evidence. Offline, a new word goal completed after a real quiz, survived reload with the fourth day, and Lexique → Apprendre opened. A group with *llegar*, *llevar* and *llamar* explained the difference after a mix-up. Android microphone and launcher behaviour remain device checks.
- **Recovery.** Previous live revision `d6c3a27`. If needed, restore its runtime files under a fresh cache version. Keep local progress and personal additions intact. The prior build ignores the new theme lists and soundtrack preference.

## Rumbo · 1.63.0

- **What to try.** [Mon voyage](VOYAGE.md) on the village. Try the chiva hunt, select a café challenge and switch the favorite. Progress in the old units still counts.
- **Checks.** The [full run](test-runs/2026-12-26T171548Z-full.md) passed 148 of 149 Node suites and all 84 mobile flows. A05 expected the exact earlier import schema. The new empty album explicitly clears stamps from a different profile. The updated test checks that replacement and every earlier default. The [A05 rerun](test-runs/2026-12-26T171637Z-focused.md) passed all three suites and both mobile paths with the same app fingerprint.
- **Offline update.** A cached 1.62 profile in mobile Chromium retained seven of thirty answers, a three-day streak and a prior recall. A quiz offline earned day four. All five full-size postcard images decoded offline and a new stamp and pin survived a reload. Test speech output on a physical device separately.
- **Recovery.** Previous live revision `8614e16`. For a visual change, keep the album and campaign IDs. To roll back the presentation, keep the compatible profile reader and publish under a new cache version. Old builds discard fields they do not recognize on save.

## Rumbo · 1.64.0

- **What changed.** [Shared scores and actual mix-ups](PRACTICE-AUDIT.md). Check an old saved distance after its parts become known. Try *llevo* and *llegas* on a French prompt for *llego*. Reopen **Mots → Mots proches**.
- **Tests.** The [full run](test-runs/2026-12-26T210827Z-full.md) passed 149 of 150 Node suites and 84 of 85 mobile flows. Both failures expected a grammar penalty or a manual decision for *vienes* instead of *vuelves* in the same prompt. R177 supersedes that rule. We kept the unknown-answer button test with an unrecognized answer and added wrong-person and wrong-tense cases. [All 31 checks for the affected requirements](test-runs/2026-12-26T211117Z-focused.md) then passed on the same runtime fingerprint.
- **Upgrade.** A 412 × 915 isolated Chromium profile carried 7 of 30 answers, a three-day streak and a prior recall from 1.63.0. Initial offline runs had timeouts or failed image requests. After allowing activation to settle and checking content readiness, we verified the cached modules and decoded images offline, completed a word goal, reloaded with day four, viewed five postcards, pinned one and recovered a personal verb pair after another reload. This is simulated mobile coverage. Real device audio, offline use and pace are still learner checks.
- **Recovery.** Previous live revision `818350a`. Publish a fresh cache version if reverting the runtime. Preserve the compatible profile reader to retain new comparison history. Existing scores, notebook and collection do not require an inverse migration.

## Rumbo · 1.65.0

- **What changed.** [Mots and Sens des verbes](WORD-LESSONS.md) use the same small-group lesson. The primary action continues unfinished work, including earlier quiz results. **Autres options** holds the dedicated drills.
- **Tests.** [All 151 Node suites and 86 mobile flows passed](test-runs/2026-12-26T223629Z-full.md) on `7a054c5`. The fresh-profile inventory exercise reached independent recall on 1,587 individual meanings and found context prompts for 1,451 of them, including all 168 built-in verb meanings. The remaining 136 get direct recall. Prompt availability does not establish teaching quality.
- **Upgrade.** A cached 1.64.0 profile in Chromium at 412 × 915 retained 7 of 30 answers, a three-day streak, a previous recall and the colour selection. Offline, a quiz advanced the streak to four, reopening Mots resumed recall and Sens des verbes showed four entries. The five full-size postcards, a favourite and a personal verb mix-up survived the offline checks. Physical phone pace, speech and preference remain open.
- **Recovery.** Previous live revision `65a7a5c`. Use a fresh cache version for a rollback and keep the compatible reader for the optional verification flag. Other progress, vocabulary IDs and conjugation scores need no migration.

## Rumbo · 1.66.0

- **Practice routes.** [Six screenshots and tap counts](SCREEN-AUDIT.md). The first screenshot pass identified a crowded category strip. A second pass exposed a clipped quiz selector. The narrow layout test now checks that the language control spans its container.
- **Verification.** The [full run](test-runs/2026-12-26T231752Z-full.md) passed 151 Node suites and 85 of 87 mobile cases. Two checks read visible text inside a closed menu. We verified the saved values of five and four meanings independently and checked both visible counts after expanding the menu. The [audit rerun](test-runs/2026-12-26T232457Z-audit.md) passed all 55 suites and 26 mobile cases with the same app fingerprint. All 238 distinct checks have passing evidence across those runs.
- **Offline upgrade.** An isolated mobile Chromium profile updated from cached 1.65.0, retaining 7 of 30 responses, its three-day streak and an earlier recall. With the network off, a word goal advanced the streak, the earlier colour quiz resumed in recall and the album and personal mix-up survived reloads. Theme search and a two-format round also worked offline. Real hardware checks remain separate.
- **Recovery.** Previous live revision `823c8ee`. No score or storage migration. Restore the previous layout with a new cache version if necessary.

## Rumbo · 1.67.0

- **R185.** [Recall settings and screenshot](WORD-LESSONS.md#recall-settings--1670). Full and quick settings share controls for the three immediate recall targets. Keep ordinary library placement and delayed reviews independent.
- **Verification.** [Full run](test-runs/2026-12-26T235402Z-full.md) on `943842e`. All 151 Node suites and 89 mobile flows passed. The narrow mixed lesson used 3 / 0 / 2. The guided running unit used 0 for ✓ and 3 for ✓✓. Both counted the expected answers.
- **Offline upgrade.** Mobile Chromium updated from cached 1.66.0 with 7 of 30 responses, the three-day streak and a prior recall. The old colour quiz resumed at recall offline. The goal shortcut, vocabulary quiz, verb meanings, mixed practice and filters worked without a network.
- **Recovery.** Previous live revision `34aa1a6`. Keep the stored profile and use a new cache version when rolling back. The old reader ignores the new setting keys and will revert to its original single verification behavior.

## Rumbo · 1.68.0

- **R75 and R186.** [Verb catch-up and design review](VERB-CATCHUP.md). Verbes, the next drill and returning from a verb goal use the same familiar choices. Keep an interrupted round and the exact forms that still need work.
- **Verification.** The [full run](test-runs/2026-12-27T002701Z-full.md) on `fd072a7` passed 152 Node suites and 91 mobile Chromium flows. Independent review led to fixes for narrow screens and an outstanding miss hidden by another verb. The next lesson also skips a whole familiar tense. Real phone usability and retention remain separate checks.
- **Offline upgrade.** A cached 1.67.0 profile retained 7 of 30 responses, a three-day streak and a prior recall. All 343 cache checks passed. Offline practice advanced the streak and resumed an earlier colour round at recall. The new choices, optional test, reload and next tense worked offline.
- **Recovery.** Previous revision `11e2f79`. Keep the profile and bump the offline cache version for a rollback. The old planner ignores the optional familiar skill IDs. No migration of earned scores.

## Rumbo · 1.69.0

- **R187–190.** [Vocabulary placement, screenshots and independent review](WORD-START.md). Bulk decisions, optional review pause, filtered list position and readable Lexique collections.
- **Verification.** The [full run](test-runs/2026-12-27T010033Z-full.md) on `9594205` passed 153 Node suites and 94 mobile Chromium flows. Real phone usability and later recall remain separate checks.
- **Offline upgrade.** A cached 1.68.0 profile retained 7 of 30 responses, a three-day streak and a prior recall. All 345 cache checks passed. Offline practice resumed a colour lesson, restored the favourite and verb catch-up, and saved numbers from 0 to 10 with ocho excluded across reload.
- **Recovery.** Previous revision `8427fa8`. Preserve the profile and bump the offline cache version on rollback. Word marks use existing fields. An older scheduler ignores the optional pause and uses the saved dates again.

## Rumbo · 1.70.0

- **R191–193.** [108 additions in nine units](CONVERSATION-BRIDGE.md), [paired simulations](LEARNING-TRIALS.md) and [word versus form feedback](DIAGNOSIS.md). The paired results were unchanged on the final app. A separate reviewer checked the repeat loop, settings, saved meaning keys, mixed accents and all new targets.
- **Verification.** The first [draft](test-runs/2026-12-27T014238Z-full.md) exposed a negation and an object identity failure. Remaining browser flows were stopped to retest the fixes. The [full run](test-runs/2026-12-27T020302Z-full.md) on `b3d18d0` passed 156 Node suites and 95 of 96 browser flows. One check counted rows before the dialog's close handler refreshed the list. A separate replay showed all eleven numbers. The test now waits for the results, checks the exact eleven labels and verifies every score. All [eight affected checks](test-runs/2026-12-27T020353Z-focused.md) passed on the same app fingerprint, clearing R187 and R190. All 252 automated suites and flows have passing evidence across the last two runs. Hardware and learner retention are separate checks.
- **Offline upgrade.** A cached 1.69.0 profile retained 7 of 30 responses, a three-day streak, a favourite and a pending recall. All 345 cache checks passed. Offline practice advanced the streak, resumed a colour lesson and preserved placement exceptions and verb catch-up across reload.
- **Recovery.** Previous revision `45103f9`. Keep the profile, bump the offline cache version for a rollback, and use `rumbo-170-bridge` to trace the content batch. No profile migration.

## Rumbo · 1.71.0

- **R194–196.** [Learning controls](LEARNING-CONTROLS.md) connect automatic rotation, interval choices and selective pauses to shared learning settings. [Coverage feasibility](WORD-PIPELINE.md#what-to-automate-next) is a separate read-only check. No vocabulary was imported.
- **Verification.** [Full run](test-runs/2026-12-27T024910Z-full.md) passed 252 of 254 checks, including 97 mobile flows. Two test assumptions were corrected and [all 46 affected checks](test-runs/2026-12-27T025335Z-focused.md) passed on the same app fingerprint. See [rationale and independent review](LEARNING-CONTROLS.md#why-two-earlier-tests-were-revised).
- **Upgrade.** Simulated 1.70.0 to 1.71.0 on mobile Chromium. The existing three-day streak, 7 of 30 answers, prior recall and pending colour lesson survived. Offline launch, new quiz, reload, vocabulary placement and exceptions worked. Check long-term retention separately on the phone.
- **Recovery.** Previous release `864973a`. Preserve the profile and bump the worker version if reverting. The older store accepted a test export with an earned word and ∞. The earlier UI will treat it as a distant ✓✓. Older scheduling code cannot maintain the new interval history.

## Rumbo · 1.72.0

- **Routes.** [R197–199](REVIEW.md#grammar-and-supporting-words--1720). Règles → Grammaire en phrase, 104 reviewed meanings across 22 existing units, and weak supporting words in suitable sentence and dialogue alternatives.
- **Verification.** [258 of 258 suites and flows](test-runs/2026-12-27T033004Z-full.md) at `7227289`, including 98 mobile browser flows. A separate learner review caught mismatched suggested alternatives, duration feedback and a misleading retention badge. All three fixes were rechecked. All ten subject cards were checked in their examples. The two stages of each new grammar gap were checked with variants, distractors and bilingual sentence reconstruction.
- **Upgrade.** The offline simulation preserved 7 of 30 responses, the three-day streak, prior recall and a colour lesson from 1.71.0. Reopened offline after custom settings and group placement, then played the new gustar lesson through a guided answer and a recall prompt. All 104 additions loaded offline. Physical phone input, speech recognition and actual learning gains remain separate checks.
- **Recovery.** Restore the previous public build at `081776b` with a fresh worker version if needed. Keep the existing profile. For isolated content issues use the [batch key](LEXICAL-LIFT.md) and check verb references before withdrawing content.

## Rumbo · 1.73.0

- **Scope.** [R200–202](REVIEW.md#one-control-and-grammar-transfer--1730). One control in word lists, introductions and placement. [Meaning review](LEXICAL-REUSE.md) with five additional targets and a B1 dry run. [Prepositions and exchanges](GRAMMAR-PRACTICE.md#second-learner-walkthrough--1730) after independent review and mobile inspection.
- **Verification.** The [first run](test-runs/2026-12-27T035748Z-full.md) was stopped when a 320 px preview exposed a clipped mark. A fixed long-phrase regression exercises both targets. [Full run](test-runs/2026-12-27T042004Z-full.md) and [focused retest](test-runs/2026-12-27T042058Z-focused.md) together cover 260 passing suites and flows at the same app fingerprint. The old selection journey expected the second tap to remove a check. It now tests the entire cycle and the saved state under A12, R10 and R150. Six local Python checks and two identical dry runs cover the lexical join.
- **Upgrade.** The offline rehearsal from 1.72.0 preserved 7/30 responses, a three-day streak, a prior recall and the next colours prompt. Reopened the new cards, restored group estimates, tested a selected exception and used a grammar lesson offline. No migration needed. Android microphone behaviour, comfortable tapping and durable recall remain physical or longitudinal checks.
- **Recovery.** Restore `6d6e928` with a newer worker version. Preserve progress and private notes. Isolate batch `rumbo-173-lexical` for a content problem.

## Rumbo · 1.74.0

- **Scope.** [R203–206](REVIEW.md#grammar-on-the-path--1740) and [phone walkthrough](GRAMMAR-PATH.md). Six new lessons, sentence practice across the map, delayed replies, resume, adjustable support and simpler discovery.
- **Verification.** The first pass found that the exact Poser des questions unit was displaced by a new grammar shortcut. Stopped that run and restored the unit as first result. The 32 focused search, content and session tests passed, then the [full rerun](test-runs/2026-12-27T050435Z-full.md) passed 161 Node suites and 102 mobile flows. The [additional catalogue check](../scripts/check-grammar.py) passed 266 turns at 320 px.
- **Upgrade.** Rehearsed an installed 1.73.0 profile, retaining 7/30 responses, three days, one prior recall, an unfinished colour quiz and word estimates. Tried offline grammar, including a reload at question two and access to all 23 map entries. Physical Android speech and delayed learning remain learner checks.
- **Recovery.** Restore the 1.73.0 app from `5554982` with a newer worker version. Preserve local learner state. Existing grammar IDs and first conversation IDs remain stable.

## Rumbo · 1.75.0

- **Scope.** [La chiva](TOUR.md) and [R207–208](REVIEW.md#la-chiva--1750). Optional XP travel and local personalization at existing practice and result surfaces. The previous release already checked all six chapters. No curriculum changes.
- **Verification.** [Full run](test-runs/2026-12-27T054244Z-full.md) on `2d7d357` passed all 103 browser flows and 161 of 162 code suites. The earlier backup test expected a pre-tour schema. Added an exact assertion for the new fields in `f28ef01` without changing runtime code. [Focused recheck](test-runs/2026-12-27T054356Z-focused.md) includes both affected outcomes. [Phone screenshots and simulated learner review](TOUR.md#what-we-checked).
- **Upgrade.** Rehearsed 1.74.0 → 1.75.0 with a previous colour recall, a three-day streak and seven answers out of 30. Checked the bus, custom word goal, verb review, photo hunts, placement, preferences, grammar resume and 23 grammar routes offline.
- **Recovery.** Hide the extra road in Réglages → Pratique. For a release rollback, restore the app from `c2f9518` with a higher worker version. Preserve local data and back up first. The old build ignores the trip and may discard cosmetic selections on save.

## Rumbo · 1.76.0

- **Scope.** [Curriculum placement](CURRICULUM-PLACEMENT.md) and [R209–210](REVIEW.md#curriculum-placement--1760). Rank future additions in both import pipelines, place topics and unlisted grammar automatically and verify the map and tier projections during integration. Existing vocabulary stays in its prior tiers.
- **Verification.** Stopped the first integration run after four failures in hand-picked practice pools. Limited sorting to curriculum units and added a direct regression. Forty targeted tests passed, followed by [the full run](test-runs/2026-12-27T062414Z-full.md) on `ea53c22`. A separate future import rehearsal exercised missing preparation, a new 40-card topic and an unlisted rule. The synthetic data stayed outside the app.
- **Upgrade.** Checked an installed 1.75.0 profile with Silver in Raconter une histoire. All three lists, Silver, 260 XP, the pinned drum, prior vocabulary and a three-day streak remained available after the chapter changed. Checked the new modules and the offline exercises.
- **Recovery.** Restore app files from `431c21f` with a higher worker version, preserving progress and the notebook. There was no storage migration or new curriculum content.

## Rumbo · 1.92.0

- **Scope.** [R248–251](GRAMMAR-PATH.md#192--practise-a-decision) track a grammatical decision in a sentence across mixed or focused practice, lessons and conversations. The catalogue audit found eligible prompts in all 63 topics with all uses marked weak. Actual challenges depend on the learner and the available examples.
- **Independent review.** Protected immediate copies after a hint, tolerated missing acute accents, improved the longer phrases and made relevant conversations easier to reach after strong rounds. Added coverage for these cases and compared different intentions at the same hotel.
- **Verification.** The first integrated pass could not save evidence because the testing guide changed seven manual checks during the run. The [clean rerun](test-runs/2026-12-30T023327Z-full.md) passed 304 of 304. A 1.91 → 1.92 Chromium upgrade retained the synthetic profile through an offline relaunch and a grammar retry. Actual Pixel use and delayed transfer remain learner checks.
- **Recovery.** Disable in-lesson challenges or contextual evaluation separately in Rythme et grammaire. Preserve an export before any rollback. The 1.91 build predates per-use evidence and cannot display it.

## Rumbo · 1.92.1

- **Report and reproduction.** The Pixel screenshot showed Mise à jour… without Actualiser. In a local 1.88 → 1.92.0 rehearsal a 503 on one new grammar file returned the settings panel to Prêt hors ligne with 1.88 still installed. The actual cause on the phone is unknown.
- **Upgrade.** With the new worker and the same simulated 503, 1.88 reached 1.92.1 in 60 HTTP requests including a retry. The synthetic 335 XP remained available offline. When all three attempts failed the prior course survived. The independent recovery page succeeded on retry with connectivity restored. A simulated future release arrived via reconnect, left an open dialog in place, activated at the idle home screen and reopened offline. That future version was only a temporary local fixture.
- **Checks.** [Six offline checks](test-runs/2026-12-30T172148Z-focused.md) passed. All seven public responses checked matched the tested files. The recovery page verified the course in mobile Chromium and the live app reopened offline. The [full run](test-runs/2026-12-30T181721Z-full.md) and [50-check replay](test-runs/2026-12-30T182650Z-focused.md) use the same app fingerprint. Only the installation allowance changed for three offline tests. Physical Pixel confirmation remains open.


## Ruleta 1.94.2 · Keyboard and release speed

- [First parallel trial](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/actions/runs/52894206438). The code groups and all six phone groups passed. The 412 px welcome tour raced the browser’s Back event when the gallery started a new visit, losing six screens. The gallery and final check both failed. The script now waits for the dialog to close and the history entry to clear on both exits. A browser setup warning was addressed by locating the installed binary without starting a second driver.
- [Second trial](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/actions/runs/52894711023). The first fix used a Playwright wait that the production-style security policy blocked. The gallery refused both first-visit profiles. A focused 412 px check then exercised the close event and the browser’s Back event directly, without changing the security policy.
- [Verified run](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/actions/runs/52895191265) · 3 min 29 s from creation to completion. [All 309 checks passed](test-runs/2026-12-31T034051Z-full.md). Durations from the first trial helped distribute the exercises. Standard public Linux runners, no account or billing changes. The earlier local 1.94.1 check took 62 min 19 s on different hardware. This comparison includes the change in hardware. It cannot isolate the effect of concurrency alone.
- The local gallery had 114 screens, including 320 and 412 px. Inspected both changed captures, the version lines in Settings and the offline account. The café keyboard probe also used 360 and 320 px, a panned viewport, correct and incorrect submissions, reload and cancellation through a second entrance. The separate automatic 1.94.1 → 1.94.2 rehearsal preserved the plan, eight reviews, Bronze and offline search. Keep hardware and real-account checks separate.
