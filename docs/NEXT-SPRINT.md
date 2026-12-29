# Ruleta · From knowing a word to using it in Cali

**Proposed 4 h 45 min autonomous build.** The learner should be able to open Ruleta, practise something useful, respond when a plan changes and leave knowing what comes next. Planning is complete when the work is measurable. Building these learning changes requires a separate start. Keep account setup off the critical path. Use synthetic progress only.

## Why these three priorities

1. **Use familiar words in unfamiliar situations.** The course has dialogue in 48 of 63 main subjects. Of 1,226 placements in the first level, 305 lead directly from recall to an exchange. The other 921 lead to sentence practice. These are placements of 1,130 distinct meanings. All have a practice route. The largest opportunity is getting a second person to respond to what the learner actually says.
2. **Spend repetitions where they change the next answer.** Four deliberately unanswerable meanings consumed roughly 21–22% of turns across three fixed decks. This stress case is already much improved over [1.69](LEARNING-TRIALS.md). The next question is what happens when the learner *can* recover. A learner who quickly recalls a hard word twice may need a check tomorrow.
3. **Make the next useful action obvious.** Home, the map, and a manually selected topic can lead to the same exercise with different intentions. Preserve the destination on Back. Keep the default path moving after a win without automatically repeating an exhausted unit.

The earlier 50/30/20 preference puts about half the learning build into useful content, about a third into natural transfer and progression, and the balance into recurring friction. Use it as a guide. Reserve the last hour for review and verification. Spend less time if the evidence is weak.

## Working agreement

Keep the current Pages origin, existing personal history, French controls, familiar artwork, maps and medal system. No new game currency, subscription, general-purpose model, database migration, change to the offline requirements or unreviewed mass import. Keep difficulty and practice purpose separate. Preserve manual modes, including deliberate repetition. Leave clock settings and the learner's recall preferences authoritative.

The coordinator owns one working branch. Use one independent reviewer for language and one for mobile usability. Reviewers get the learner's goal and a clean profile before seeing expected answers or proposed fixes. Ask them for observed behavior, the exact cue and input, and one counterexample. Use scripts to enumerate combinations. Use judgment on the ambiguous cases. A simulated learner can surface a problem but cannot measure human retention.

| Elapsed | Work | Exit decision |
|---|---|---|
| 00:00–00:20 | Freeze baseline and test prompts | Reproduce gaps and preserve a rollback point. Drop already-fixed items. |
| 00:20–01:55 | Two complete situational topics and their recall handoffs | Keep only distinct, reachable, accurate exchanges. |
| 01:55–02:50 | Test repair and delayed recall across the existing engine | Change scheduling only if a controlled comparison passes. |
| 02:50–03:25 | Follow three phone journeys and fix repeated friction | Keep intent and the fewest necessary steps. |
| 03:25–03:45 | Independent replay of the combined draft, fixes and recheck | Freeze a candidate or revert the failing slice. |
| 03:45–04:45 | Full integration, offline upgrade, second review as needed and handoff | Stop before five hours. A failing build stays in review. |

Every 30–40 minutes and after each milestone, record the time left, changed behavior, baseline, result, counterexample, decision and rollback commit. If a task has become infrastructure work, identify a simpler route using existing data. After two failed iterations, revert that slice and keep the useful regression or finding. No feature additions after the integration cutoff.

## 1 · Baseline and first independent challenge

Read AGENTS.md, RESUME, LEARNER, DESIGN and current reports. Run the checkpoint. Record the exact app version, commit, device widths, seed, learner preferences and tested entry points. Use a disposable directory outside the repository for exported synthetic profiles. Save each 256-meaning deck with `node scripts/learner-trials.mjs --offset 0 --save-deck <file>`, then repeat at offsets 256 and 512. Replay with `--deck <file>` on the candidate. The third set is a replication set, since we already know its baseline. Freeze a fourth, previously unexamined set and a second seed before tuning. A seed change alone may leave path order intact. Save an explicit alternate order and an independently chosen hard subset with the deck. Reproduce each baseline on exactly the same input before comparing. Open the held-out outcomes once, at decision time.

| 1.85.0 simulation · 60 lessons capped at 15 answers | Offset 0 | Offset 256 | Offset 512 |
|---|---:|---:|---:|
| Prompts spent on four persistent misses / all turns | 189 / 893 | 189 / 864 | 189 / 888 |
| Distinct meanings successfully produced with those misses | 177 | 175 | 176 |
| Distinct meanings successfully produced with no misses | 212 | 214 | 212 |
| Returning learner, 90 set aside, 166 eligible | 166 | 166 | 166 |

