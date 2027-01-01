# Ruleta delivery check

Updated 2027-01-01. Start with the decision and the route a learner actually uses. This page indexes the existing [requirements](REVIEW.md), [roadmap](ROADMAP.md), [backlog](BACKLOG.md), [UI board](UI-BOARD.md) and [checks](TEST-STATUS.md). Keep detailed results with those sources.

## Current release boundary

- **Public 1.96.1**. The deployed index, service worker, map, unit view, unit lobby, word parts, search and personal vocabulary scripts matched GitHub main b4c6b81 byte for byte on 2027-01-01. The [318 passing checks](test-runs/2027-01-01T171315Z-full.md) cover that release. A cached installation or a particular learner history still needs its own check.
- **Local 1.96.2 candidate, ui/city-relief**. Six original landscapes and earned metal frame from fff2685, followed by the approved popup simplification in 75cc967. See [city and unit evidence](UI-BOARD.md#city-relief--1962). No publication yet.
- **R287 received**. The 03217e0 word-sense branch includes the permanent [review editor](../scripts/word-review.mjs) and [word scoring](WORD-SENSES.md). This 1.97.0 candidate combines it with the separate 1.96.2 UI work. Verify inferred versus direct evidence, review queues, grouped lookup and continued use of existing progress. Wait for explicit deployment approval.
- **Release together**. Integrator combines on current main, resolves any version collision, regenerates offline integrity and runs the [full release checks](PARALLEL-QA.md) on the combined app. Verify a rollback reference on the previously served revision and preserve the same origin and storage. Record the tested SHA, public URL, served version, worker and relevant changed files after publishing. Never reuse pre-merge evidence as combined acceptance.

## Open work by decision

| Source | Evidence and gaps | Next action |
|---|---|---|
| [Original screen review](SCREEN-AUDIT.md), [independent review](BLIND-REVIEW.md), [UI board](UI-BOARD.md) | 32 tracked outcomes, 12 Fixed, 11 Keep, 9 Verify. None of these labels alone proves a release. | Check UX04 vocabulary density, UX10 calendar return, UX16 corrections, UX17 late plan, UX25 attendance, UX28 long titles, UX30 and UX31 first-use labels, UX32 system theme. Keep physical phone judgments open. |
| [Duplicate actions](ACTION-AUDIT.md) | Seven groups. Part of group 6 implemented locally. Play a dialogue and inspect its vocabulary have different outcomes. | Use the [redesign brief](REDESIGN.md) for the remaining single-type book case and groups 1–5 and 7. Begin with Parler and Situations. |
| R280–286 | Baseline controls, city routes, awards, quiet search and compact library reached 1.96.0–1.96.1. Updated scenery and popup remain local. | Check actual phone behavior and the learner's own searches before closing these rows. |
| [Earlier practice audit](PRACTICE-AUDIT.md), R257–260, R278–279 | Shared routes already exist. Remaining requests include speech-free preference across activities and optional help after hard recall. | Check full-round return and saved session, then scope one shared setting and one recovery policy. Preserve independent credit. |
| [Learning and research](ENGINE-RESEARCH.md), R268–277 | Experiments, authored lessons and Stage 1A have different delivery states. | Verify each reusable capability in the app before counting it as delivered. Research branches stay separate. |

## Repeatable reconciliation

1. Check the live site and the current remote main independently. With up-to-date local remote refs run `python3 -B scripts/delivery_inventory.py`. This reads the selected revision and the advertised GitHub branch heads. Compare to the previous snapshot. Missing objects mean unknown. Inspect a new branch's diff and actual author handoff before assigning it.
2. On 2027-01-01 the public reference had 346 feature rows. Of those 18 were Requested, 22 Partial, 27 Preview, 7 In progress, 2 Phone check, 13 Documented, 256 Live and one version-labelled. Reconcile stale labels against release evidence. Of 62 branch tips, 45 were ancestors of main. The 17 others were 14 research branches, two documentation/handoff branches and a separate conversation prototype. Several names shared a commit.
3. For each change record the requirement ID, decision, owner, source commit, test evidence, public release and any device dependency. Distinguish approved, implemented, tested, deployed and confirmed on the target device. A successful check on another version cannot close an item. Retain superseded decisions with the reason.
4. Check privately each day. Advance clearly approved local work when no other owner is editing it. Report new evidence or blockers and recommend a choice when one is needed. Never convert this check into automatic publication. Suggest a weekly rhythm once remaining entries are stable.
