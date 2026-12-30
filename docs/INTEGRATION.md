# Integration review for every feature

Use this as a menu of risks, not a form. Only read the relevant parts. Start with the learner’s task, before a new screen, component, image or rule is created. Revisit the decision after the first draft and before release. A small edit can use an internal check with no write-up. For larger work keep the following record in the feature brief. A single working example is insufficient for a shared behavior.

## 0. Is this worth adding?

Before choosing a component, describe the real decision or recurring problem in one sentence. Separate evidence (a confusing tap, an example, an inaccessible route) from assumptions. Ask **what would the learner lose if we left this out?** If there is no concrete outcome, leave it out. If the issue is the default, improve the default first. Compare removal, a label or link, extending what exists, a contextual action, an advanced preference and finally a new destination. Pause expansion if the feature still requires a developer to explain its value.

Require a reason for persistent prominence, not just for existence. Consider frequency, consequence, reversibility, accessibility and risk. Rare but essential recovery and consent actions must stay findable. Never delete saved history or silently remove an explicit learner choice. For each addition name the clutter it replaces, the new maintenance burden and an observable test of benefit. Reject duplicated controls, hidden prerequisites and no-op choices. Keep a clearly scoped private experiment outside the main flow until its value is credible.

## Integration beyond shared code

Use the rows affected by the change. Record the consequential tradeoffs and untested paths. Do not make small changes wait for irrelevant ceremonies.

| Dimension | Check and example |
|---|---|
| Discovery and expectation | Could a first-time visitor find this by goal, search or a relevant contextual link? Do the title, icon and first tap predict the destination? Try entering without home, via a shared link or a restored bookmark. |
| End-to-end continuity | Open, pause, switch tasks, go Back, reload and finish. Restore scope, date, scroll, focus, any typed draft and the expected next action. Avoid reopening a setup wizard after a lesson. |
| Identity and truth | Trace stable IDs and shared labels, assets and progress. Keep a word sense distinct from its example, a tense from the infinitive and a plan task from a unit. Refresh every indicator after a state change. Explain why differing denominators are valid. |
| Policy and settings | Define which defaults, presets, global preferences, local overrides and accessibility settings win. Test an override, contradiction, reset, import and a second consumer. Hide irrelevant dependent controls or explain why unavailable. |
| Timing and transfer | Check voice, typing, help, auto-advance and pause together. Avoid double submission, autoplay during a modal, assisted credit and identical short-term repeats. Check the effect on tomorrow’s review, difficulty, goal, streak and medal. |
| Failure and recovery | Try offline start and mid-action disconnect, denied permissions, no results, exhausted subjects, interrupted saves, duplicate retries, account switches and stale device state. Distinguish stored, backed up and downloaded. No silent overwrites. |
| Compatibility and performance | Exercise an existing profile and a new one. Check old settings, service-worker update, offline cache, slower device, long list, large content set and battery/network costs where relevant. Compare perceived delay and inspect layout shifts. |
| Presentation and accessibility | Consistent French labels, meaningful Spanish text, icons, hit areas, contrast, reading order, focus, reduced motion, keyboard and safe areas. Never rely on colour, hover or long press alone. Check copy with no knowledge of the implementation. |
| Consent and data boundaries | Keep microphone, accounts and cloud optional. Explain effects before consent. Review logs, backup, export, deletion and account isolation. Never use real learner data for UI checks. |
| Retirement and ownership | Identify what becomes obsolete. Update old links, shortcuts, onboarding, help, search terms and regression checks. Decide how to migrate or preserve old values and bookmarks. Define how to undo the change safely. |

## Settings as a worked necessity review

The 1.92.1 HTML declares 46 distinct `data-k` keys. These are bindings, not a count of visible controls. The [intent list](../tests/setting-intents.json) groups them into ten learner tasks. The checkpoint reports new, missing or repeated bindings. An addition needs a reason, an owner and an explanation of defaults and conflicts. Check dynamic controls, file actions and account links separately. This classification proposes placement. It does not change the app.

- **Keep easy to reach.** Session length, broad pace, keyboard or speech, automatic advance, sound and access to backup and offline status. Preserve a rapid way to turn audio off.
- **Move into the relevant activity.** Verb pool and regular contrasts belong beside verb practice. Sprint guitar and Roulette rhythm belong with those games. Offer the shared setting by link where a global preference is meaningful.
- **Summarize and expand.** A pace preset can summarize review mix, retry gaps, long-term spacing and challenge thresholds. Reveal the exact values under advanced controls. A checkmark’s immediate recall count and its later interval need distinct labels. Keep user overrides and a clear reset scope.
- **Merge by purpose.** Account, dated backup and export belong together. Installation, version, download and retry belong together. Speech and music share one clear destination with separate permissions. Keep selecting voice input separate from automatically turning on the microphone.
- **Retire from the main surface.** Repeated help, permanent diagnostic copy, duplicate shortcuts, developer controls and unavailable actions without an explanation. Retain legal credits, privacy information and manual recovery in a findable location. Preserve the first-use guide as an interactive replay in Help.

## Questions before building

