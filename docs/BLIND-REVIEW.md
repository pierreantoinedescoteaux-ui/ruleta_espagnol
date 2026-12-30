# What an independent review caught in 1.92.1

A separate AI chat worked without the earlier audit, developer notes or gallery warnings. It inspected 47 original 412 px images and 12 at 320 px. It then replayed the ten first-visit screens at 412 px and tried a learner task at 320 px through the visible controls. All sessions used disposable local profiles. This is a test of the review method. It provides no estimate of how often real learners have these problems.

## Comparison with the earlier 12 paired reviews

I scored the initial observations before counting the additional live task. **Direct** means the reviewer independently identified a central problem. **Related** means they found friction on that journey but missed the main diagnosis. **Missed** means the initial notes did not call it out. The original reference is the 1.92.1 mobile design review, pages 02–13. Some of those comparisons require states outside the original gallery. The independent review was limited to 12 observations. Silence does not indicate approval.

| Earlier review | Blind result | What the original script contributed |
|---|---|---|
| Two plausible starts | Direct. Placement can be bypassed. Preserve the café retry. | Flagged simultaneous starts. |
| Extra home activities suggest competing sessions | Missed. | Captured the expanded menu without an alert. |
| Editing a goal competes with checking today | Related. Unclear units, date format and overdue work. | An editorial question only. |
| Mots hides the next format behind Continuer | Related. Unclear review length and consequences of skipping. | Flagged button density on expansion only. |
| Too little room for the first word | Direct. At 320 px only one entry is visible with similar routes for the five new words. | Measured first row depth. |
| Seen, solid and Bronze counts appear incompatible | Direct. Also found the dead end after the last colour. | Flagged a disabled action. Had no interpretation of progress. |
| Correct span, wrong tip | Direct. Caught the irrelevant quarter-hour tip. The empty queue image contradicted the earlier audit. | Checked the span only. A stale capture concealed the two groups. |
| Four taps to mixed grammar | Missed. | Detected the route exceeded its three-tap budget. |
| Nearly identical questions route to different activities | Direct. The size of the four venue shortcuts got less attention. | Counted controls and small targets. |
| Different voice and submit patterns across modes | Missed. The corresponding quiz was missing from the gallery. | Lacked a matched comparison. |
| Two ways to start regular verbs are hard to distinguish | Missed. | Flagged density only. |
| File recovery and voice setup are scattered | Related. Found account clutter, connection messages and offline sign-in. | Detected preferences near sign-in. File controls were below the first capture. |

Five direct, three related and four missed. This compares one short independent review with a more extensive audit. The earlier gallery already identified the shared link's hidden heading and the disabled final topic. These are corroborations.

## Added evidence

- **The test could pass on the wrong state.** At both sizes the empty and post-answer review PNGs had identical hashes. The synthetic exercise used its own loaded state. Reopening the same fragment retained the old page even though the save held a single repair for *las*. A true reload showed one entry in each of two groups. This warrants a clearer explanation. It does not establish two deductions. The revised test uses Terminer, checks the stored target before and after reload, requires the populated repair group and opens the next gap at a different time.
- **A correct Spanish word can be the wrong answer.** In Mots → Autres options → De mémoire, *nosotros* for « nous (groupe féminin) » defaulted to Petite faute. After an unrelated error on *tú*, the reviewer found only *tú* in word review after reload. The advisory probe checks both directions for *nosotros/nosotras* and *ellos/ellas* alongside invented misspellings. All four meaningful substitutions received the typo classification. Only the first direction was independently traced through default selection and the queue.
- **The review total moves.** The reviewer selected *tú* correctly. The display changed from 0/1 to 1/2, then requested typed recall and finished at 2/2. The extra check has a purpose. The changing total needs an explanation or a stable item count.
- **What is optional today?** After earning the badge, home still foregrounds Commencer. A learner a day behind saw an overdue row and one planned session. The date field's order may depend on the browser. Check the meaning and locale on the target phone before changing scheduling.
- **Offline confidence.** Google appears actionable after disconnection. Test the response and ability to retry. A denied microphone in simulated Chromium does not establish Pixel permission behavior.

## What changes for the next review

Use the [blind sheet](VISUAL-QA.md) before sharing diagnoses. For important changes, ask for one unscripted variation and then compare two related surfaces side by side. The script can verify a persisted result, measure a route and highlight similar choices. An independent reader can explain a likely misunderstanding. Keep the two records separate. Prefer these targeted comparisons over another exhaustive review or a higher quota of warnings.

## Retest on the same application

The [recorded run](test-runs/2026-12-30T203052Z-focused.md) captured 52 states at each size with zero route or layout failures and zero missing screens. There were 60 screens marked for inspection, grouped under 25 distinct prompt texts. The old count of 37 marked screens covered fewer states and fewer detectors. These counts measure review workload. They do not measure improvement in the app.

- The new 10 images cover the lower settings controls, a scheduled lesson launched from the calendar, the quiz counterpart to typed recall, the actual article retry and the offline sign-in response at both widths. The Google action returned a local instruction to reconnect and remained available to retry. No provider was contacted.
- Of the original 94 images, 88 matched exactly. The corrected queue and a genuinely fresh local start account for four changes. The shared-link and offline status images at 320 px differed by at most two intensity units per colour channel. The tracked reference now uses these reviewed captures. It includes known design concerns.
- Both sizes flagged the mismatched tip, two visible review groups, similarly named conversation and grammar actions, competing regular verb starts and the generic action after a completed day. The filter header pushed the first item down to 48% at 412 px and 75% at 320 px. Exact screen hashes remain useful for changes. Keep interpreting the rendered result.
- The numbered and annotated sheets and the 12-image comparison were opened offline in a 320 px Chromium viewport. Image decoding, horizontal fit, filtering and full-size inspection passed. Code-level checks include counterexamples for hidden labels, a tip that names the target, unavailable offline controls and a substituted PNG. No live UI or grading behavior changed.