Rerun `node scripts/trial-learning.mjs` and the [six 28-day profiles](LEARNING-TRIAL.md). Record the exact 30 bilingual keys from the baseline selector and replay those keys. Compare per-key eligibility and actual appearances so a replacement cannot conceal an omitted verb. The current selectors reach 30/30 in five profiles and 15/15 eligible in the advanced one. Keep the protected 15 out. Use `node scripts/audit-replay.mjs --queue` to find first-level placements and `node scripts/audit-dialogues.mjs` to separate topic reach from names, facets and generated paths. Freeze a first-attempt sample of 12 valid and 12 incompatible replies before drafting.

## 2 · Conversation work that earns its place

| Order | Evidence from the first level | Role and decision |
|---|---|---|
| 1. Quand et où ? · theme-53 | 20 placements including *todavía no, ya, ahí, lejos* | Meet after a run, correct the pickup spot, then renegotiate when the partner is late. |
| 2. Parler des autres · theme-58 | 23 including *alguien, nadie, es mío, es suyo* | Find a missing bag, check whose it is, decide who can take it to the owner. |
| Reserve. Décrire une personne · theme-50 | 20 including *la gorra, las gafas, la barba* | Identify a friend from two similar descriptions. Use if another topic cannot sustain distinct decisions. |
| Defer. Vivre ensemble · theme-48 | Only a small portion of 20 first-level targets describes neighbours. Others concern society, institutions and beliefs. | Save for a specific civic situation. Forcing a casual exchange here would dilute practice. |

Before building, compare these proposed decisions with the four 1.85 topics, particularly the meeting in Se présenter. Reject a scene that can be played the same way there. Also inspect the thin medal choices in Faire connaissance à Cali, Émotions and À la salle de sport. Retain the existing scenario with a genuinely new decision as a fallback if both a primary and the reserve duplicate prior work. Keep the eleven grammar-heavy gaps in contextual drills until they support an independent exchange.

First inspect subject briefs, exact senses, existing scenes, the local index and [the last trial](CONVERSATION-TRIAL.md). Reuse scenario roles, dialogue preparation, scope filters, lookups, paired turns, session resume and feedback. Avoid generic substitution. Require a new role to change a partner's decision. Substituting a noun alone adds little. Prefer a reusable clarification or handoff where the response changes a fact. Give a specialist scene its own logic when needed.

- Bronze asks for a short, consequential reply. *¿Ya llegaste?* → *Todavía no* means the partner waits. *Ya llegué* means the partner looks for you. Both can be valid in open practice. For a fixed French cue, only the matching fact earns credit.
- Argent adds a change of place, time or owner. *¿Hay alguien aquí?* → *No hay nadie*. Compare *Nadie vino* and *No vino nadie* to practise negation in context. Explain in French why *no* changes with word order.
- Or asks for an independent clarification and a resolution. *Se la llevo mañana* works when the antecedent is *la mochila* and the recipient is clear. Switch to *el bolso* for an unseen transfer check. A hint is guided evidence. An answer about the wrong owner cannot earn the requested meaning.

Aim for two distinct purposes at each medal in each chosen subject. Test at least one full topic first. If the reviewed slots cannot support six purposes, narrow scope or use the reserve. Do not populate a medal with renamed clones. Report missing branches. Reach 50/63 subjects only if both pass. Target at least four distinct first-level meanings per new subject with direct recall-to-dialogue routes and no lost existing routes. Verify each through the book and actual follow-up planner. Never pad this count with unrelated words.

Generate and replay every allowed branch and slot value. Check one subset with incompatible facts, an interruption after a decision, a new name and an unseen changed object. Include a valid short reply, negation, wrong person, gender, place, timing, hinted reply and synonyms with different senses. Accept reviewed alternatives only in their cue. Require zero accepted contradictory answers in the frozen contrast set and no missing lookup for new vocabulary. Review every rejected valid answer and fix or expose an honest comparison route. Keep rehearsed responses separate from spontaneous claims.

Before adding more scenes, have an independent reviewer play each topic blind from the French cues. Ask for two valid replies we did not anticipate, then change a fact they have to respond to and try one contradictory answer. Record first-try acceptance separately from a recovery through *Comparer*. Save exact rejections, correct repeated failures on plausible replies and replay them alongside the opposites before expanding. If an open answer cannot be graded reliably, keep it in guided comparison.

