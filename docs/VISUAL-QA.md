# Visual acceptance for Ruleta

A working control can still be in the wrong place. Judge the whole trip from an ordinary entry to a useful result and back. Use this process in every chat that changes the learner experience. Keep it proportional. A small copy fix can use a focused before/after. A new destination deserves alternatives.

## Parallel review during a release

For a release, see [how to split the full check across independent machines](PARALLEL-QA.md). Keep focused feedback local.

**Keep parallel work useful.** While a full release check runs, inspect its existing screenshots, triage click coverage, prepare documentation and stage the live file comparison. Leave the candidate and its checks unchanged. The [upgrade rehearsal](OFFLINE.md#rehearse-a-recent-upgrade-without-a-real-account) can run separately on an isolated profile when capacity permits. On two-core machines avoid overlapping it with the offline installation checks. Watch for contention before diagnosing a slow reload. Never publish until all affected checks pass.

If there is more work in the queue, **start the next item in a separate directory**. Use a detached Git worktree for a committed candidate, or stage the intended candidate files and export the index as shown below. Keep that copy for experiments only. Bring reviewed changes back after the current release and check them against their own build. A full run already executes the checkpoint preflight and all Node suites. Avoid repeating those checks for the same build.

```sh
# The copy contains the index, excluding unstaged changes, profiles and prior captures.
trial=$(mktemp -d)
git checkout-index --all --prefix="$trial/"
printf 'Experiment directory %s\n' "$trial"
```

## Low-cost review loop · R256

The default is a plan. No new watcher, scheduled job, model call or automatic full suite. Work from the [board](UI-BOARD.md) and use the existing script for each layer.

```sh
python3 -B scripts/ui_review.py --queue
python3 -B scripts/ui_review.py                         # unstaged, staged and untracked vs HEAD
python3 -B scripts/ui_review.py --since HEAD^          # include the last commit
python3 -B scripts/ui_review.py --issue UX04           # inspect selection only
python3 -B scripts/ui_review.py --issue UX16 --flows  # keyboard and correction journeys only
python3 -B scripts/ui_review.py --issue UX04 --run --sync
python3 -B scripts/action_audit.py --only word_scroll lexicon_tiles
python3 -B scripts/ui_review.py --report latest --against run-EXAMPLE
```

1. Pick a P1 learner problem or one shared system. Check that it matters before changing the interface. `--area` and `--issue` select the explicit scope instead of the diff. File matching uses shared owners and known page styles. Shared shell files and unmapped app files widen to the visual gallery. Inspect the printed scope. It is a hint, not a dependency proof. Use `--flows` for the listed functional journeys without a capture or release record. For broad or unrecognized diffs, removed checks or empty selections, first inspect the change and select a specific area or issue. Include cross-cutting callers when a change can affect them.
   A version label alone selects Settings. Any other edit in the HTML still widens the scope. A diff in the mobile runner adds changed journeys and dependents of changed helpers. Shared runner changes can select every journey. If the list includes the gallery, the shortcut stops and asks for a narrower scope. Explicit area and issue choices intentionally override this discovery.
2. Capture before editing or reuse a matching run. `--run` exercises the selected profiles at both phone sizes. No AI is invoked. For an even smaller first pass use the one-width command below. Work in isolated synthetic contexts. Keep the same profile for comparisons. `--against` accepts an earlier successful run covering the requested profiles and widths, even a partial run. The comparison directory is separate from both originals.
3. Start with `triage.json`. With Pillow and matching local captures the script sets aside tiny rendering noise on an identical app and browser only. It requires identical taps, metrics, warnings and errors, changes of at most two per RGB channel, at most 25 differing pixels and at most one pixel per ten thousand. All other differences stay in the queue. No Pillow or no previous PNG means exact matching only. Read `review.json` for missing captures, failures, new warnings, extra taps, changed images and nearby IDs. A missing step blocks closure. A changed browser may cause widespread pixel noise. `changed.html` contains only new or changed PNGs, once per exact image. The number in the sheet maps to `sheetNumber` in the small report. No file is created for identical pictures. Tap changes and new warnings can still require a check even when every PNG is identical. Open the original image and neighbors only where needed. Keep blind reviewers free of the warning list. Inspect a sample of unchanged states on broad reviews. Exact hashes can flag harmless changes and cannot detect an invisible broken handler.
4. `--sync` retains new signals under stable IDs. The same route and warning category are grouped across widths. A returned signal on a Fixed issue marks Recheck. A partial run cannot auto-close anything. Update issue text, priority, system and status after judgment. Add qualitative findings with the next UX number and a dash in Signals. Preserve prior evidence when updating. Keep a short reason on accepted exceptions. Stop a cycle when only hardware or product decisions remain, a fix has twice failed the same check, or further changes would require unrelated redesign. Record the blocker and continue independent work.
5. On retest verify actual destinations, saved credit, cancellation and Back. Repeat the smaller loop for the next shared problem. Keep full acceptance for a coordinated release or explicit full test. A focused result never renews untested routes. The default checkpoint reports stale evidence without starting every test.

## Calendar links

Run `python3 -B scripts/check_plan_links.py` from the project root when reviewing assignment mappings. This optional sweep creates synthetic completed slots, alternates programmatic clicks on unit titles and images, and checks the displayed unit and return to the selected day. It compares the interface with the configured mapping. Use `python3 -B scripts/smoke.py --only plan_calendar` for actual mobile taps, independent expected destinations, challenge eligibility and saved progress. Review teaching fit separately.

## What the action counts mean

`actions.json` records control groups seen at captures and before trusted clicks or changes in the synthetic browser. The active dialog or underlying page includes offscreen rendered items, excludes hidden drawers and keeps disabled-only targets separate. The observer cannot activate anything. Browser tests themselves use existing fixtures. A passed route credits observed interaction, not every variant's correctness. Identical markup can merge distinct actions, and dynamic markup can split one. Unvisited states, gestures, Canvas regions, custom handlers lacking control markup and native dialogs may be absent. The inventory is a lower bound on route discovery. It is not proof of exhaustive coverage.

Use `python3 -B scripts/action_report.py latest` for a local filterable list, including control groups absent from the tracked reference. Add `--focused .visual-qa/focused-interactions.json` to include a targeted run of the same build. Read the run’s `action-review.json` for new controls, failed journeys and representative checks. The short queue groups dictionary rows separately by page and status. The full list is in `controls.json`. Search the HTML or turn grouping off to see individual matches. A new label can change a key even when its handler stayed the same. The focused command above records only its selected checks in `.visual-qa/focused-interactions.json`. Never treat these as full evidence. For an explicit census only, reuse a full, successful visual run of the same build. Run these sequentially on small machines. The navigation checks compare the conversation directory and grammar topics to the catalogue, verify exits, and check learner credit. The extra routes exercise practice controls and file recovery with a disposable clipboard and local data. The settings probes replace the provider with in-memory storage and simulate browser installation and speech. These checks exercise the surrounding controls only. Actual identity, storage, voice and installation need their own acceptance checks.

```sh
python3 -Bu scripts/action_audit.py --all
python3 -Bu scripts/navigation_audit.py
python3 -Bu scripts/navigation_audit.py --extras
python3 -Bu scripts/navigation_audit.py --settings
python3 -B scripts/action_report.py run-EXAMPLE --publish --extra .visual-qa/navigation.json .visual-qa/navigation-extras.json .visual-qa/navigation-settings.json
```

For an isolated failure, inspect the log first. Repeat just the failed names with `scripts/action_audit.py --only` and append `--retest .visual-qa/focused-interactions.json` to the publication command. It requires the exact failed set to pass on the same app build after the sweep. It retains the original log and lists the retries. For a targeted menu check use `scripts/navigation_audit.py --only` with topic or grammar IDs. Keep file and production operations isolated.

Review the [coverage report](UI-ACTIONS.md) and the ignored `.visual-qa/controls.html` before committing the new reference. Keep unverified controls on the board by surface. Avoid paying to recapture the full set for small changes.

## Design before implementation

Begin with [necessity and integration](INTEGRATION.md). A technically correct screen can still be unnecessary.

1. Write one learner goal and the starting state, including what the person can reasonably know. Trace discovery, first useful action, help, wrong answer, interruption, finish and Back. Inspect the screen before and after the one being changed. List what can be removed, redesigned, linked or merged and name the destination of each moved action.
2. For substantial changes, compare two or three distinct layouts or routes using the same task and data. Start with sketches or disposable local HTML, existing assets and simulated progress. For a navigation change make the leading version clickable before integrating the engine. Compare an ordinary day with one awkward case. Avoid maintaining a second app.
3. Choose the simplest route that preserves deliberate practice, discovery and progress. Explain the tradeoff briefly. Try the first integrated version as a draft. Reproduce credible findings, fix shared causes, rerun the affected paths and inspect the final render. Keep the test and reference decision with the project.
4. For meaningful UI changes, use the [blind review](PLAYTEST.md) when permitted. Give a reviewer only a goal, a starting profile and a candidate. Withhold implementation notes, directions, intended button names, expected results and flagged screenshots until their first attempt. Prefer a fresh context and rotate perspectives. If independent review is unavailable, report that gap and run a fresh self-check. A script never signs off on taste or human understanding.

## Design checks

- **Does the text earn its space?** Before building and on each changed screenshot, including Home, Map and Town, cover the instructions and repeated status lines. Can someone tell what to do, where a tap leads and what changed? If so, remove the repetition. Otherwise try putting the meaning on the existing control with a short label, a familiar icon, a progress rim or a compact action. Put occasional detail in the relevant sheet. Compare one busy or interrupted state and check the tap and return. Keep needed teaching, corrections, consent, consequences and ambiguous actions explicit. Preserve accessible names, non-colour cues and 44 px touch targets. Record the main keep, cut or merge decision with the journey. The gallery now prompts on a visible paragraph of 32 words or more and three matching visible status lines with varying digits. These are review prompts. They do not judge whether the text is useful.

- **Momentum.** A returning learner can resume the intended session in one tap. Aim for two or three taps to an ordinary drill. Count from a named origin. A reasonable exception is a deliberate review before applying a bulk edit.
- **Hierarchy.** One clear main action per decision. Aim for three common choices and one path to customization. Answer choices, alphabet lists and independent settings have different purposes. Avoid repeated headings, near-identical destinations and multiple rival progress bars. Keep the current subject, next format and type of progress understandable.
- **Fit.** Check 412 × 915 dark and 320 × 660 light. Inspect the keyboard, long strings, focus, scroll, contrast, reduced motion, 44 px hit areas and the bottom navigation. Preserve search, help, exit, state and the place in long lists. For visual work compare both themes at a common width as needed.
- **First use.** Can someone do something useful before reading instructions? Test a short, skippable interaction in context, recovery from a wrong answer, a familiar learner bypass, and replay from help or settings. Compare a guided first action with brief slides or a spotlight on actual controls before choosing a redesign. Avoid a forced tutorial on return. Check that trying the example leaves existing scores alone.
- **Accounts and settings.** Test a shared link and the in-app route. Check orientation, sign-in, guest entry and how to return. Verify whether someone can distinguish local progress, backup health, install status, updates and offline speech. Keep manual export and recovery easy to find. Avoid a cut-off heading, a generic settings wall or an instruction paragraph as the only route.
- **Learning.** Correct the actual mistake. Check the hint, next exercise, independent credit and saved state. Verify one missed word, a completed topic, a skipped lesson and an early day. Preserve the art, optional exploration, speed controls and direct paths the learner likes.

## Running the gallery

Use Python 3, Playwright and Chromium as for the existing mobile checks. From the repository root run:

```sh
python3 -B scripts/visual_gallery.py --only new --widths 412
python3 -B scripts/visual_gallery.py --only mistake returning
python3 -B scripts/acceptance.py run R252
```

The last command runs the full visual matrix and dates the automatic evidence. Full acceptance always runs it. Audits reuse a recent pass on the same app and tests, and rerun when stale, changed, failed or missing. Use the first two for cheaper iterations. No external model, account, real save, screenshot upload or API key is involved. Synthetic, isolated Chromium contexts use loopback, blocked external network access, a fixed date in Colombia, seeded random choices and reduced motion. The offline case disconnects **after** launch. Installed PWA, keyboard, microphone, Google and real device checks remain separate. The gallery does not measure retention.

| Profile | What to inspect |
|---|---|
| new | First visit, trial, retry, success, placement, dismissal, settings and file recovery, replay, account link and local start |
| returning | Partly learned colours, today's recommendation, calendar, calendar launch, recall and quiz, Back, filtered list, unit, customization, map, lexicon and preferences |
| intermediate | Familiar vocabulary, verbs, tenses, conversation discovery, rules and mixed grammar |
| mastered | Many familiar words and an exhausted topic |
| mistake | Exact los/las substitution, tip, saved repair after reload, review groups, changed time and a separate pronoun grading probe |
| behind / ahead | Missed day, celebration and early completion without inventing a streak |
| offline | Connection loss, backup panel, sign-in response and retry availability |

## Independent first impressions

After a capture, run `python3 -B scripts/visual_gallery.py --blind latest` or give a specific run name. Use the same `--out` directory if customized. This verifies and reuses the existing images locally. Share only **blind.html** and a learner goal with the reviewer. Each number corresponds to the same card in **index.html** from that run. Names, hints, routes, flags and comparison images stay out of the blind sheet. The sheet may contain several journeys. Adjacent images do not prove a navigation path.

Once the first impressions are recorded, compare them with the grouped prompts in **delta.json** or **index.html**, then replay the riskiest disagreement. Count a prompt only if the script observed something specific. A general density flag or a question copied from a prior critique gets no credit for a semantic finding. See [the independent comparison](BLIND-REVIEW.md).

## What to inspect automatically

Open the path printed at the end or read `.visual-qa/latest.txt`. Each run has a standalone **index.html** contact sheet, original PNGs, **results.json** and a small **delta.json**. Start with the delta, open a flagged screen and its neighbors, and sample an unchanged route. Click a thumbnail for larger images. Only local references contain before images. Missing views are listed within the requested scope. Compare at matching browser versions and fonts. A pixel change can be harmless. Identical pixels may still hide a broken interaction.

- **Failures** include a missing journey step, uncaught page exception, empty surface, broken visible image, horizontal overflow or an explicit state assertion. Investigate the application and the test. Do not replace a valid failing requirement just to obtain a pass.
- **Review prompts** include possible small targets, clipped labels, repeated names, multiple wide yellow actions, deep controls, dense copy, extra dialogs, long paths, competing first steps and disabled primary actions. The control count uses visible center points. The word count covers the active surface including scrollable material. Tap counts cover scripted clicks since the last load, excluding typing, scrolling and internal test setup. These heuristics can miss visual hierarchy or flag legitimate lists. Italic questions are editorial reminders. Similar French labels, a tip missing the corrected word, competing scopes, offline actions and pronouns graded as typos are prompts for review. A good explanation may paraphrase a rule. A count across two lists does not prove a double charge.
- **Judgment** includes whether the screen feels polished and coherent, whether a learner understands what happens next and whether the lesson teaches the right thing. Inspect first, then record what worked, the strongest remaining concern, action taken, evidence after changes and device-only unknowns. A green route alone cannot close this review.

## Comparing versions safely

The tracked reference contains IDs, taps, build information and image hashes only. It records what the build looked like, including known rough spots. For before/after comparisons, capture a full local run before editing, inspect it, then use its printed directory name:

```sh
python3 -B scripts/visual_gallery.py
python3 -B scripts/visual_gallery.py --baseline run-EXAMPLE
python3 -B scripts/visual_gallery.py --only new returning
```

Use `--out PATH` for a separate local comparison. Existing local baselines are protected. Archive the baseline before intentionally changing it. After review, use `--baseline run-EXAMPLE --portable` only to refresh the tracked technical reference from a full successful run. Explain the accepted differences in the change. Never promote a failed capture or commit private screenshots. Remove old ignored run directories when no longer needed.

## Extend the suite

When changing a screen, extend its journey in `scripts/visual_gallery.py` with a stable name, a readiness check and the relevant boundary. Add focused checks to the normal functional tests for stored credit, retry, data loss and accessibility. Keep heuristic tests in `tests/visual_gallery_test.py`. Run affected profiles first, then the standard release process. A new route should be reachable through its real entry and tested with Back. Document internal fixtures, such as opening a precise recall example directly. The gallery is a sample of important decisions, not a census of every possible state.

## First run on 1.92.1

[Recorded check](test-runs/2026-12-30T200105Z-focused.md). Two complete passes covered 47 states at each of two sizes on the same app. All 94 PNG fingerprints and scripted tap counts matched. No capture failed. The second pass marked 37 states for inspection, including legitimate long lists and stacked dialogs. This establishes repeatability in this environment. It does not establish that the app is easy to use. The first draft of the test selected a hidden quiz checkbox before the recall field. The final test waits for the visible field.

- **Keep** the direct home start and the café trial’s wrong-answer recovery. The day view opens an eligible scheduled task. Calendar completion and practice on a given date stay separate.
- **Revisit** the two first steps, a shared sign-in link without a visible page title, a disabled action after the last known colour and the first filtered word starting at 48% of the 412 px screen’s height. See [backlog](BACKLOG.md).
- **Additional checks** included an intentionally changed screenshot, a 320 px offline viewer, omission and scope fixtures, duplicate and small controls, and four existing mobile flows (`plan_calendar`, `signed_filters`, `precise_repairs`, `practice_routes`). No live sign-in or learner data was used. No independent approval is claimed.

## Second round

See [the follow-up review](REVIEW-ROUND-2.md) for the observed failures and decisions. Track changes only over matching routes. New paths cover plan editing, discovery, leaving a finished selection without changing it, resuming late work, and contrast grading after a reload. The gallery flags mid-word wraps in visible actions, even when the label fits its box, and a hidden study action. Verify each alert in the images. A long but readable word or a secondary action below the fold may be acceptable.
