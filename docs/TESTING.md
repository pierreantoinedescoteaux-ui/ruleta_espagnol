# How to check Ruleta

Open **[Test status](TEST-STATUS.md)**. Find an ID or feature name. Its ID opens the expected behavior and its date opens the evidence. [Requirements](FEATURES.md) explain the product decisions. [The review log](REVIEW.md) gives phone routes and known limitations.

A result answers “did these examples work on this build?” A partially delivered feature can pass its examples. A pending Android check stays open even if the browser passed. Future requests have no test date. Only the learner can approve a feature.

## Run the checks

Use the repository root. The baseline used Python 3.12, Node 24, Playwright for Python and Chromium. The mobile runner uses an isolated 412 × 915 touch profile and a local server.

| Task | Command |
|---|---|
| Test the entire app and save the results | `python3 scripts/acceptance.py run` |
| Read one outcome, example, checks and previous result | `python3 scripts/acceptance.py brief R61` |
| Test selected outcomes and save just their results | `python3 scripts/acceptance.py run R61 R62` |
| Detect gaps without running the app | `python3 scripts/acceptance.py check` |
| Display gaps without changing any test dates | `python3 scripts/acceptance.py refresh` |

The full command checks content, data, offline files, role consistency and the tracking rules. It then runs every Node suite and mobile Chromium flow once. A failed preflight or interrupted run cannot renew a passing date. A completed run keeps failures and incomplete results in [the history](test-runs/) before reporting problems. Run one writer at a time. Commit the report and new logs with the change.

**On a failure**, check the example against the latest decision and reproduce it. Fix the product or a demonstrably obsolete test. Add a short explanation and link both attempts in [delivery notes](DELIVERY.md). Rerun every affected ID. A failing shared test flags every dependent outcome. A successful subset renews only the requested outcomes. Older evidence stays in the history.

## Keep requirements current

1. Give each independent request a stable R number in [REVIEW](REVIEW.md). Write where to start, what to do and what should happen. Add details to [FEATURES](FEATURES.md) when a request needs several independent examples. Keep the existing ID when correcting an outcome.
2. Check the latest explicit learner decision against [current preferences](LEARNER.md), the relevant brief and any available conversation. Record a changed rule, the earlier expectation, the reason and both IDs in [decision changes](FEATURES.md#changes-to-earlier-decisions). Preserve useful examples without transcripts. If a material conflict remains unresolved, flag it and ask in ordinary chat.
3. Change the actual tests with the decision. Cover the desired example, a nearby case that must behave differently and other screens sharing the same logic. Add the links to [acceptance.txt](../data/acceptance.txt). A bare name selects `tests/NAME.test.mjs`, `@name` selects a mobile flow and an ID includes its detailed checks. Use `!later` for requested future work, `!device` for hardware and `!review` for manual process checks.
4. Run the affected checks. Run the whole app for an app change before delivery. The normal checkpoint warns about outdated coverage. `python3 scripts/checkpoint.py --check` refuses missing links, unassigned tests, stale automated results or a failed check. It cannot judge whether a test really asserts the right thing. Read the assertions before closing the request.

A change to shipped files conservatively marks all prior app results for retesting. Changes to an expected outcome, decision, binding or test invalidate its linked evidence. Refreshing the report preserves the old date. Changes to unrelated prose do not award or remove credit. When publishing a new build, update the installed version and the phone checks that mention it.

## Independent checks

For a short assignment give a reviewer one ID, the output of `brief`, a clean profile or named fixture and the current build. Ask for the action, expected result, actual result, one boundary case and remaining uncertainty. The coordinator reviews ambiguous results and records evidence. The same brief can be reused by a person or a lightweight agent.

For example, R61 asks a reviewer to try *hablo* for *habló* with automatic continuation enabled. Check for an accepted yellow correction and continuation. Then change the verb ending and check that a genuinely different answer still gets corrected. A browser transcript simulation cannot establish microphone quality.

Only after witnessing the specified result on the named build, record it with `python3 scripts/acceptance.py observe ID device pass "Short observation"`. Use `fail` or `incomplete` for a failed or partial attempt. Reserve `review` for process checks. Keep notes public-safe. Never upload a learner’s save, feedback export, recordings or raw test traces. The runner works on demand and has no access to an installed phone.
