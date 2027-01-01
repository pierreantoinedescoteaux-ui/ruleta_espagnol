# Ruleta delivery check

Updated 2027-01-01. Start with the decision and the route a learner actually uses. This page indexes the existing [requirements](REVIEW.md), [roadmap](ROADMAP.md), [backlog](BACKLOG.md), [UI board](UI-BOARD.md) and [checks](TEST-STATUS.md). Keep detailed results with those sources.

## Current release boundary

- **Prior release 1.96.1**. The deployed index, service worker, map, unit view, unit lobby, word parts, search and personal vocabulary scripts matched GitHub main b4c6b81 byte for byte on 2027-01-01. The [318 passing checks](test-runs/2027-01-01T171315Z-full.md) cover that release. A cached installation or a particular learner history still needs its own check.
- **UI included in 1.97.0, originally ui/city-relief**. Six original landscapes and earned metal frame from fff2685, followed by the approved popup simplification in 75cc967. See [city and unit evidence](UI-BOARD.md#city-relief--1962). The UI was folded into the combined release.
- **R287 received**. The 03217e0 word-sense branch includes the permanent [review editor](../scripts/word-review.mjs) and [word scoring](WORD-SENSES.md). Release 1.97.0 combines it with the separate 1.96.2 UI work. Verify inferred versus direct evidence, review queues, grouped lookup and continued use of existing progress.
- **Combined verification complete**. [321 checks](test-runs/2027-01-01T194205Z-full.md) passed on [09a0ee5](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/actions/runs/53188968672). Deployment approved on 2027-01-01. [Ruleta 1.97.0](https://pierreantoinedescoteaux-ui.github.io/ruleta_espagnol/) uses worker ruleta-v1.97.0. The previous release is tagged `ruleta-v1.96.1-pre-1.97.0` at b4c6b81.
- **Release process**. Integrator combines on current main, resolves any version collision, regenerates offline integrity and runs the [full release checks](PARALLEL-QA.md) on the combined app. Verify a rollback reference on the previously served revision and preserve the same origin and storage. Record the tested SHA, public URL, served version, worker and relevant changed files after publishing. Never reuse pre-merge evidence as combined acceptance.

## Additional checks on the 1.97.0 candidate

Candidate [09a0ee5](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/commit/09a0ee523f9587678023e344ab2abb039f043829) includes the word-sense branch through 03217e0 and the UI changes from 315ba89. The approved source of the word links is unchanged. The earlier 321-check report applied to the word branch only. The UI reference list now reflects removal of the next-unit shortcut inside the sheet. End-of-lesson navigation and the map still use the unit path.

- Verified the editorial tool, registry, score calculation and production attribution against 03217e0. The editor returned an empty pending queue. The offline inventory contains all six city backgrounds and the sense files. In the candidate, the course check found 2,520 bilingual cards, 754 expressions and 2,322 links. The 97 fixed expressions keep their own scoring.
- In mobile Chromium, the Chez moi sheet showed its earned Bronze medal while browsing all levels. Opened and cancelled custom practice, opened the words counter, checked that comprar un piso showed a 60% estimate and returned to the original map stop. Checked for overflow and inspected both 412 px dark and 320 px light.
- Ran scripts/check-learning-update.py --automatic against a clean export of b4c6b81. Preserved preferences, plan, eight word reviews and the Bronze list. The pharmacy opened offline.
- Additional same-origin rehearsal with synthetic progress. Updated 1.96.1 to 1.97.0, answered comprar un piso via the recall grader and confirmed apartment credit without floor credit. Rolled back to 1.96.1 and opened offline with all 12 review records. Saved five more XP in the older app, updated again and reopened offline. The checked preferences, reviews, evidence, plan, verb items and progress matched at each transition.
- The 15 worker tests and all three simulated backup journeys in scripts/check_cloudflare.py passed, including interrupted login, history restore, stale writer protection, installed offline reloads and saving after reconnect. No real credentials or learner profile were used.

This evidence covers the candidate with synthetic data. Production authentication, physical phones and learner acceptance remain separate. For rollback restore the tagged app and its worker together in a new commit on the same Pages origin. Preserve history and device storage. Verify the version and saved progress after activation.

## Open work by decision

| Source | Evidence and gaps | Next action |
|---|---|---|
| [Original screen review](SCREEN-AUDIT.md), [independent review](BLIND-REVIEW.md), [UI board](UI-BOARD.md) | 32 tracked outcomes, 12 Fixed, 11 Keep, 9 Verify. None of these labels alone proves a release. | Check UX04 vocabulary density, UX10 calendar return, UX16 corrections, UX17 late plan, UX25 attendance, UX28 long titles, UX30 and UX31 first-use labels, UX32 system theme. Keep physical phone judgments open. |
| [Duplicate actions](ACTION-AUDIT.md) | Seven groups. Part of group 6 implemented locally. Play a dialogue and inspect its vocabulary have different outcomes. | Use the [redesign brief](REDESIGN.md) for the remaining single-type book case and groups 1–5 and 7. Begin with Parler and Situations. |
| R280–286 | Baseline controls, city routes, awards, quiet search and compact library reached 1.96.0–1.96.1. The 1.97.0 release includes the scenery and popup changes. | Check actual phone behavior and the learner's own searches before closing these rows. |
| [Earlier practice audit](PRACTICE-AUDIT.md), R257–260, R278–279 | Shared routes already exist. Remaining requests include speech-free preference across activities and optional help after hard recall. | Check full-round return and saved session, then scope one shared setting and one recovery policy. Preserve independent credit. |
| [Learning and research](ENGINE-RESEARCH.md), R268–277 | Experiments, authored lessons and Stage 1A have different delivery states. | Verify each reusable capability in the app before counting it as delivered. Research branches stay separate. |

## Repeatable reconciliation

1. Check the live site and the current remote main independently. With up-to-date local remote refs run `python3 -B scripts/delivery_inventory.py`. This reads the selected revision and the advertised GitHub branch heads. Compare to the previous snapshot. Missing objects mean unknown. Inspect a new branch's diff and actual author handoff before assigning it.
2. On 2027-01-01 the public reference had 346 feature rows. Of those 18 were Requested, 22 Partial, 27 Preview, 7 In progress, 2 Phone check, 13 Documented, 256 Live and one version-labelled. Reconcile stale labels against release evidence. Of 62 branch tips, 45 were ancestors of main. The 17 others were 14 research branches, two documentation/handoff branches and a separate conversation prototype. Several names shared a commit.
3. For each change record the requirement ID, decision, owner, source commit, test evidence, public release and any device dependency. Distinguish approved, implemented, tested, deployed and confirmed on the target device. A successful check on another version cannot close an item. Retain superseded decisions with the reason.
4. Check privately each day. Advance clearly approved local work when no other owner is editing it. Report new evidence or blockers and recommend a choice when one is needed. Never convert this check into automatic publication. Suggest a weekly rhythm once remaining entries are stable.