## 3 · Repetition experiment

Use the existing planner, including repairSlots, parkAfter, the user's recall counts and the 60–80% difficulty range. Change one rule at a time. Test the existing settings first. Where a preference solves the problem, prefer clearer access to it over another mechanism. First reproduce the symptom through ordinary Mots and a map unit, since a synthetic mixed deck bypasses the ordinary theme selector.

1. Add response policies for two misses then recovery, correct after lookup, correct from memory twice then a next-day lapse, and a two-week absence. Use the same ordered candidates, time, settings and session cap. Track the next recall after a night's delay separately from repeats minutes apart.
2. Count distinct meanings produced unaided per 100 actual prompts, same-session repeats **after** the configured recall goal, first-eligible delayed checks, and longest wait among due items. Exclude voluntary repeats from the automatic-repeat metric. Inspect tiny decks and single-word repairs separately.
3. If there is a defect, try a shared selector change that advances a completed item to an eligible sentence or lets it rest. Keep one path to recover a struggling word. Verify choice alone cannot graduate a word, hints cannot earn independent credit, and a *llegar/llevar* swap affects the intended skill. Test the same priority decisions in guided, filtered, review and dialogue practice.
4. Proposed adoption threshold for a tuning change is at least 20% fewer excess repeats when baseline has at least ten, or at least 5% more distinct unaided productions per 100 turns, reproduced in two decks and the untouched set. For zero or sparse baseline defects, fix only directly reproducible errors. Reject any change that drops protected items into automatic practice, skips a required check, loses eligible verb coverage, or lengthens the worst due wait on any deck versus its own paired baseline. Also hold the fixed verb profiles to absolute maxima of seven sessions for daily practice and ten for intermittent practice. Compare actual successes, misses, retries and wait together. Never improve a score by discarding hard prompts.

## 4 · Phone experience and handoff

The [onboarding measurements](ONBOARDING.md) give one tap to the recommended activity and two to resume a Cali phrase. Only the four Cali stops expose the unfinished phrase this way. The [older navigation study](JOURNEYS.md) counted five taps to pick colours and two on return. Treat the latter as a hypothesis to remeasure after the 1.85 changes. The word-menu Back issue and 320 px feedback obstruction already have regressions. Check for the same problem in the other paths before spending time on a change.

Test 320, 390 and 412 px layouts, reduced motion, keyboard visible, offline return and the current theme. Capture the first meaningful prompt, exit, result and next screen. Count taps from a settled screen. Record text entry, repeats of the same choice and scrolls needed to reach the main action separately. Follow the Home route through unaided recall, a conversation and the next recommendation. Check these tasks without naming controls to the reviewer.

- Continue today's work, earn a day badge and stop or work ahead. No new tap to start. No duplicated session credit or incorrect streak. Check a catch-up day separately.
- Start a specific topic and practise just its difficult words. Back must return to that topic with filters intact. The default next action stays in that topic. Map practice should offer the next appropriate unit when the tier is done.
- Leave a conversation mid-decision and resume after closing the app. Keep the same roles, time and location. A return must never open the custom builder or silently start after waiting five seconds.

Fix a broken route before removing buttons. A simplification must preserve targeted practice, settings, accessibility labels and current scope. Keep a clear main action with optional detail. Require zero blocked controls, no unintended starts and no extra taps on the default route. For an optional route, keep a change if it removes a dead end or saves a tap with no discoverability loss on independent replay. Protect the home artwork and earned rewards.

## 5 · Acceptance and stop rules

Run focused tests for each changed selector or scenario, then review once more with a reviewer who did not implement it. Update existing acceptance IDs, scope and coverage reports. Regenerate offline integrity for any app change. Run `python3 -Bu scripts/acceptance.py run` on the frozen revision. The previous full run took about 20 minutes. Reserve the balance for one repair and recheck. Verify a synthetic upgrade, restart in airplane mode, import/export, expiry of a paused item and the selected learner's settings. No personal saves or live backup writes.

Stop a release on any lost progress, false credit for an opposite meaning, broken offline launch, unresolved critical regression, changed source during verification or missing permission. Keep clean independent work. Report the tested revision, deltas and denominators, rejected changes, remaining assumptions, rollback and at most three learner phone checks. A successful simulation supports software behavior. Only the learner can judge recall after real days and how natural it feels.
