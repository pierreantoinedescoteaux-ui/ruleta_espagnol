# TUTOR · Build 2

Build an offline tutor that keeps teaching new Spanish while adapting review, support and difficulty to what the learner demonstrates. Work backward from 2,520 entries across 63 topics and months of use. Prove that new content plugs in cheaply, progress stays honest and repeated Continue works across realistic learner histories.

**Before starting, read [the depth and exit checks](../scale/DEPTH.md) and [your regression cases](regressions.json).** The earlier report is a starting point. Run `python3 -B research/scale/depth.py TUTOR` before your final review.

The hardest claim is that the next choice improves when evidence changes. Replay contrasting histories on identical content with and without support, spacing and transfer effects. Try to reverse the recommendation by changing assumptions about memory and challenge. Measure immediate repairs and delayed opportunities together. Require actual decisions on verbs, constructions and combined sentences deep in the curriculum. A larger simulation of an unchanged 32-noun script would miss the goal.

**Active assignment.** Read [the shared scale and cost instructions](../scale/README.md) and follow them with this brief. They replace the first experiment's scope and stopping rule. Use `python3 -B scripts/areas.py TUTOR` for the relevant project context. Write only under `research/TUTOR/`. The original REPORT.md remains a baseline. Start with BUILD-STATUS.md if it exists.

## Start from a learner six months in

Someone keeps pressing Continue. They learn unfamiliar words and structures, retrieve old ones after a delay, make mistakes, receive help, choose only past-tense practice, take a break and return. A new unit arrives. The system chooses a useful next action quickly, offline, without hand-written scheduling logic for that unit.

**Work backward.** What must a tutor remember to decide that well? Which observations need a follow-up, which can generalize safely, what must remain unearned, and how do we prevent both familiar loops and overload? Design the smallest useful state and decision interface. You may replace all existing policy internals in this experiment. Keep a fixed curriculum input so differences can be attributed to teaching decisions.

## What to challenge

The [first experiment](REPORT.md) ran 280 replays but used 32 nouns, two related pairs, supplied diagnoses and scripted responses with no practice effect. In a further 32 paired 56-day simulations the single recent-miss slot reduced the worst wait from 53 to 12 active dates but reduced prompt returns from 1,768/1,802 to 993/1,382. This is a tradeoff under one response model. Beat or explain it, including the effects on new material.

## Build a working decision system

- **One learner loop.** Supply an offline callable policy, persisted synthetic state, and a demo in which a person can actually make choices, answer, receive support, resume and see what changes. Log concise reasons for decisions. Ingest catalog and skill data without bespoke lesson code. Use existing app scheduling, strongest first-round policy and a substantially different approach as comparators. Investigate promising external engines or methods, adapt, combine and retest. Avoid spending the build on parameter sweeps alone.
- **Keep advancing.** Decide what to introduce next, what to review, which format to use and how much help to offer. Balance recent misses against neglected material and new content. Handle cold start, delayed recall, repeated hints, persistent failure, rapid success, inactive periods, opt-outs, missing tasks and exhaustion. Treat 60–80% as a hypothesis. Keep focused review, verbs and tense selection intact, then offer return to the bookmarked path. Preserve quiet use independently from difficulty. Check Back, abandoned practice, save/reload, undo, duplicate events and corrected interpretations.
- **Use precise evidence.** Consume tasks and observations from COMPOSE, relationships from REUSE where available. Include independent vocabulary, verb meaning vs conjugation, pronominal forms, tense contrasts, duration, number and agreement, related constructions and whole utterances. A correct message may bypass the requested form. Clues and revealed answers must not grant independent credit. A relationship can change which question comes next. Test how strongly it should influence that choice when it is misleading. Never award mastery just because a neighbor is known. When a signal is missing or uncertain request a diagnostic or leave it open. COMPOSE owns interpretation of raw Spanish.
- **Stress the assumptions.** Compare learners whose outcomes respond to spacing, forgetting, difficulty and help, including persistent misconceptions and learners for whom the assumed transfer does not work. Separate the simulator from the policy. Challenge with conflicting models, new seeds and extreme histories. Test equal time budgets as well as turn counts. Evaluate on a common independent delayed sample including skipped material. Report sensitivity and counterexamples. No simulation proves learning in people.

## How to tell it scales

Use the [shared runs](../scale/README.md). The live candidate pool must expand to the full catalog with realistic mixed tasks. Demonstrate months of replay, multiple starting levels and both low and high activity. Include late-course snapshots so items beyond the first few dozen actually affect decisions. Report available, eligible, introduced, unaided, retained in simulation and still untouched separately. Test adding fresh content with no per-item policy changes and preserving existing progress. Avoid forcing a person through the catalog for coverage.

Measure coverage and wait distributions, prompt retries, novel or changed-context production, replay loops, new concepts reached, estimated learner minutes, unsupported credit, failure to respect user choices, state size and cold/steady decision latency including tail costs. Report per 100 useful decisions and per simulated learner-month. Find where the algorithm slows or quality drops. Repair and retest on reserved histories and units. Show the tradeoff frontier and a defensible default. Deliver an importable module, the interactive path, replay and measurement commands, and example next decisions tied to real observations. Provide a safe fallback wherever the evidence runs out.
