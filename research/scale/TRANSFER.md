# Build 2 · Does the learning actually travel?

**Start by assuming we can achieve the whole [North Star](../../docs/LEARNING-DESIGN.md#north-star) affordably, offline. Work backwards to make it happen.** Success for a learner is to learn new Spanish, combine it with familiar Spanish, then use it independently in a situation we did not write for them. Success for us is to offer that repeatedly when a new topic arrives without writing every link, response, grading decision or lesson. This is an engineering goal. The assumption motivates invention and must survive evidence.

## Start from the end, together

Read [the difficult reply](../../docs/ENGINE-RESEARCH.md#try-one-difficult-reply), [the six claims](../../docs/ENGINE-RESEARCH.md#evidence-for-the-north-star), [Continue](../../docs/LEARNING-DESIGN.md#what-continue-means), your BUILD.md and DEPTH.md. Work inside your own folder. Before experimenting, save **what must be true** in BUILD-STATUS.md. Sketch the cheapest plausible working system, the biggest recurring cost and an unconventional way to eliminate it. For each risky dependency write “If ___ supplies ___, I can ___ at ___ cost. I would change course if ___.” Give its owner, a runnable test, what is measured vs assumed, fallback and next action. Challenge whether data discovery is actually the bottleneck.

Work from one intention. A running partner asks what you will wear if it rains. Learn one missing part, practise it with familiar words, then reply from a French cue.

> Si mañana llueve, voy a ponerme las botas rojas que compré ayer porque me gustan más que las negras.

Move the pronoun, switch to a coat, let a dress be unusual, carry an umbrella instead. Change the setting to buying supplies. Reuse comparison and past reference without wearing anything. Then require spontaneous reuse in a different guided exchange with less support. Test a second, structurally different purpose such as arranging a run after work versus ordering coffee with *tener ganas de*. Test a non-noun dependency too. Public examples teach the intent of the test. A fresh reviewer chooses different situations and unexpected replies.

| Claim | Test that could disprove it | Owner of the missing fact or decision |
|---|---|---|
| One learned relationship opens multiple activities | Add raw vocabulary to frozen activities. Withhold the source example and near duplicates. Compare tasks gained and lost against manually verified facts, simple lookup and missing facts. Count meaningful uses after checking them. | REUSE supplies sense, role, source, confidence, limits and contextual preference. COMPOSE consumes the same record in several requests. |
| Parts travel separately and together | Keep the parts fixed and introduce a topic. Keep the topics fixed and add a part. Remove, swap and combine parts in previously unseen arrangements. Change one dependency and check everything it controls in both languages. | COMPOSE supplies executable tasks with skill spans and observes the reply. Report where correct data still fails. |
| The question tests the promised skill | Compare missing word, wrong number, wrong color agreement, alternative wording, changed intention and copied model. A correct alternative can bypass a skill. Check what the learner actually supplied. | COMPOSE owns interpretation. TUTOR consumes observations, preserves unrelated credit and probes uncertainty. |
| The next choice helps a different learner | Hold the goal fixed. Compare a beginner, a strong learner, a learner missing one link and someone choosing review. Check changed help, targeted repair, return to conversation, new content and delayed independent retrieval in a different setting. | TUTOR owns sequencing within a fixed course. No silent credit transfer. Separate simulator behavior from learning in real people. |
| New knowledge remains cheap and safe | Freeze the interfaces. Add an unfamiliar relationship, a teaching question and a category. Reuse across two existing activities and a new unit. Include an exception, missing fields, save/reload and rollback. | Each owner measures changes on their side. CONNECT reruns real outputs in sequence. |

## Iterate until the outcome holds

1. Build a runnable path early. Use verified inputs as an upper bound and remove information to find necessary dependencies. Repeat with inferred inputs. Report the *gap* for each consumer, including what happens with missing or misleading data. Keep a working fallback available. Never mistake fixture success for automatic discovery.
2. At each important failure record the prediction, observation and example, what changed in your understanding, and the next build. Identify whether the limitation is data, logic, interpretation, decision or cost. Try a change to the shared mechanism. If it stalls, search for and execute a different method, adapt a near miss or combine complementary successes. Retest the failure, prior strengths and a fresh case. Discard a method when justified. Keep pursuing the goal. Checkpoints, elapsed hours, the public controls and a working demo never end this loop.
3. Freeze before first exposure to the six new topics at stage 57. Save raw first-pass results. Repair, then repeat at 63 on the last six. If exposed earlier, declare it and reserve truly fresh material. Measure labor per 100 **usable downstream results**, including curation, exceptions and review of misses. Preserve strange but grammatical, meaning-preserving examples. Report wrong meaning, grammar, awkwardness, unsupported credit and abstention separately. An imperfect tool can still materially reduce work.
4. Ask a fresh independent reviewer to try to falsify the highest-risk claim with an untouched situation. Repair and retest. Before stopping, do the next high-value feasible improvement. No predetermined number of attempts. Preserve the best runnable version, lessons from rejected paths and precise next experiment at each checkpoint. If genuinely blocked or interrupted, leave the goal open and resumable. A measured limitation of one tool is insufficient.
5. State per claim **demonstrated**, **conditional on [input]**, **failed** or **untested**, with proof and cost. Give a before/after learner example and a failure. An unavailable sibling blocks only the combined claim. Never silently drop a weak dependency, count a partial subsystem as achieving the North Star or turn simulated retention into a learning claim.

## Runnable common experiment

Implement a thin adapter in research/NAME/bridge.py or bridge.mjs. Keep your architecture. The adapter maps the tests onto the actual pipeline. No answers by example, test ID, expectation file, list position or hand-prepared predictions. Run from the repository root.

```sh
python3 -B research/scale/check_baseline.py  # repeat the 936 → 516 → 14 comparison
python3 -B research/scale/test_transfer.py    # evaluator self-test only
python3 -B research/scale/transfer.py REUSE --stage 51 --out /tmp/data51.json
python3 -B research/scale/transfer.py COMPOSE --stage 51 --out /tmp/tasks51.json
python3 -B research/scale/transfer.py TUTOR --stage 51 --out /tmp/next51.json
python3 -B research/scale/transfer.py VARIETY --stage 51 --rows /tmp/challenge.jsonl
```

Run your own name alongside depth.py. COMPOSE also runs VARIETY. Use fresh output paths. Use the earlier 5 and 20 topic runs for development, then 51, 57 and 63 for these checks at the proper freeze points. Only use materials available at the current stage. Record the input and implementation revisions. The evaluator reads a fixed catalog but passes only that stage to the adapter. The public controls are diagnostic and may miss valid alternatives. Inspect exact traces and unseen samples before drawing conclusions. No success verdict is emitted.

**Interface.** Each adapter runs from its own repo root with operation as the first argument. Read a JSON array on stdin, write one JSON array of objects in the same order on stdout, logs to stderr. Use an empty object for unknown or {"skip":"reason"} for unsupported. Helpers may call other languages. See transfer.py for actual inputs. The narrow adapter maps onto your richer exports, including provenance and evidence locations.

- REUSE **discover** gets every bilingual {key,es,fr} once per batch, no topic labels. Return e.g. {"roles":{"wear":true,"carry":true},"rank":{"rain":0.85},"source":"method and version"}. Missing is unknown. Boolean roles describe ordinary literal senses. Wear with ponerse, carry with llevar, eat, ride as transport, drink as beverage, color as adjective, duration as span, activity as infinitive action. Scores for rain, cold, thirst and navigate rank usefulness within the same context, higher first. A low rank cannot ban an answer. The 69 binary controls and four rankings are a floor for regression, never an accuracy estimate for the batch.
- COMPOSE **compose** gets {role,item,context,colors,parts,facts}. Item and colors are catalog keys. Only use roles explicitly supported by supplied facts for this closed-input experiment, even when your own dictionary knows better. Skip a missing required role. Independently exercise open generation and fallback. Return {es,fr,parts,...} with the requested parts actually realized. For the color ladder use description, liking, comparison, plan and the full difficult reply. Use the exact meaning above for boots including yesterday and tomorrow. For propagation use the condition, plan and reason in every supported setting, choosing details automatically. No preset object lists. A context name change alone is a duplicate.
- COMPOSE **observe** gets {task,answer,help}. Map only these three decisions to {message:"met"|"changed"|"unknown",evidence:{number:...,color:...,pronoun:...}}. Here number means gustar agreement, color means adjective agreement, pronoun means the pronoun in ponerse. Use independent, miss, bypassed, shown, probe or unknown. A missing pronoun can change the action, so probe. Full help limits all three claims. A different valid analysis is a review item.
- TUTOR **decide** gets independent synthetic histories {task,observation,mode,day,practice}. Map to {credit:[],penalty:[],next,why,target,scope,context,help:[],new}. Credit lists independently demonstrated decisions from the three above for this event only. Target is the follow-up decision. Give a concrete next exercise and why. Assume an available next curriculum target after a completed review, past tense during focus, and a delayed, unaided opportunity at day 8. Keep unknown observations neutral. Use actual state transitions. Replay full histories separately.
- COMPOSE **VARIETY** reads a generated JSONL row per attempt with es, fr, topic, target, keys (catalog keys), parts (stable reusable block names), meaning (object of semantic slot names and string values) or a skip reason. Use real concepts, never IDs for generated rows. Use color, person, time, quantity, number, name and day for simple swaps. The checker counts unique meanings and bilingual surfaces, then collapses these slots for a sensitivity check. Count core changes separately from modifying a surface feature. Inspect source and samples for fake variety. Run separately per composition family and on the combined population.

## Joining the three builds

Independent runs use reference facts or example observations. Use pinned read-only outputs when available. Keep independent comparisons frozen, then test the latest compatible sibling revisions separately. Any one owner with all three trusted checkouts can replay the following without merging, after preparing the offline builds. Do not execute unreviewed external code.

```sh
python3 -B research/scale/transfer.py CONNECT --stage 63 --reuse /path/to/reuse --compose /path/to/compose --tutor /path/to/tutor --out /tmp/combined63.json
```

Compare candidates made from supplied facts and discovered facts, then compare tutor responses to fixed observations and the generator's observations. An upstream omission may block the whole example. Inspect the drop at each step. The controlled probe isolates interfaces. Also demonstrate the actual open path on unprompted vocabulary, a fresh composition and less support. In the report preserve the exact commands, compatible commits, missing data and counterexamples for X. A full-system claim requires the real chain and independent review.
