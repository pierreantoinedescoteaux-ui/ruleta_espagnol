# How to check Ruleta

**R105 and R287 · [Candidate word links](WORD-SENSES.md).** Run `node scripts/word-senses.mjs --check`, then `python3 -B scripts/acceptance.py run R105 R287` for the focused checks. Include the wrong-sense counterexamples, hidden frame text, reload and offline import boundaries.

**R257–260 · local integration checks.** Run `python3 -B scripts/smoke.py --only integrated_review integrated_routes session_search shared_talk memoria seleccion word_placement word_learning minimal_settings`. Use `node --test tests/word-start.test.mjs` for scoped group marks and undo. Run `scripts/navigation_audit.py` with Python separately using `--settings` and `--extras` on the same app revision. Check the [original audit](UI-BOARD.md#non-home-walkthrough--1951-local--2027-01-01) even if the individual review IDs are green. Save a phone check separately from simulated evidence.

**Local 1.95.1 · R257–258 and R260–261.** Run `python3 -B scripts/smoke.py --only welcome minimal_settings practice_routes account_link plan_calendar precise_repairs`. The welcome route now reloads after a guided café turn, verifies the second exchange, dismisses quick settings, uses Back and compares the entire saved profile. The settings route verifies the offline device destination and update row. Use [the gallery](VISUAL-QA.md) at both widths to compare the entry points, colors and adjoining screens.

**Stage 1A checks · R203 and R204.** See [the learner retest](STAGE-1A.md#private-learner-retest--1a2-r1). Run `node --test tests/transfer-{path,scenes}.test.mjs` for pacing, credit, unrelated replies and return after errors. Run `python3 -B scripts/check_transfer.py` for the offline learner journey. Check both Accueil and Règles with a pending round. Answer three items in Au marché, return to Accueil, and verify both the exact next conversation turn and the separate unit resume. Check a normal advance timer leaves mistakes on screen. After the sixth scene, confirm the continuation opens a playable dialogue. Check 25 answers across topics without repeating a dialogue while unseen ones exist. At 412 px confirm the welcome button spans the card interior. The first visible -mente explanation earns guided practice only. Run node on content/stage-1a/check.mjs and checker/test/{situations,run,fuzz}.mjs. Record benchmark disagreements separately. Keep external test profiles outside the checkout and the archive.

**Learning checks.** Start with the [learning north star](LEARNING-DESIGN.md#north-star) and [evidence limits](ENGINE-RESEARCH.md#evidence-for-the-north-star). Apply the [practice and transfer checks](LEARNING-DESIGN.md#what-must-pass) when a lesson, generator, score or recommendation changes. Compare [new learning with deliberate review](LEARNING-DESIGN.md#learning-something-new). Inspect what the learner had to supply across a full round, Continue and a later attempt. Keep exercise delivery, evidence attribution and human learning outcomes separate.

The default checkpoint surfaces the current decision and checks the README headline, handoff links, new learning and question sections, and research index. It cannot judge the quality of the pedagogy. The full checkpoint also runs `node scripts/study-composition.mjs`. That focused probe requires the same comparison with a different number and action, rejects a color-only pool as proof of reuse and reports the limits of the original scene lists. It measures authored examples only. For new research, compare the relevant [evidence row](ENGINE-RESEARCH.md#evidence-for-the-north-star) with an unseen case and record the next uncertainty.

**Area coverage · R84.** Run `python3 -B scripts/areas.py --check` to verify coverage of all tracked outcomes and board IDs. `python3 -B tests/areas_test.py` exercises missing and ambiguous assignments, reference ranges and cross-area examples. Passing the check verifies the links and assignments included in that check. Review the choice of owner and the integrated behavior separately.

**Product usefulness.** State what would become harder if a proposed control were absent. Prefer a good default or contextual action over a new permanent setting. Check lifecycle, exceptions, offline progress, accessibility and retirement. `scripts/integration_map.py --check` flags new, missing or repeated static preference keys and surface drift at the project checkpoint.

**Integration before implementation.** Start with the [reuse and coverage check](INTEGRATION.md). Inspect existing screens, artwork, entry points and state. Test all relevant consumers or record a specific exception. The checkpoint flags changed direct callers and possible parallel implementations. The inventory cannot certify integration.

**Focused QA · R256.** Preview a change with `python3 -B scripts/ui_review.py`. Use `--issue UX04 --run --sync` to reproduce one [board item](UI-BOARD.md) at both sizes. The [instructions](VISUAL-QA.md) cover image selection, untested controls and the autonomous loop. Small iterations do not need full app acceptance. Whole-app release evidence is still collected at the delivery boundary.

**Visual acceptance · R252.** Use the [mobile journey gallery](VISUAL-QA.md) before and after learner-facing changes. Full acceptance runs include it automatically. Audits reuse a recent matching pass. Use `python3 scripts/checkpoint.py --history` only when you need earlier handoffs. Read the delta and inspect the actual screen with its surrounding steps. Record independent review separately. Use `python3 -B scripts/visual_gallery.py --only new` to iterate on first use, sign-in and settings.

**Contextual grammar.** Run `node scripts/audit-grammar-context.mjs` for the bilingual inventory, embedded opportunities, distractors and first-session reply coverage. Use `python3 scripts/acceptance.py run R248 R249 R250 R251` to replay the learning and mobile checks.

Open **[Test status](TEST-STATUS.md)**. The first list gives the checks to try on a phone. Expand the archive underneath for confirmed results. In the tables, select an ID for the expected behavior or a date for the evidence. [Requirements](FEATURES.md) explain the product decisions. [The review log](REVIEW.md) gives phone routes and known limitations.

A result answers “did these examples work on this build?” A partially delivered feature can pass its examples. A pending Android check stays open even if the browser passed. Future requests have no test date. Only the learner can approve a feature.

## Default edge cases

Use the [risk matrix](EDGE-CASES.md) to select meaningful counterexamples for every change. Include the nearest plausible wrong answer and check what must remain unchanged. Exercise both sides of a threshold and the exact boundary. Try interruption, retry and reload when the feature saves progress. For a failure, keep a reproduction, fix the common cause, run the regression and its neighboring flows, and date the evidence. Keep physical-device and learner observations separate from simulations.

## Run the checks

Use the repository root. The baseline used Python 3.12, Node 24, Playwright for Python and Chromium. The mobile runner uses an isolated 412 × 915 touch profile and a local server.

| Task | Command |
|---|---|
| See what the next audit would run | `python3 scripts/acceptance.py audit --dry-run` |
| Check navigation and everything due | `python3 scripts/acceptance.py audit` |
| Shorten the reuse window to two days | `python3 scripts/acceptance.py audit --max-age-days 2` |
| Repeat the cross-feature edge checks | `python3 scripts/acceptance.py run R113 R114 R115 R116` |
| Test the entire app and save the results | `python3 scripts/acceptance.py run` |
| Read one outcome, example, checks and previous result | `python3 scripts/acceptance.py brief R61` |
| Test selected outcomes and save just their results | `python3 scripts/acceptance.py run R61 R62` |
| Detect gaps without running the app | `python3 scripts/acceptance.py check` |
| Display gaps without changing any test dates | `python3 scripts/acceptance.py refresh` |

### On-demand audit

Every audit runs the unit routes, search navigation, session search, category search and dialogue lookup in Chromium. Keep the five mobile flows together in the navigation requirement. The command stops if any required route loses its binding.

For each other automated outcome the default window is **seven days**. The latest automated result must be a complete pass, younger than seven days at the time of selection, for the same app files, requirements, decisions and linked tests. A missing, failed, incomplete, changed, expired or future-dated result triggers a new check. Use a non-negative whole number for `--max-age-days`. Zero reruns all automation. A dry run shows the selection and writes nothing.

An audit runs the union of the selected checks once. Its log counts just those executions. If a shared test fails or is incomplete, every outcome relying on it is flagged. A successful shared test cannot renew a skipped outcome. Recent passes retain their original dates and evidence links. The command also lists open issues, partial deliveries, phone checks and reviews. A recent automated pass can save a repeat run while a separate phone check remains open.

### Full verification

For a public release, the [parallel workflow](PARALLEL-QA.md) runs the same inventory on independent machines and records matching successful jobs from the exact commit. Use the local full check for private work or when the remote evidence cannot be verified. Keep focused edits on the [short loop](VISUAL-QA.md).

For the local full check, use `run` without IDs. It always checks content, data, offline files, role consistency and the tracking rules. It then runs every Node suite and mobile Chromium flow once, regardless of age. A failed preflight or interrupted run cannot renew a passing date. A completed run keeps failures and incomplete results in [the history](test-runs/) before reporting problems. Run one writer at a time. Commit the report and new logs with the change.

**On a failure**, check the example against the latest decision and reproduce it. Fix the product or a demonstrably obsolete test. Add a short explanation and link both attempts in [delivery notes](DELIVERY.md). Rerun every affected ID. A failing shared test flags every dependent outcome. A successful subset renews only the requested outcomes. Older evidence stays in the history.

## Keep requirements current

1. Give each independent request a stable R number in [REVIEW](REVIEW.md). Write where to start, what to do and what should happen. Add details to [FEATURES](FEATURES.md) when a request needs several independent examples. Keep the existing ID when correcting an outcome.
2. Check the latest explicit learner decision against [current preferences](LEARNER.md), the relevant brief and any available conversation. Record a changed rule, the earlier expectation, the reason and both IDs in [decision changes](FEATURES.md#changes-to-earlier-decisions). Preserve useful examples without transcripts. If a material conflict remains unresolved, flag it and ask in ordinary chat.
3. Change the actual tests with the decision. Cover the desired example, a nearby case that must behave differently and other screens sharing the same logic. Add the links to [acceptance.txt](../data/acceptance.txt). A bare name selects `tests/NAME.test.mjs`, `@name` selects a mobile flow and an ID includes its detailed checks. Use `!later` for requested future work, `!device` for hardware and `!review` for manual process checks.
4. Run the affected checks. Run the whole app for an app change before delivery. The normal checkpoint warns about outdated coverage. `python3 scripts/checkpoint.py --check` refuses missing links, unassigned tests, stale automated results or a failed check. It cannot judge whether a test really asserts the right thing. Read the assertions before closing the request.

A change to shipped files conservatively marks all prior app results for retesting. Changes to an expected outcome, decision, binding or test invalidate its linked evidence. Each mobile flow tracks its own code and the helpers it calls, including nested calls. Adding or reordering a separate flow in `CHECKS` preserves unrelated results. Changes to the shared runner, imports or module constants recheck all mobile flows. Refreshing the report preserves the old date. When publishing a new build, update the installed version and the phone checks that mention it.

## Record phone feedback

The learner can report results in a later conversation. Ask for the ID, installed version and what happened. Read `brief ID` before recording. If a result could refer to more than one test, clarify the relevant behavior. One Sprint report may cover music continuity and volume, but record both only when the learner actually checked each.

1. Check that the reported version matches the build being verified. Use its checkout if the working copy has since changed. Supply `--version` to reject a mismatched version before writing.
2. Record each observed outcome with `python3 scripts/acceptance.py observe ID device RESULT "Short public-safe observation" --version VERSION`. Replace `RESULT` with `pass`, `fail` or `incomplete`. The UTC log date is the recording time. Include an earlier observation date in the note if known.
3. A current pass moves that item to the phone archive. A failed or partial attempt stays visible. The command saves the result and updates the index before reporting any outstanding failures. A changed build or criterion reopens the item and retains a link to its previous result. The audit age limit applies only to automation.
4. For a new phone check add `!device` to its binding. The queue uses the linked requirement by default. Supply a short title, action and expected result in the `PHONE` entries in `scripts/acceptance.py` for a concise French route. Keep previous IDs and dated files.

## Independent checks

For a short assignment give a reviewer one ID, the output of `brief`, a clean profile or named fixture and the current build. Ask for the action, expected result, actual result, one boundary case and remaining uncertainty. The coordinator reviews ambiguous results and records evidence. The same brief can be reused by a person or a lightweight agent.

For example, R61 asks a reviewer to try *hablo* for *habló* with automatic continuation enabled. Check for an accepted yellow correction and continuation. Then change the verb ending and check that a genuinely different answer still gets corrected. A browser transcript simulation cannot establish microphone quality.

For a witnessed process check use `python3 scripts/acceptance.py observe ID review RESULT "Short observation"`. Keep notes public-safe. Never upload a learner’s save, feedback export, recordings or raw test traces. The runner works on demand and has no access to an installed phone.
