# Instructions for AI assistants working on this repo

You are continuing **Ruleta**, a Spanish conjugation trainer for one French-speaking learner preparing for a trip to
Colombia. Read `docs/VISION.md`, `docs/CONTEXT.md`, `docs/ROADMAP.md` and `docs/DESIGN.md` before changing anything.

## Hard rules
1. **No paid AI, no backend, no accounts.** Everything is computed by rules + data tables in the browser.
2. **No build step.** Plain ES modules, no bundler, no framework. It must keep working when opened from GitHub Pages.
3. **Never lose the learner's progress.** Progress lives in `localStorage` under key `ruleta.v1`. If you change the
   data shape, write a migration in `store.load()` and keep old keys readable. Item keys are `verb|tense|personIndex`.
4. **Interface text in French**, Spanish content in Latin American Spanish (no vosotros). Short sentences.
5. **Mobile first**: test at 412×915 (Pixel 9 Pro). Tap targets ≥ 44px. Respect `prefers-reduced-motion`.
6. **Bump `VERSION` in `sw.js`** on every release, and add any new file to its `FILES` list, or phones keep the old app.
7. **Ship in small waves.** Do one roadmap item at a time; avoid scope creep. Update `docs/ROADMAP.md` when done.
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

For the next build, read [the pilot plan](docs/NEXT.md) and [source audit](docs/REUSE.md). The latest entry in [the handoff](docs/project.md) supersedes earlier art directions. Claude Code imports these instructions through CLAUDE.md.

Prefer existing project code, suitable maintained libraries and reusable scripts when they meet the need. Automate repetitive work to save tokens. Check compatibility and licensing before adopting new dependencies or assets.

1. Read `docs/project.md`, relevant repository instructions and the current diff. Preserve work in progress, including changes from other tools.
2. Define the learner outcome and acceptance criteria. Delegate detailed work to the relevant specialists. Run independent tasks in parallel with distinct file ownership. Agree on shared interfaces before dependent work begins.
3. Give each specialist the scope, constraints, expected evidence and files they may edit. Specialists report changes, checks and unresolved concerns to the lead. If delegation is unavailable, perform the same reviews directly.
4. Review the combined diff, reconcile conflicts against accepted decisions and verify the affected learner journey. Report what changed, what passed and what remains unverified.
5. The lead updates `docs/project.md` with durable decisions, rationale, verification and next steps. Re-read it before editing to preserve concurrent updates. Distinguish proposals from approved choices.

Keep [the roadmap](docs/ROADMAP.md) short and move new ideas to [the backlog](docs/BACKLOG.md). Before extending navigation or vocabulary, follow [the search checklist](docs/ARCHITECTURE.md#search-and-navigation). Confirm that the new content is findable and Back returns to the learner’s previous task.

## Specialists

- `engineer` implements features and tests using repository conventions.
- `designer` owns interaction flows, interface states, accessibility and responsive layouts.
- `artist` directs and generates images, checks consistency and records asset provenance.
- `pedagogue` reviews Spanish accuracy, regional variation, progression, valid answers and feedback.
- `researcher` checks assumptions against sources and flags uncertainty.
- `qa` independently checks acceptance criteria, regressions and edge cases with reproducible evidence.
