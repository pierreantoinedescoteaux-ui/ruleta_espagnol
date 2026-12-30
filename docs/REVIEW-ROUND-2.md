# Second mobile review · 1.92.1 → 1.93.0

The goal is to finish a useful exercise, understand what changed and immediately pick the right next step. The starting app and rollback point are 2877573. The 27 affected Pixel-sized baseline captures repeated without a single change or failed step. A new independent AI reviewer saw all 52 wide views and 32 narrow views without hints. The highest priorities were an irrelevant explanation, an invisible retry, new-word discovery, exhausted colours, overdue work and French date order.

## Decisions and tests

1. Correct the choice made. Keep a genuine spelling slip editable. Treat reviewed subject pronoun contrasts as changes in meaning. Reuse the existing repair explanations in the original feedback. Show a clear retry in the result and check the next example and persisted target.
2. Keep adaptive review and the option to stop. Explain the extra recall at the point where the quiz turns into production. Offer a direct fresh batch without displacing the mixed path. Let a learner choose the next eligible topic deliberately when their selected topic ends. Respect exclusions.
3. Keep the current plan and badge. Name late work where a learner looks for it. Distinguish assigned work from optional practice and spell out the month. Check early, behind, completed and ordinary profiles.

Prefer a change to labels or hierarchy over another destination. Compare matching shots, reopen saved profiles and run an independent task check before shipment. No changes to accounts, persisted data formats, reward amounts or learning thresholds. A real phone and long-term learning remain separate checks.

## What the second reviewer caught

An independent French-speaking AI reviewer got a numbered sheet with 32 narrow views and a ten-minute task. No product notes, hints, source code or warning labels. The reviewer found the two-tap discovery route, understood the distinction between *los* and *las*, and correctly chose *las* in a new cloze. On the unscripted task of catching up first, they could not predict what the generic start button would open. They also called out three introductions after choosing five words, a mysterious 0/15, a study action below the fold and the split in *pronom / s* on the bonus card.

Changes made after this check

- Name the single task in the agenda action and label actionable late rows. Keep the existing eligibility rules. The gallery now actually opens the late lesson and checks its identity.
- Explain the size of the initial group relative to the fresh pool, label the question count during preview and keep the study footer available without automatic advance. The total is a question budget, not a promise that every fresh word fits into one round.
- Shorten the optional action. A new DOM probe measures line breaks within a word even when the button itself has no horizontal overflow. A control case allows ordinary multi-line labels.
- When one expression spans the missing word in the sole sentence repair, show why there are two ways to practise. Compare whole tokens at the actual position. Keep both routes and their separate evidence.

## Design decisions

Home keeps one primary start. The schedule opens first from Home, with editing one step away. Settings goes straight to editing. A French month sits beside the native date field because browsers can display different numeric orders. Mots puts discovery next to continuation only when both exist. When a restricted selection is exhausted, the named next action opts into one different theme and Back retains the original filter. A selection excluding every theme opens the picker.

The scripted gallery checks states, navigation and stored values. The independent reviews evaluated screenshots only. Neither establishes retention, learning speed or real Pixel performance.

## Verification

The [whole-app run](test-runs/2026-12-30T222227Z-full.md) passed 185 Node suites and 121 browser journeys on app fingerprint `e96068e55b56a7c44797`. The recheck of three routes exposed an issue with our instrumentation. Discovery and a visit to the following topic each added two artificial taps to unrelated destinations. Each route now starts from Home before its own measurement. The [gallery rerun](test-runs/2026-12-30T222814Z-focused.md) and the [final affected checks](test-runs/2026-12-30T223524Z-focused.md) rendered identical images across all 114 views. The filtered list remains three taps from Home. The overdue view takes one tap instead of two for the single late item.

The 104 paired screens had 60 screens flagged in the original run and 44 in the new run. Of ten added screens, two raised prompts, both in the explicit plan editor. These are counts of screens with at least one warning. Some probes changed, so this is a triage list rather than a usability score. Remaining priorities include first use, account recovery offline, the tall library header and inconsistent unit counts. Keep the guidance in [the backlog](BACKLOG.md).

The local upgrade check installed 1.92.1 from commit 2877573, saved synthetic evidence, switched to 1.93.0 on the same origin, then reopened offline. The twenty Bronze keys in the test unit, seeded recall evidence and disabled autoplay matched. Offline search opened À la pharmacie. No physical device, real account, or production learner data was used.
