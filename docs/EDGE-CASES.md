# Boundary and recovery checks · 1.49.1 trial

The learner wants separate meanings of the same Spanish spelling to work from discovery through review, including the equivalent of 1.a, 1.b and 1.c. Edge checks are now a default across the product. Starting point and rollback revision `4c334b0`. Keep the installed release unchanged.

## Execution plan

1. Trace homonyms through dictionary lookup, private cards, typed and spoken exercises, dialogue roles, incidental credit, grading and backup. Scan the full source and compare three meanings of *mango* and two of *muñeca*. Exercise the opposite sense, unknown context, and spelling collisions.
2. Audit independent modules for lost progress, malformed data, mixed review, lower and upper thresholds, assisted retries and incorrect answers. Reproduce each failure in isolation before changing shared code.
3. Verify cross-screen behavior and recovery. Use a fresh mobile profile and a returning one, recheck existing links, data imports, navigation, offline use and scheduled review. Check for duplicate or missing learner evidence.
4. Preserve red/green evidence, run the full acceptance suite, repair and repeat failed paths. Record what can only be judged on a real phone or by the learner. No deployment.

## What the checks found

[Full integration log](test-runs/2026-12-22T235706Z-full.md) · 125 Node test files and 68 mobile Chromium flows passed. The browser run resumed after 46 and 63 completed flows on the same app and tests. The 32 new cases below are part of that total.

The same four new test files were run against an isolated copy of `4c334b0` and again on `2f0c67c`. The earlier build passed 9 of 32 cases. The revised build passed all 32. The 23 failures include missing behavior and tests of overlapping causes. They are not 23 distinct bugs. The first full run also caught the market problem described below, which now has a regression.

| Area | Earlier | Revised | Reproduction and expected result |
|---|---:|---:|---|
| [Meanings](../tests/sense-boundaries.test.mjs) | 2/10 | 10/10 | Enter *el mango* or *la muñeca* with an article. Previously there were no suggestions for the former and only the wrist for the latter. Show 3 and 2 options. Keep *abisinio* as both adjective and noun even when both read *Abyssin*. Reject a duplicate of the same role. |
| [Review](../tests/session-boundaries.test.mjs) | 3/5 | 5/5 | With 12 missed targets only three could circulate for 50 turns. Leave at least every other turn available to the batch. An incidental mention still needs teaching before unrelated reserve words. |
| [Verb uses and objectives](../tests/verb-boundaries.test.mjs) | 1/6 | 6/6 | Reveal the answer, retry and copy it. The retry stays assisted. Punctuation alone cannot earn credit. Accept *hable* with an accent correction for *hablé* and retain valid *tuviese* in a full answer. Do not award independent credit for *háble* or confuse *años* and *anos*. |
| [Storage and reports](../tests/storage-boundaries.test.mjs) | 3/11 | 11/11 | One malformed review entry could discard every record in that history. Preserve healthy local records. Reject invalid backup structures and unsupported versions before replacement. Count a completed objective even with zero XP. Ignore a broken feedback date and retry a failed edit. |

### Does one spelling really have independent histories?

| Input | Translation or choice | Evidence |
|---|---|---|
| *Quiero un mango.* | une mangue | Fruit card |
| *El mango de la sartén está roto.* | le manche | Handle card if present. No fruit credit. |
| *Este mango da frutos.* | un manguier | Tree card if present. No fruit credit. |
| *¿Dónde está mi mango?* | All three candidates | None from this occurrence |
| *El mango de la sartén y un mango maduro y un mango maduro.* | Handle, fruit, fruit | Each matched meaning once, no tree |
| *Me torcí la muñeca.* / *una muñeca de trapo* | le poignet / une poupée | Only the matching sense, if available |
| Market option *un mango* paired with *une mangue* | Explicit bilingual choice | Use the fruit history for scheduling. A miss on the tree leaves that weight unchanged. |

The market trial first failed because the safety check for isolated text threw away an explicit translation in the template. The runtime, metadata export and pilot now check a reviewed Spanish–French pair against the catalog. The independent assertion still verifies the result against the recipe’s source ID. All 14 recipes, 117 bindings, 20 place variants and 336 branch paths passed the rerun. Language draws are sampled. In the exported metadata, the order, change and correction templates each resolve *un mango* solely to the fruit.

