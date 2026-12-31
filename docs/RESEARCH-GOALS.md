# Ruleta research goals

## Current assignment on wave 3 branches

**[Start here](../research/waves/README.md)** for INTEGRATE, REUSE, COMPOSE and TUTOR. Use the new brief, branch and checkpoint rules in place of all earlier assignment, local-only, stop, exposure and publication rules below. INTEGRATE uses X for area routing. CONNECT is the existing diagnostic. Keep the earlier tests as baselines.

---

The remaining sections are the historical instructions for earlier rounds.

## Active build goals on the research branches

**R273–277 · Research only, still open.** Start from [the North Star experiment](../research/scale/TRANSFER.md) on these branches. REUSE tests whether raw vocabulary unlocks multiple activities. COMPOSE tests whether independent parts combine and travel. TUTOR tests whether a learner can advance and use the new idea later. CONNECT compares their real outputs with controlled inputs. Run the affected tests on every resume. Ignore the old stopping instructions below.

When the named folder contains `research/NAME/BUILD.md`, **Build 2** there is the assignment for “continue NAME” and “run NAME”. Read it before the completed REPORT.md. Its build, evidence, handoff and stopping instructions supersede the original experiment below for that goal. Use the same ownership table and product direction. The first reports remain historical evidence. A missing build on main is expected. If asked for Build 2, fetch the corresponding research branch first.

## First experiments and their original instructions

**Start with COMPOSE.** It works alone. Add REUSE in a second chat to look for shortcuts. COURSE and TUTOR can also run independently. Run CONNECT only after the chosen results are accessible in one checkout. Each goal is a separate research assignment. The product direction stays the same across chats.

Use the same starting commit in separate worktrees for simultaneous work. Give each chat the corresponding line below. One chat can work on one goal without any other chat running.

```text
Run COMPOSE in docs/RESEARCH-GOALS.md as your autonomous Goal. Follow the shared instructions and that section only.
Run REUSE in docs/RESEARCH-GOALS.md as your autonomous Goal. Follow the shared instructions and that section only.
Run COURSE in docs/RESEARCH-GOALS.md as your autonomous Goal. Follow the shared instructions and that section only.
Run TUTOR in docs/RESEARCH-GOALS.md as your autonomous Goal. Follow the shared instructions and that section only.
Run CONNECT in docs/RESEARCH-GOALS.md as your autonomous Goal. Follow the shared instructions and that section only.
```

## Shared instructions

**Resume from the repo.** A short request such as “Continue TUTOR” names the assignment in this file. In the same chat “Keep going” keeps the same scope. Read your own research/NAME/REPORT.md and work on the highest-value unresolved question first. If the report lives on another branch, recover the available commit or patch before repeating work. When none is available record the gap. Maintain a short local roadmap inside that report with completed evidence, next experiment, dependency and what unlocks it. Write it at the first checkpoint and each material change. Use in-progress, blocked or finished accurately. Stop at the Goal's completion criteria. An already completed assignment needs a new concrete question before further work.