1. Where would the learner expect this? Try the existing entry, its neighbors and the route back. Can the capability fit an existing screen, sheet, list row or workflow? Name what will be reused, moved or merged. Justify a separate destination.
2. Which existing assets and interactions already communicate this? Check the unit illustration, card, status, actions, progress, focus and spacing. Prefer a shared component with data and optional slots. A copied block of HTML or a second set of lookalike styles can diverge.
3. Which component or function should own the policy? Look for existing scoring, validation, selection, navigation and persistence. Reuse the stable identity and state contract. Keep prompts, translations, mastery and earned credit in their appropriate domains.
4. Find **all relevant surfaces**, including those using another implementation. Include first use, direct links, saved sessions, settings, results, reviews and offline where applicable. On a new exercise check discovery, practice builders, guided lessons, search, review, continuation and result links. Mark every candidate shared, adapted, intentionally different or pending. For exceptions explain the learner benefit or technical constraint and test both sides. “Only requested here” is insufficient for a general rule.
5. What does a tap open? Carry the correct entity ID and scope. Preserve filters, list position, selected day and learner intent on Back. A completion must update the source and downstream surfaces once. Test interrupted, completed, empty and unavailable states without inventing credit.

## Find existing code cheaply

Run from the repo root before implementation and again before finishing.

```sh
python3 -B scripts/integration_map.py
python3 -B scripts/integration_map.py calendar units
python3 -B scripts/integration_map.py filters exercises corrections
python3 -B scripts/integration_map.py preferences navigation progress recovery audio entry
python3 -B scripts/integration_map.py --since HEAD
python3 -B scripts/integration_map.py --check
```

The script reads local JS modules and the HTML entry, lists direct imports and possible parallel paths, and proposes existing acceptance checks. The optional diff matches changed files to those groups. A checkpoint reports drift against [the original inventory](../tests/integration-reference.txt). Review both additions and removals. Update the snapshot with `python3 -B scripts/integration_map.py > tests/integration-reference.txt` after reviewing changes. Missing named owners or unbound checks require updating the map. The list is discovery evidence. It cannot infer semantic fit. Follow re-exports and indirect callers, inspect CSS, markup, icons and dynamically generated routes. Search separately for similar user-facing labels or independent implementations. Add recurring families and tests as the app grows.

## Short record to keep with a change

| Learner goal and existing entry | Owner, state and shared artwork | Surface and disposition | Test and observation |
|---|---|---|---|
| What should feel familiar? | Which component, data or asset already does it? | One row per relevant consumer or group sharing a path. Explain exceptions. | Entry → action → exit, side effects and secondary consumer. |

Verify every applicable integration. Run a normal case, an error or interruption and an important boundary. For shared policies use a parameterized regression across all adapters where possible, plus a rendered check on two unlike routes. Include the original failure and a counterexample that should remain different. Confirm persisted state after reload. Treat omissions as partial delivery and keep the missing destination in the backlog. Run the [visual review](VISUAL-QA.md) on the surrounding journeys. Neither shared imports nor similar pixels prove the integration.

## Worked audit on Ruleta 1.92.1

| Family | Existing building blocks | Gap or exception to check |
|---|---|---|
| Plan and calendar | The goal bar opens Mon objectif. Calendrier opens a full month. The daily list and selected date share the lesson row in `plan-calendar.js`. It uses `dayInfo`, shows a check for completion and launches eligible tasks. | The shared link into a map unit is missing. A plan slot references a competency or its transfer case. A map tile uses a different ID. A pending review is different from an interrupted lesson. |
| Artwork and links | `map.js` creates unit buttons. `topic-art.js` supplies the topic model. `unit-path.js` supplies the tier. | Before implementing, define an explicit task-to-unit mapping for valid matches. Extract a reusable compact unit row. Show an objective-only row when no single unit fits. Never infer mastery or a destination from matching words in titles. |
| Filters | `filter-menu.js` and `verb-filters.js` serve word, dictionary, verb, map and practice selectors. | Audit independent selectors too. Compare include, exclude, clear, restored selections and empty lists. A mutually exclusive tense picker may require a single choice. |
| Exercises | `word-lesson.js`, `flow-controls.js`, `quiz.js`, `recall.js` and the repair modules have multiple callers. | For a new drill check relevant manual, guided, review and results paths. A sentence-only drill needs a meaningful sentence. Hide inapplicable options and explain an intentional omission in the brief. |
| Corrections | `correction.js`, `accepted-answers.js` and `answer-parts.js` coordinate comparison, alternatives and attribution. | Use the same contrast in recall, dialogue and full sentences. Isolate los/las from cuatro/cuarto. Keep conjugation errors separate from missing verb meaning, and assisted answers separate from independent recall. Check the tip and final score alongside the highlight. |

For the future calendar change test the same objective via home and a tapped day. Check pending, interrupted, done, delayed, archived and finished early. Use a text or icon cue as well as colour for in progress. Reopen the correct unit where a link exists, then return to the selected day. Completing tomorrow early must preserve the scheduled badge and the actual practice date. A delayed task can allow preview without prematurely unlocking graded credit. See R227–229. This is a proposed integration, not shipped calendar behavior.