The [bulk audit](../scripts/audit-senses.mjs) checks 29,887 dictionary rows and 23,487 distinct Spanish spellings. **4,878 spellings have multiple rows, representing 11,278 meanings.** Of the Spanish–French pairs, 658 occur with more than one grammatical class. The notebook kept all those meanings selectable. 6,702 noun checks used an article prefix as a search input. None lost a candidate. These counts describe data integrity. They cannot certify French quality or every possible interpretation.

**Limit of the result.** The three numbered labels in the [count guide](MEANING-COUNTS.md) are illustrative. Existing catalog and personal learning keys keep scores separate today. R105 still needs a migration test for changing a definition or replacing a source row. The app uses reviewed sentence cues for specific ambiguities. It cannot infer every sense of all 4,878 spellings in arbitrary conversation. Keep checking unreviewed contexts before broadening an automatic attribution rule.

A separate stress run exercised 1,180 seeded review sessions, sizes 1–59 with 10 seeds each, both continuous errors and a mix of errors and recalls. Across 147,360 draws, no two inserted retries were consecutive. With more than one card there were no immediate repeats, and every continuous-error simulation reached the entire selected pool. The [smaller repeatable cases](../tests/session-boundaries.test.mjs) stay in the main suite.

The [mobile return trial](PLAYTEST.md#1491--simulated-offline-return) used a 320-pixel offline browser. The objective walk also verified 113 author prompts at each of 320 and 412 pixels. Browser speech, timing and simulated storage failures cannot establish Android hardware behavior.

## What to reuse from the earlier runs

At `2d6d1e9`, the [31 dated logs](test-runs/) contained 2,328 requirement results. The 25 failed rows pointed to 11 failed check executions across six runs, covering ten distinct checks. One [round-chain failure](test-runs/2026-12-22T204332Z-full.md) affected nine rows. The [interrupted run](test-runs/2026-12-23T005554Z-full.md) left 66 checks incomplete, affecting 133 rows. These are historical observations. The [subsequent full run](test-runs/2026-12-23T020010Z-full.md) passed all 198 checks. A passing check cannot settle a phone observation or a partial feature.

| When making this change | Reuse this evidence | Where to act |
|---|---|---|
| Add a subject, card or alias | Search navigation failed in two runs. Catalog, topic brief, adventure, Brújula and Mosaico also flagged changes. | [Subject workflow](TOPIC-WORKFLOW.md#first-trials). Test search rank, the actual destination, old bookmarks and both catalog sizes. |
| Change what gets practised next | Free practice, round chain, daily selection and progression surfaced failures. | [Shared memory checks](MEMORY.md#shared-behavior-audit). Try a fresh and returning learner. Include retry, completion and the next day. |
| Reuse a dictionary label or generated example | The [matched comparison](WORD-PIPELINE.md#is-automation-worth-keeping) and [ambiguous market case](#does-one-spelling-really-have-independent-histories) exposed different risks. | [Adding vocabulary](CONTENT-CHECKS.md#adding-vocabulary). Review label, sentence and role separately. Verify credit in both directions. |
| Interpret a red report | Several requirements can share a single failure. An interrupted run can leave many without evidence. | Count each failed test name once per run. Inspect its affected rows, rerun the relevant checks and use the [existing audit](TESTING.md#on-demand-audit) for unchanged areas. |

Keep an example only when it changes a decision, a regression or a production instruction. Start the next review with new failures, incomplete checks and learner reports.

## Where to look for the next failure

Default to a successful path, its nearest misleading alternative and a boundary. For a write, check the target record, a neighboring record and the result after retry or reload. When an issue reproduces, first keep the failing case. Fix the shared behavior and recheck the other screens that depend on it.

| Surface | Boundary or failure to exercise | Expected behavior and repeatable check |
|---|---|---|
| Search, dictionary and notebook | Uppercase, combining marks, *si/sí*, *ano/año*, eight meanings of *bajo*, class collision, unfinished card | [Lookup](../tests/lookup.test.mjs) and [notebook](../tests/notebook-practice.test.mjs) preserve distinct senses and keep drafts out of exercises. |
| Vocabulary, hints and corrections | Wrong noun beside a correct verb, repeated word, conflicting cues, missing accent, unknown phrase | Attribute only the supported components in [answer parts](../tests/answer-parts.test.mjs), [sentence senses](../tests/sentence-senses.test.mjs) and [context](../tests/context-attribution.test.mjs). |
| Personal and shared review | One item, only errors, empty reserve, identical cards across categories, assisted response | [Review](../tests/adaptive-review.test.mjs) must not loop on a subset or treat exposure as recall. |
| Guided sessions, medals and pace | Just under, at and over intake limits, exhausted pool, assisted retry, mode switch, different day | [Pace](../tests/pace.test.mjs), [guided pass](../tests/guided-pass.test.mjs) and [levels](../tests/levels.test.mjs) keep the right batch, level and retry. |
| Verbs, tables and Roulette | All family/person pairs, exceptional form, invalid saved tense, private verb, opening the table, interrupted prompt | [Selection](../tests/verb-selection.test.mjs) and [rounds](../tests/verb-round.test.mjs) keep the chosen scope and assisted status. No credit for quitting. |
| Objectifs and contextual forms | Empty input, displayed example, full sentence in a gap, spelling and alternative conjugations | [Objectives](../tests/independent.test.mjs) and the verb boundary cases above keep model use separate from solo work. |
| Rules | Same base twice, missing supporting word, grouped rules, later independent recall | [Rule engine](../tests/rule-engine.test.mjs) varies the base, preserves individual rule scores and checks transfer. |
| Dialogue generator and conversation progress | Conflicting roles, repeat the same facts in new wording, replay after a break, double submission | [Generation](../tests/scenario-engine.test.mjs) preserves the chosen facts. [Completion](../tests/scenario-progress.test.mjs) cannot be earned twice by a single action. |
| Quiz, Sprint and microphone | All options translate alike, undersized pool, consecutive rounds, timer vs late input | [Sprint](../tests/sprint-plan.test.mjs), [quiz](../tests/quiz.test.mjs) and [mic](../tests/mic.test.mjs) exclude ambiguous decoys, stale callbacks and duplicate points. |
| Map, home, navigation and settings | Unstarted stop, new dependency, old bookmark, back after search, narrow display | [Map](../tests/unit-path.test.mjs) preserves earned IDs and opens the correct destination. Check mobile routes, interrupted sessions and return paths. |
| Streaks, rewards and review dates | Midnight, daylight-saving change, new daily target, skip and double tap | [Daily goals](../tests/daily-goal.test.mjs) and [rewards](../tests/rewards.test.mjs) count an answer only once. |
| Sound, speech and offline use | No permission, hide during playback, interrupt speech, reload without a network | [Audio](../tests/audio.test.mjs), [mic](../tests/mic.test.mjs) and browser playback checks cover state changes. Check actual Android audio focus, dictation and sound balance by ear. |
| Backups, errors and feedback | Unsupported version, null or array in place of a map, one bad record, denied storage, quota during import, retry | [Persistence](../tests/storage-boundaries.test.mjs) and [mobile checks](../scripts/smoke.py) preserve the active profile, copied backup and separate feedback log. |
| Content growth and migrations | New sense of a known word, different word class, moved slot, new category, rerun the same import | [Import checks](../tests/content-batch.test.mjs), [metadata](../tests/metadata.test.mjs) and [curriculum](../tests/curriculum-audit.test.mjs) block silent reassignment and keep old paths usable. |

## Repeat

- Run `node scripts/audit-senses.mjs` for the bulk notebook check and `node scripts/check-pilots.mjs` for the dialogue bindings.
- Run `python3 -B scripts/acceptance.py run R113 R114 R115 R116` for dated cross-feature regressions. The standard selective audit includes R116 with the always-checked navigation routes.
- Run `python3 -B scripts/acceptance.py run` for all tracked automatic checks. [Status by outcome](TEST-STATUS.md) keeps manual observations and pending features visible.