**Feedback.** Send proposed changes to shared records in the report for X. See [feedback routing](areas/X.md#routing-feedback). When comparing hints or choices in TUTOR include R279. Keep speech preference separate from recall support. No production UI change in these trials.

First run `python3 -B scripts/areas.py NAME` with the Goal name. Read the lead guide and relevant dependencies in the [area index](areas/README.md). The first letter leads. The IDs below provide context, not a request to fix every issue.

| Goal | Areas | Reference outcomes | What can proceed independently | What waits |
|---|---|---|---|---|
| COMPOSE | CA | R268–269 R273 R275 | Reviewed vocabulary, authored replies and held-out topics | Claims of automatic discovery require a second category without hand-picking every slot. |
| REUSE | XA | R105 R128 R273 | Isolated probes. Read the area for each capability. | Adoption needs rights, realistic costs and an integration check by the affected owner. |
| COURSE | B | R104 R112 R209–210 R277 | Compare orders on a frozen catalog. | Live reordering needs compatible IDs, prerequisite checks, bookmark and plan replay. |
| TUTOR | D | R195 R249 R270 R274 R277 R279 | Replay a fixed course and synthetic histories. | Real credit needs validated C observations, D policy and G migration checks. |
| CONNECT | XABCDEFG | R260 R265–266 R271–272 UX10 UX25 | Compare available artifacts and test labeled fixtures for gaps. | Integrated claims require reproducing the contributing results together. |

Bounded research stays in its own folder. Return proposed knowledge updates to the coordinator in REPORT.md with the area, reusable finding, counterexample, unresolved dependency and release condition. Use existing fixtures when another result is pending. A promised future output cannot serve as integration evidence.

Teach new Spanish and help learners combine it with what they know to say something new. Focus on everyday Latin American Spanish, especially Colombia, for French speakers. Read AGENTS.md, docs/RESUME.md, the [north star](LEARNING-DESIGN.md#north-star), [work areas](ARCHITECTURE.md#independent-work-across-ruleta) and relevant parts of [the research record](ENGINE-RESEARCH.md). Use existing evidence and reproduce the baseline relevant to your goal. Keep the other decisions fixed. Use fixtures where another goal would supply an input. Work independently without waiting on other chats.

- **Scope.** Work only under research/GOAL/ in your own checkout, replacing GOAL with your uppercase assignment. Keep working notes, new scripts, fixtures, results and REPORT.md there. Use temporary directories for downloads and installations. Use synthetic data and free, appropriately licensed sources. No production or shared handoff edits, real profiles, credentials, paid APIs, deployment, merging or pushing. Preserve other work. Commit your own research locally if possible and return a commit ID or a portable patch with the files.
- **Do the work.** Start with a short plan and the observation that would change your mind. Reserve unseen cases before tuning. Produce working code, run it and inspect actual output. Checkpoint after the baseline, first comparison and revision. Save how to resume without this conversation. If blocked, use another permitted method and finish independent work.
- **Challenge the first result.** Ask an independent reviewer when available to judge unlabeled examples and look for an overlooked failure. Otherwise use a separate blinded pass and disclose the limitation. Correct material failures and rerun regressions plus fresh cases. Stop expanding a weak approach when a decisive failure persists. Move to the strongest alternative. A well-supported decision to stop is useful.
- **Handoff.** Provide one reproduction command, input versions, denominators, time and manual effort where measurable, examples of success and failure, remaining uncertainty, and a specific adopt, revise or stop decision. Report what is observed, simulated or still unknown. End with the strongest next experiment. A plan, a count of permutations or a green test suite alone is insufficient.

Use a small JSON or JSONL example to show the boundary you own. When relevant, identify the goal, target skill, context, what was supplied, expected meaning, accepted alternatives, observed choices and next action. Reuse stable Ruleta identifiers where possible. Leave unknowns explicit. Avoid building a new framework just to exchange examples.

## COMPOSE

**Goal — Can we teach a transferable pattern in unfamiliar situations with materially less authoring and review effort?** This is the main overnight experiment. Build a runnable offline prototype with a single learner journey and a reproducible comparison. Use the [research protocol](ENGINE-RESEARCH.md#ready-to-use-research-goal) for guidance. Use a fixed course and simple scripted histories so this goal stands alone.

1. Compare the current authored approach, retrieval and constrained generation on the same communicative intentions. Separately measure whether data sources can discover useful relationships, and whether the generator works with verified relationships. Then connect them. Include sources, licensing, rejected candidates, corrections and reviewer time in the comparison.
2. Hold out a whole topic and a genuinely different construction. Prevent leakage from sibling vocabulary, near duplicates and alternate translations. Vary subjects, actions, time, agreement and context. Preserve unusual but grammatical choices. Test meaning and grammar separately. Include common verbs, pronominal forms, duration, expressions and a personally relevant activity. Check more than one exercise type.
3. Build on the [GF results](ENGINE-RESEARCH.md#small-reuse-trials). The optional subject in *compro* is solved in the restricted prototype. Try required pronouns and legitimate alternatives such as *me voy a poner las botas* and *voy a ponerme las botas*. Test a reply that changes the intended meaning and a valid paraphrase that bypasses the target. Unsupported answers must remain uncertain.
4. Show one new idea taught briefly, a targeted contrast, full French-to-Spanish production, a Spanish opening with a French reply cue, and a later changed situation. Replay Continue, focused practice and an exhausted pool. Verify the next round avoids cycling through the same two sentences. Demonstrate how a new relationship or exercise is added and measure the work.
5. Deliver an inspectable demo, representative bilingual examples and a per-family comparison of accepted uses, false positives, false rejections, coverage and effort against baseline. Decide which pieces deserve integration, where authored material wins and what would falsify the recommendation. Do not claim actual learning from simulation.

## REUSE

**Goal — Find the most valuable existing functionality we can adopt intact.** Run a broad series of small executable comparisons. Begin with the [prior trials](ENGINE-RESEARCH.md#small-reuse-trials) and the [reuse audit](REUSE.md). Prioritize untested maintained projects for semantic relationships, bilingual realization, answer interpretation and dialogue. Consider scheduling if the strongest candidate covers it. Leave the main GF composition demonstration to COMPOSE.

Start with a [retrospective](ENGINE-RESEARCH.md#revisiting-earlier-decisions) before searching for new projects. Trace earlier user suggestions, research notes, exclusions, trial scripts and history against functionality we later implemented. Record what was actually run and what remains unknown. Reopen high-value cases where only a README, metadata, default setting or narrow subset was checked. Compare the best working component and a small adaptation against our implementation. Keep useful existing work when it wins. Distinguish a missed capability from a justified choice or a tool that only became suitable later.

Aim to screen about a dozen credible candidates if available and execute the most promising across several capabilities. Let evidence determine depth. Run original components in isolation, test ordinary examples, valid alternatives, near misses and unsupported cases. For a near miss, try settings, documented extensions or a small adapter. Retest controls and unseen examples. Compare with existing Ruleta behavior. Preserve whole working subsystems whenever practical.

Deliver runnable probes, a ranked adoption table and a working adapter or export for the strongest viable candidate. Distinguish inspected, installed, executed, adapted and integrated. Check licenses for code and data separately, offline suitability, maintenance, accuracy, footprint and review effort on a second use case. Identify work each candidate actually eliminates. Document why any tempting shortcut failed.

## COURSE

**Goal — Determine what to teach and in what order so learners can accomplish useful things sooner.** Keep exercise difficulty, history and generator availability fixed. Reproduce the [placement baseline](CURRICULUM-PLACEMENT.md#comparing-curricula). Check the actual data paths before assigning new levels. Compare the existing order, CEFR and Instituto Cervantes guidance, frequency by part of speech and a combined progression that accounts for prerequisites and reuse.

Use licensed film, TV and spoken sources where feasible, with regional and sense ambiguity checks. Inspect *ir*, *hacer*, *oír*, *afeitarse*, frequent short words, expressions and a running interest. Separate a predictable shared course from personal priority. Compare equal study budgets on held-out everyday intentions, missed prerequisites, useful new vocabulary, topic breadth and missing evidence. Do not infer proficiency from placement.

Use the [wordfreq trial](../scripts/research/revisit/README.md#word-coverage) to distinguish direct matches from estimates for phrases. Deliver a reproducible ranking comparison, proposed early milestones leading toward A1–B2 communicative goals, concrete before-and-after lessons and a separate personal-interest example. Report which changes are robust to different weights, where human judgment matters and where available evidence is inadequate.

## TUTOR

**Goal — Make Continue keep teaching over time while respecting deliberate practice.** Use a fixed course and reviewed tasks. Simulate several weeks of choices for a beginner, a fast learner, a learner with recurring mistakes, someone returning after a break and a learner explicitly reviewing a chosen topic. Compare current behavior, direct evidence alone and bounded suggestions from related knowledge. Isolate pacing, support and exercise choice in separate comparisons.

Test delayed retrieval, hints, valid paraphrases, ambiguous errors, missing pronouns, repeated successes on the same example and a learner who knows one related form but lacks another. Probe likely gaps without awarding unobserved mastery. Use 60–80% as a rough hypothesis about sustained independent challenge. Never manufacture errors to hit it. Check that successful learners reach new targets, struggling learners receive support and focused review returns to the path when complete.

Start with the [scheduler comparison](../scripts/research/revisit/README.md#review-intervals). Keep the decision to introduce a new target separate from when to revisit a known one. Deliver runnable replays with decisions and reasons, starvation and repetition checks, saved credit through reload and undo, and concrete examples where each policy fails. Assess behavior separately from human learning. Recommend the smallest policy change that survives the comparisons.

## CONNECT

**Goal — Decide what the evidence supports building next.** Start after completed reports and their code are available locally. Locate the branches, artifacts or supplied patches. Record which results are available. Use temporary worktrees or isolated copies to rerun the strongest experiments without changing their source branches. Missing reports remain unknown. Never invent their findings.

Reconcile incompatible assumptions. Connect the best supported components in one experimental offline journey. Test a named unit from the calendar, one-tap Continue, focused verbs, a different context after a delay, Back, saved drafts, correct credit, a depleted pool and a second round. Show the resulting learner experience on a phone-sized viewport alongside the existing flow. If a component is unavailable use a labeled fixture and limit claims accordingly.

Deliver a reproducible demonstration, a short decision memo and a phased integration proposal with rollback points, unresolved risks, learner-visible UI implications and a fair future validation with consenting learners. Keep independent UI defects visible. Leave deployment and migrations for a separate authorization.
