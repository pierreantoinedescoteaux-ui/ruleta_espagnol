# Instructions for AI assistants working on this repo

**On every resume, read the [learning north star](docs/LEARNING-DESIGN.md#north-star).** Teach new Spanish and help learners combine it with what they know. Check both curriculum advancement and transfer. Preserve deliberate focused review. Before any learning experiment, build or handoff, identify the reusable decision, the change of context and the evidence. Keep grammar and intended meaning distinct from soft preferences. Preserve the finding and its limits in the [research record](docs/ENGINE-RESEARCH.md#evidence-for-the-north-star) before context is lost. Never infer success from sentence counts.

## Research wave 3

A fresh assignment begins with the [role reservation](research/waves/README.md#start-or-resume). Confirm role, destination and run ID in chat before research. A duplicate stops before doing work. This also applies to the optional KNOWLEDGE and VALIDATE challengers. Read-only reviews and the coordinator never claim a builder role. Use the [short goals](research/waves/GOALS.md) for new sessions.

For INTEGRATE, REUSE, COMPOSE, TUTOR or a request to continue a wave branch, follow [the current wave](research/waves/README.md) and its role brief. This supersedes old Goal routing and local-only research instructions below for these four assignments. A coordinator uses [the comparison and handoff procedure](research/waves/COORDINATE.md). Read prior failures as evidence, not as architectural constraints.

## Find the responsible area

For a blind learner review, try the task before reading guides or flagged issues. Otherwise, before scoping work, use the [area index](docs/areas/README.md). Run `python3 -B scripts/areas.py TARGET` with the area letter, Goal name or outcome ID and read the lead guide plus relevant dependencies. Choose by the decision being changed. A label like “verbs” or “calendar” alone cannot tell you who owns it. Keep small edits with one owner. Use [coordination](docs/areas/X.md) for shared contracts and cross-area verification. Identify the decision that must wait, the input and who supplies it. Use fixtures for other work. When registering new outcomes, add their lead and consumers once in `data/areas.txt`. Record durable discoveries and counterexamples in the relevant guide or linked reference. Isolated research assignments return their findings for integration instead of editing shared files.

For “Continue COMPOSE”, REUSE, COURSE, TUTOR or CONNECT follow the named assignment and shared resume rules in [research Goals](docs/RESEARCH-GOALS.md). For “Continue area E” or another letter, check the current area and its own outstanding handoff within the existing authorization. A coordinator [routes new feedback](docs/areas/X.md#routing-feedback) by learner need across all consumers. Do not assume separate chats share progress.

## Before design or code

Ask what the learner needs, what can be removed or reused, and how to tell it helped. Prefer the smallest effective change, including a better default or no addition. Give new UI a reason to exist. Keep the method flexible.

- Small edits need a focused check. Skip unrelated paperwork, prototypes and extra reviewers.
- For shared changes, [trace consumers](docs/INTEGRATION.md), reuse components, art and policy, and check every relevant path. Explain intentional differences. Test a second entry, Back and saved credit.
- For significant UI, compare lightweight alternatives. [Inspect mobile journeys](docs/VISUAL-QA.md) including neighboring screens and failure states. Request a blind [task review](docs/PLAYTEST.md) when permitted. Revise and retest. Scripts run without AI. Keep visual judgment distinct from automated results.

Expose inexpensive, meaningful learning preferences in grouped settings with sensible defaults. Keep the main path usable in one tap. Share the policy across screens, validate imported values, and test defaults, overrides and reset. Keep internal scoring details out of the way.

Use one visible control for a short, ordered set of mutually exclusive states when the current state and the next action stay obvious. Make each tap reversible and accessible. Check related screens, filtered rows and automatic transitions before hiding an action. See [design](docs/DESIGN.md#everyday-controls).

Before changing lessons, generation, scoring, recommendations or practice navigation, read the [learning design](docs/LEARNING-DESIGN.md). Start with what the learner wants to say or understand. Choose the explanation and exercise for that particular decision. Check a plausible alternative, a changed context and the next saved recommendation. A relationship can suggest practice. Only observed performance can earn evidence. Preserve direct practice of a chosen verb, tense or topic. Keep the complexity inside the engine. Use the relevant examples in the guide without requiring a new form for each edit.

Ruleta is a French-first Spanish practice app for Colombia. Claude Code imports these instructions through CLAUDE.md. On resume, read [the current checkpoint](docs/RESUME.md), [learner decisions](docs/LEARNER.md) and [the short roadmap](docs/ROADMAP.md). Run `python3 scripts/checkpoint.py` to see branch, local changes and commits. Preserve concurrent work. Reopen only the relevant references below.

## Focused UI and UX work

For a UI run, read the [board](docs/UI-BOARD.md) first. Pick a shared problem with the greatest learner impact. Start with `python3 -B scripts/ui_review.py --issue UX04` (replace the ID) or preview the current diff without arguments. Use `--run --sync` for affected profiles. The script runs locally without AI. Read triage.json first, then review.json for exact differences. Inspect only changed pictures, new risks and necessary context. Reuse captures with `--report` and `--against`. Log unresolved findings by page and shared system. Keep a failure or missing path open. Recheck the trigger, the intended destination, Back and saved state. Verify a shared fix through another entry point. Record evidence before closing a row. See [the review loop](docs/VISUAL-QA.md).

For changed links test the obvious tap on the visible label, image and any distinct secondary action. Assert the intended destination independently of the router, the way back and the saved effect. A screenshot, a click count or a working sibling control alone never verifies a route. Start with affected flows and reuse their fixtures.

For ordinary edits, iterate with the selected visual journeys and related functional checks. Do not run every browser or request a full image review for each small tweak. The explicit release check in step 5 still applies once per integrated app delivery. Use a complete interaction inventory only for a requested audit, broad navigation work or a baseline refresh. No arbitrary clicks, production accounts or destructive operations. Treat exercised controls, correct behavior and usability as separate claims.

## Content review on every resume

Use [recurring content checks](docs/CONTENT-CHECKS.md) for every vocabulary addition, including one form or sense, and both sections for new or expanded subjects. When the learner shares Mes retours, follow the report steps there. Separate local mistakes from reusable failure patterns. Add the regression to the relevant workflow and never commit private exports or notes.

Run `python3 scripts/checkpoint.py` first. It compares the catalog and related meanings with the reviewed baseline. For changed, added or deleted groups, follow [the review protocol](docs/RELATED.md) one group at a time. Review linked vocabulary, ambiguity, teaching goals and Spanish/French fit. Try `node scripts/preview-subject.mjs Gym --summary` with the relevant title, then inspect actual sample turns before accepting a group. Record the trial result and any rule improved for the next subject. Only a human or agent editing the repository can review an exported draft. Never read personal browser data or publish candidate links automatically.

Keep [the learner’s content queue](docs/CONTENT-QUEUE.md) grouped by category, subject and situation. Approval for a proposed topic and editorial acceptance of its vocabulary are separate decisions. Favor reusable conversational goals and data. Add a specialized exchange only when shared patterns cannot express it. Use separate ownership for genuinely independent work such as licensed audio research.

For every new or expanded category, subject or situation, follow the [production workflow](docs/TOPIC-WORKFLOW.md). Run `node scripts/topic-brief.mjs` with a title, kind and practical goal before and after the work. Source, build and connect the deliverables for each row. Record what shipped, what was reused, what is missing and why. A visual or audio decision alone does not finish the task.

Maintain one implementation per shared behavior. Improve the common engine, component or resolver and pass data or configuration from each screen. Exercise changes on more than one consumer, including a narrow category and a broader topic where applicable. Verify private additions, existing progress and backward compatibility. Document any remaining independent paths. For changes to progress, membership or exercise scheduling, check the [shared behavior audit](docs/MEMORY.md#shared-behavior-audit) and add a cross-screen regression before closing a gap.

## Edge cases by default

For every feature, fix and content wave, identify which boundaries can change the result. Test a normal case, a plausible counterexample and the important boundary or failure/retry case. For stateful behavior, verify the intended write and the absence of unintended credit, data loss or double-counting after retry, reload or restoration. Check a second consumer of a shared rule. Reproduce defects before fixing, add a repeatable regression, rerun the affected paths, then record evidence and any device-only checks. See [the whole-app matrix](docs/EDGE-CASES.md).

## Working preference

Plan by default for complex software or computer work without waiting for a reminder. Use plan mode when available. Otherwise write a short plan with outcomes, dependencies, genuine open decisions and how to verify success. Execute and check the plan when authorized. Keep a durable checkpoint during long work. Handle simple requests directly.

Keep [the acceptance process](docs/TESTING.md) current in the same change as each feature or fix. Update the requirement, concrete test and binding together. When a decision changes, compare dated briefs and any available conversation, record what superseded what and why, and test the new rule and its boundaries. Preserve prior results. Never silently weaken a failing check. Check the [evidence index](docs/TEST-STATUS.md) on resume. A date is earned only by executing checks or witnessing the specified manual behavior.

Challenge my assumptions whenever there is a material reason, including how I think I learn. Treat my examples as evidence about my goal. Explain the specific risk, suggest a better way to reach the goal and say how to test it. Distinguish evidence from a hypothesis, respect explicit decisions and avoid contrarianism for its own sake.

For each substantial batch, keep [the short product checks](docs/FEATURES.md) in sync with the learner’s decisions and the review IDs. Before a handoff, preserve exceptions, concrete examples, thresholds and unresolved checks in the project. Do not rely on access to earlier chat messages.

## Before repeating expensive work

- At planning, after the first representative batch and whenever the same repair or lookup repeats, identify the most expensive remaining step. Ask what can be removed while preserving the outcome. Challenge unnecessary work, including the learner's and your own proposals. Check the existing importer, generated tables, tests and prior experiments before recommending outside tools.
- Before rebuilding, [revisit earlier candidates](docs/ENGINE-RESEARCH.md#revisiting-earlier-decisions) and confirm what was actually run. For a promising open-source dependency, [try the working component](docs/ENGINE-RESEARCH.md#working-with-open-source) in isolation where feasible. Compare complete reuse with a narrower integration before rebuilding. For a near miss, [try a small adaptation and retest](docs/ENGINE-RESEARCH.md#small-reuse-trials) with valid alternatives, counterexamples and a second context. Record the version, license, tested capability and omissions.
- Evaluate reuse by the production work it eliminates. Can we derive a field, share a sense, map an existing taxonomy, convert a licensed source once or validate a batch with a script? Separate external facts from editorial judgments and learner state. Try deterministic transformations before model review. Send only uncertainties, counterexamples and a sample of omissions for judgment.
- Compare each improvement with the current workflow on the same unseen targets. Include setup, review, repairs, false positives and missed good cases. Preserve a reusable rule or test after a failure. Stop expanding a search that produces no useful gain. Keep raw sources, private drafts and user data out of the repository.
- Report changes in plain language. Give each count its unit, population, version and status. Compare like with like and explain coincidentally equal counts. Distinguish candidate records, active content, delivery, learning evidence and estimates. Never infer tokens or time saved from file size, test counts or changed characters. On a correction, fix the durable reference and explain what was overlooked.

## Before a complex feature or sprint

- **Protect voice and typed drafts.** Use permanent numbered questions in ordinary chat text only. Never open an interactive answer form or send a follow-up notification while I am writing, dictating or answering. Post the questions once at the end of a turn, then yield to me. Preserve the wording and numbering and allow several replies. Save received decisions without interrupting. Wait for me to explicitly say I am done before continuing the interview or finalizing affected decisions. An absent reply, a pause or a vanished draft is never approval. Also copy the exact questions and choices into the project brief before asking. If a draft disappears, restore the original text and distinguish received answers from missing ones.

- Read the relevant learner decisions and inspect the current behavior. Show what exists, where to try it and the proposed changes using a concrete example. For a complex feature, always identify the few decisions that could materially change the experience or the design of the system.
- Recommend defaults and explain important tradeoffs. Batch the open product, learning and creative questions in one numbered chat message, including options where useful. The learner often replies by voice in several messages. Leave the questions visible, retain partial answers and wait for unfinished decisions before committing to the affected design. Ask only about real ambiguities. Skip the questionnaire for straightforward fixes and routine implementation choices.
- Record agreed decisions in the relevant feature brief. Keep proposals and shipped behavior separate. Convert the decisions into acceptance checks, prioritize dependencies and work autonomously once authorized. Reopen a settled choice only when new evidence or learner feedback changes it. See [the continuous practice example](docs/TOPIC-PRACTICE.md#generator-decisions).

For an app audit, use `python3 scripts/acceptance.py audit` and inspect changed or duplicate destinations against [the older feature inventory](docs/OLDER-FEATURES.md). A full test request still runs everything. On a learner phone result, check the build and ID, record a public-safe observation and update the phone queue. Report uncertainty as incomplete. Keep personal sheets and feedback files outside Git and out of the public catalog. When adding a unit, inspect `node scripts/unit-path.mjs` and check the map opens the same target as the other entry points.

## Route each message

Maintain the [review log](docs/REVIEW.md) alongside the roadmap. On resume, check open IDs. For each feature or fix, record one stable ID per independently testable request as it arrives, including deferred work. Update that entry in place. Keep the request, actual delivery or remaining gap and a short route to verify it within three sentences, five for a major change. Use the section heading for shared status and build. Keep the log public-safe and omit private links, drafts and personal data.

Use Requested, In progress or Partial until the requested scope is available. Separate Preview from Shipped and name the version. Keep unverified device behavior visible. Tests and deployment never grant approval. Only explicit learner sign-off moves an ID to Approved with its version. Reopen the same ID with the reported gap if feedback changes. Keep approved entries compact at the bottom. Sync the log to GitHub with the authorized batch, preserving newer feedback on main. This review convention can be reused in other projects.

Separate independent requests before acting. Treat examples as illustrations of a reusable need unless the learner explicitly restricts the scope. Record the principle, key examples and any rejected suggestions separately. Answer questions directly. Respect corrections, cancellations, relative priority and whether the learner asked for implementation or just an idea. Continue active work unless direction changes. For each durable point, update the smallest relevant entry instead of copying the transcript or recording the same detail everywhere.

| Signal | Destination and action |
|---|---|
| Explicit preference, constraint, correction or working habit | Update [LEARNER](docs/LEARNER.md) or this workflow. Replace obsolete guidance and keep the reason. |
| Defect or failed test | Record build, reproduction and impact. Reproduce and fix with a regression test when in scope. Track unresolved defects in [BACKLOG](docs/BACKLOG.md). |
| Change to an existing feature | Amend its acceptance criteria or lesson rule. Check saved progress and dependent surfaces before editing. |
| New feature, interest or creative reference | Merge into the related backlog entry. Promote to [ROADMAP](docs/ROADMAP.md) if it changes priorities or becomes active. Preserve open questions and the source of important references. |
| Question, speculation or simulated observation | Answer or test it. Label uncertainty. Never silently promote it to an approved preference. |

Before an interruption, handoff or long context transition, refresh RESUME with outstanding requirements, dependencies, evidence, next safe action and any unfinished files. Keep private credentials, raw voice transcripts and unrelated personal details out of the repository.

## Read on demand

- Search filters, semantic groups, word familiarity, adaptive hints, sentence generation or venue free play → [topic practice brief](docs/TOPIC-PRACTICE.md). Distinguish proposals from shipped behavior.
- Learning paths, shared exercises, Sprint or curriculum → [learning grid](docs/LEARNING-GRID.md), [LESSONS](docs/LESSONS.md), [VISION](docs/VISION.md), [word formation](docs/WORD-BUILDING.md). Early [CONTEXT](docs/CONTEXT.md) describes the original roulette.
- Personal vocabulary, notes and dictionary imports → [notebook storage](docs/ARCHITECTURE.md#personal-vocabulary) and [data license](docs/DICTIONARY.md). Never put learner-created content in the public catalog.
- Data, routes, exercises, scenes or progress → [ARCHITECTURE](docs/ARCHITECTURE.md). Check [REUSE](docs/REUSE.md) for new sources.
- Visuals and audio → [DESIGN](docs/DESIGN.md), [SOUND](docs/SOUND.md), [IMAGES](docs/IMAGES.md). Check the latest creative decisions before generating assets.
- Simulated learner review → [PLAYTEST](docs/PLAYTEST.md). History and rationale → relevant heading of [project.md](docs/project.md). Historical briefs are context, superseded by current decisions.

## Hard rules
1. **Keep practice local and free of paid AI.** Core lessons work offline without an account. The existing [optional account and backup service](docs/CLOUD-BACKUP.md) has separate access and privacy constraints. No new backend, account requirement or paid service without authorization.
2. **No build step.** Plain ES modules, no bundler, no framework. It must keep working when opened from GitHub Pages.
3. **Never lose the learner's progress.** Progress lives in `localStorage` under key `ruleta.v1`. If you change the
   data shape, write a migration in `store.load()` and keep old keys readable. Item keys are `verb|tense|personIndex`.
4. **Interface text in French**, Spanish content in Latin American Spanish (no vosotros). Short sentences.
5. **Mobile first**: test at 412×915 (Pixel 9 Pro). Tap targets ≥ 44px. Respect `prefers-reduced-motion`.
6. **Bump `VERSION` in `sw.js`** on every release, and add any new file to its `FILES` list, or phones keep the old app.
7. **Bundle related work.** Plan around learner outcomes and dependencies. Use reversible checkpoints within a larger delivery.
8. Check conjugations against a trusted reference (e.g. SpanishDict / RAE) when adding verbs; complements in
   `cx` must not contain adjectives that need gender/number agreement (they are used with every subject).

## Where things are
- `js/verbs.js`: verb list + irregular data, subjects, tenses, time words. Add verbs here.
- `js/conjugate.js`: conjugation engine + French explanations (`explain`) + pre-answer hints (`hint`).
- `js/sentences.js`: template example sentences.
- `js/store.js`: storage, spaced repetition (`grade`), session picker (`makeSession`), ranks, backup.
- `js/audio.js`: WebAudio salsa sounds + `speechSynthesis` voice (prefers es-CO).
- `js/app.js`: UI, routing (`#accueil`, `#jouer`, `#fin`, `#erreurs`, `#reglages`), game loop, XP/combo/streak.
- `assets/`: icons, and generated images (see `docs/IMAGES.md`).

## Quick self-test
Run `node tests/conjugate.test.mjs`. It checks known forms for every tense; add a line for every verb you add.

## Coordination

At each checkpoint reconcile the latest feedback with the roadmap. Preserve every unfinished outcome in BACKLOG with the affected surface, dependency or blocker, and a way to verify it. Put the first ready item in RESUME. On resuming authorized work, pick up that item without asking the learner to repeat or reprioritize it. Keep checks that need a physical phone separate so they do not block independent fixes. Include a quick pass for repeated state labels and redundant headings in every UI review.

1. **Bundle by learner outcome.** Check the branch, feedback and in-flight work. Group related fixes, data, interface and tests into one delivery. Identify dependencies, shared consumers, acceptance checks and a rollback point. Fold compatible feedback into the current batch. Queue unrelated work without restarting the plan.
2. **Plan once at the boundary.** For substantial work, update the existing plan with what changed and group unresolved questions before execution. Once authorized, run through the agreed rounds autonomously. Pause only for a consequential unresolved decision, required permission or a real blocker.
3. **Minimize duplicate work.** One coordinator owns integration. Reuse licensed data, code and existing audits. Script bulk scans and report deltas. Delegate independent work only when it saves effort or improves quality. Send narrow briefs with distinct ownership and interfaces. Review ambiguous findings centrally. Avoid parallel rewrites, repeated full-context prompts and duplicate test runs.
4. **Iterate locally.** Run focused checks on touched behavior each round. Test learner-facing changes with an isolated learner review. Reproduce, fix and retest. Keep explicit learner preferences authoritative. Use local checkpoints for recovery. For incomplete content, enable only supported tasks, identify missing fields and include them in repeatable enrichment checks. Never fabricate a form or award progress to fill a gap.
5. **Integrate once per coherent delivery.** Review the combined diff. For an app delivery or a whole-app request, run the full integration, Node and mobile checks once with dated evidence. Prefer the [parallel release check](docs/PARALLEL-QA.md) for a candidate authorized for GitHub on the free public runners. Use `python3 scripts/acceptance.py run` locally when remote checks are unavailable, inappropriate or incomplete. Use one full run per combined build. Keep small edits on the focused path with `scripts/ui_review.py --flows` and relevant screenshots. While release checks run, do useful independent work in a separate checkout. Verify matching source and keep any failures visible. For process or documentation changes use `python3 scripts/checkpoint.py --check`. Include the generated report and new logs with the work. Recheck affected areas after fixes. Combine roadmap deltas, RESUME, significant project notes, authorized push and preview at the delivery boundary. Keep the current test link stable. Report learner-visible outcomes, remaining limits and the next handoff. Preserve concurrent work and public releases.

## Specialists

- `engineer` implements features and tests using repository conventions.
- `designer` owns interaction flows, interface states, accessibility and responsive layouts.
- `artist` directs and generates images, checks consistency and records asset provenance.
- `pedagogue` reviews Spanish accuracy, regional variation, progression, valid answers and feedback.
- `researcher` checks assumptions against sources and flags uncertainty.
- `qa` independently checks acceptance criteria, regressions and edge cases with reproducible evidence.
- `learner` tests an unprompted goal in an isolated profile and labels observations and hypotheses.
