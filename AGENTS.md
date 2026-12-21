# Instructions for AI assistants working on this repo

Ruleta is a French-first Spanish practice app for Colombia. Claude Code imports these instructions through CLAUDE.md. On resume, read [the current checkpoint](docs/RESUME.md), [learner decisions](docs/LEARNER.md) and [the short roadmap](docs/ROADMAP.md). Run `python3 scripts/checkpoint.py` to see branch, local changes and commits. Preserve concurrent work. Reopen only the relevant references below.

## Content review on every resume

Run `python3 scripts/checkpoint.py` first. It compares the catalog and related meanings with the reviewed baseline. For changed, added or deleted groups, follow [the review protocol](docs/RELATED.md) one group at a time. Review linked vocabulary, ambiguity, teaching goals and Spanish/French fit. Try `node scripts/preview-subject.mjs Gym --summary` with the relevant title, then inspect actual sample turns before accepting a group. Record the trial result and any rule improved for the next subject. Only a human or agent editing the repository can review an exported draft. Never read personal browser data or publish candidate links automatically.

Keep [the learner’s content queue](docs/CONTENT-QUEUE.md) grouped by category, subject and situation. Approval for a proposed topic and editorial acceptance of its vocabulary are separate decisions. Favor reusable conversational goals and data. Add a specialized exchange only when shared patterns cannot express it. Use separate ownership for genuinely independent work such as licensed audio research.

For every new or expanded category, subject or situation, follow the [production workflow](docs/TOPIC-WORKFLOW.md). Run `node scripts/topic-brief.mjs` with a title, kind and practical goal before and after the work. Source, build and connect the deliverables for each row. Record what shipped, what was reused, what is missing and why. A visual or audio decision alone does not finish the task.

Maintain one implementation per shared behavior. Improve the common engine, component or resolver and pass data or configuration from each screen. Exercise changes on more than one consumer, including a narrow category and a broader topic where applicable. Verify private additions, existing progress and backward compatibility. Document any remaining independent paths. For changes to progress, membership or exercise scheduling, check the [shared behavior audit](docs/MEMORY.md#shared-behavior-audit) and add a cross-screen regression before closing a gap.

## Before a complex feature or sprint

- Read the relevant learner decisions and inspect the current behavior. Show what exists, where to try it and the proposed changes using a concrete example. For a complex feature, always identify the few decisions that could materially change the experience or the design of the system.
- Recommend defaults and explain important tradeoffs. Batch the open product, learning and creative questions in one numbered chat message, including options where useful. The learner often replies by voice in several messages. Leave the questions visible, retain partial answers and wait for unfinished decisions before committing to the affected design. Ask only about real ambiguities. Skip the questionnaire for straightforward fixes and routine implementation choices.
- Record agreed decisions in the relevant feature brief. Keep proposals and shipped behavior separate. Convert the decisions into acceptance checks, prioritize dependencies and work autonomously once authorized. Reopen a settled choice only when new evidence or learner feedback changes it. See [the continuous practice example](docs/TOPIC-PRACTICE.md#generator-decisions).

## Route each message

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
1. **No paid AI, no backend, no accounts.** Everything is computed by rules + data tables in the browser.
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

1. Check the branch, outstanding edits, current test version and user feedback. Define a coherent batch with measurable outcomes. For each outcome identify prerequisites, consumers, acceptance checks and the rollback point. Keep independent tasks moving if another is blocked.
2. Prioritize the learner's explicit choices and data safety. Reuse suitable libraries, assets, scripts and reviewed content. Check terms and offline compatibility. Delegate independent tasks where useful with distinct file ownership and an agreed interface. Prefer focused context and script summaries over repeated long prompts.
3. Start with shared data or interfaces, then implement dependent experiences and search. Keep identifiers stable across ordering changes. Review the merged diff, resolve disagreements and run targeted checks during implementation.
4. Run `python3 scripts/checkpoint.py --check` at an integration boundary. Use `--mobile` for a full pass with Chromium. Pair relevant learner-facing changes with a simulated learner review. Reproduce issues independently, fix, retest, then continue to the next ready item within scope. Keep user preferences authoritative.
5. Save a coherent, verified branch checkpoint at a useful stopping point. Push authorized work and documentation together. Keep live versions stable unless release is intended. Batch expensive checks and uploads. Update changed roadmap rows only, overwrite RESUME with current state, and append a short project history entry for consequential decisions. Report verification limits and remaining blockers.

## Specialists

- `engineer` implements features and tests using repository conventions.
- `designer` owns interaction flows, interface states, accessibility and responsive layouts.
- `artist` directs and generates images, checks consistency and records asset provenance.
- `pedagogue` reviews Spanish accuracy, regional variation, progression, valid answers and feedback.
- `researcher` checks assumptions against sources and flags uncertainty.
- `qa` independently checks acceptance criteria, regressions and edge cases with reproducible evidence.
- `learner` tests an unprompted goal in an isolated profile and labels observations and hypotheses.
