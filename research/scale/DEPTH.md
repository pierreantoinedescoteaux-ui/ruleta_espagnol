# When to keep building

**Required for every owner · [North Star experiment](TRANSFER.md).** Begin with the assumption that the complete learner outcome is achievable. Run the shared transfer checks alongside the breadth checks. Claims about the whole system require the real chain.

**The first working version is a draft.** Continue until a user can run the assigned capability on new material cheaply or you have demonstrated a concrete limit. Treat “finished” in the initial REPORT.md as historical. No time target, candidate count, benchmark pass or output count is sufficient.

## Begin at the end

**First ask yourself, “What would have to be true for this to work well across the whole curriculum, cheaply?”** Answer in a few lines in BUILD-STATUS.md before running experiments. Name the end experience, the assumptions that make it affordable, the mechanism that could change the economics, the biggest unknown and a result that would change your approach. Work backward to the first build. Do not ask the learner to invent the solution. After a failure, identify which assumption broke, redesign around it and test the strongest alternative. After a success, try to break it on a new topic.

**Accept occasional oddness.** Separate grammaticality, intended meaning and naturalness. A strange but well-formed sentence that conveys the intended idea counts as usable. Record oddness separately. Occasional noisy suggestions can be valuable when the total benefit survives correction costs. Compare permissive and conservative settings before discarding a method. Route doubtful items to a low-risk use such as drafting or clarification. Keep choices reversible. Never use awkwardness alone to penalize the learner. Wrong grammar, changed meaning and unearned credit require separate handling. A flag is a request to inspect an example, not a verdict.

## Attack the bottleneck

1. **Work backward.** Describe the successful user action and biggest recurring expense. Pick a falsifiable bet, its cheapest serious competitor and a previously untried approach that could change the economics. Keep the short plan in BUILD-STATUS.md. Get a working version running early.
2. **Challenge your default.** Execute substantially different approaches to the hard part. A parameter tweak, more examples or more seeds alone cannot test a different mechanism. Look for a shared representation, an upstream implementation, a clever combination or a way to remove a step entirely. Search, adapt and combine promising partial successes. Show what each adds on the same hard inputs. The first failure retires only the failing approach.
3. **Challenge the apparent win.** Freeze the working version. Ask a fresh reviewer to operate it and attack its central claim without seeing your conclusions. Give the reviewer a concrete job, independent cases and no implementation edits. If delegation is unavailable, reserve a separate adversarial pass and disclose the limitation. Fix the most consequential weakness, rerun the old failures and check a genuinely fresh expansion. If the result remains fragile, repeat on the next limiting factor. Keep a control to detect improvements that damage earlier strengths.
4. **Try to use it for real.** From a clean checkout reproduce a new end-to-end example and the expansion costs, including rejected work. A downstream consumer must use actual generated output. Distinguish fixture inputs and simulated people. State what surprised you, what still takes human effort and what changed after review.

Use the session for meaningful engineering. Parallelize independent tests or reviews where useful. Keep one writer. Save runnable checkpoints with the exact next action, repro command, known failure and pinned inputs. If authorized, push safe checkpoints to your one output branch before expensive work. Do not expose secrets, personal data, downloads, unlicensed material or a reserved evaluation set. Resume from the latest safe checkpoint after interruption.

## Evidence check

Use your own implementation and tests. Emit the following two small files automatically alongside your results in research/NAME. Adapters are fine. No changes to the shared checker. One command should regenerate both files on a clean checkout. Keep compact evidence and its generating code.

- **coverage.jsonl** gives one record per catalog key, assigned to its first batch (the catalog's stage). Use the primary key, a meaningful family and one representative result actually produced. For COMPOSE use a learner-facing sentence with a real target. For REUSE give the sense-specific assertion. For TUTOR show an actual next action on that target with its context. A record may instead give a skip reason. Avoid namespacing duplicates with IDs. Preserve full per-family evidence separately. Example format only

```json
{"key":"[\"las botas\",\"les bottes\"]","batch":5,"family":"reflexive plan","output":"Me voy a poner las botas."}
{"key":"[\"el vendedor\",\"le vendeur\"]","batch":5,"skip":"no supported task yet"}
```

- **observations.json** maps each id in your regressions.json to the same fields shown under expected, with the values actually observed. Use JSON null for unknown. For example, `{"bypass":{"meaning":"yes","target_ir_a":false}}` is one COMPOSE record. Feed the task and input to the system. Keep the expected fields and test IDs away from predictions. Do not hand-fill results. For scenario cases drive the policy through the described events. Record traces that allow a reviewer to verify your mapping. Public examples are regressions. Add independent, withheld variations that defeat literal patches.

Run `python3 -B research/scale/depth.py NAME`. The checker counts structurally distinct candidate outputs, not verified successes. It cannot certify correctness, quality, originality, generalization, cost, or how a result was produced. It cannot control Goal mode.

- Exit 2 means incomplete or malformed evidence. Repair the run.
- Exit 1 marks concerns to investigate. Initial warning levels are 1,000 distinct candidate keys, 32 contributing topics, three families and half the new keys in each reserved batch. They are diagnostic tripwires. They are neither success quotas nor requirements to invent unsupported exercises. A real limitation can justify a smaller useful component. Check missing groups, repetitions, abstentions and regression differences individually. Never lower a safety standard to increase the count.
- Exit 0 means ready for independent inspection. Inspect a stratified sample yourself too. Check useful coverage by skill and topic, failure rates, unexpected answers and work per useful outcome against the baseline. Protect an otherwise good system from rejection over a funny but grammatical sentence.

## Exit decision

Before finishing, ask **what is the most valuable experiment or improvement I would make if the learner said “keep going”?** If it is feasible, within scope and materially addresses an unresolved goal, do it now. Stop when the build and review demonstrate the stated outcome, including a credible cheap expansion. A working subsystem with an unsolved bottleneck is partial. If progress is genuinely blocked, name the specific dependency or measured limit, show the strongest alternatives actually tried, preserve the useful fallback and leave a precise restart. Separate an exhausted resource budget from evidence about feasibility. Do not idle or rerun identical work to fill time.
