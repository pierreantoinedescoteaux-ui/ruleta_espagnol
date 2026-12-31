# Wave 3 · Can one learner keep going?

**The outcome** — Open Ruleta offline, press Continue, learn something useful, put it together with familiar Spanish, make a plausible error, recover, return another day and use it with a different partner with less help. A chosen drill stays available. The next successful Continue introduces something new. Deliver an inspectable, playable experiment and show where this chain still breaks.

**Keep the evidence. Challenge the implementation.** The previous code is a working comparison. Replace any part, even the entire method in your area, if a fair test justifies it. A simpler alternative that works better wins. A careful negative result can retire a costly direction. No goal has to validate the coordinator's hypothesis.

## Start or resume

[Copy one short goal](GOALS.md) · [Independent TUTOR review](TUTOR-REVIEW.md) · [Learning principles](../../docs/LEARNING-DESIGN.md#north-star) · [Existing evidence and Claude](EVIDENCE.md) · [Coordinator and next wave](COORDINATE.md)

| Goal | Branch, separate checkout per chat | Only write under | Deliver |
|---|---|---|---|
| [INTEGRATE](INTEGRATE.md) | research/w3-INTEGRATE | research/INTEGRATE/ | Playable offline journey, measured with and without the new parts |
| [REUSE](REUSE.md) | research/w3-REUSE | research/REUSE/ | Reliable meaning and relationship proposals at a known review cost |
| [COMPOSE](COMPOSE.md) | research/w3-COMPOSE | research/COMPOSE/ | Variable bilingual tasks, quality decisions and fair answer evidence |
| [TUTOR](TUTOR.md) | research/w3-TUTOR | research/TUTOR/ | Continuous progression, repair and delayed reuse across sessions |

This branch supersedes old local-only, Build 2 and completed assignment instructions for these four goals. Read your linked brief, prior result and relevant area guidance. INTEGRATE is the active builder for coordination area X. CONNECT remains the diagnostic. COURSE is running independently on research/CLAUDE-COURSE-A. Its existing contract stays intact. Never reuse a previous completion as the current goal.

**First minute.** State the role, branch and learner outcome from the actual prompt. If the thread title, active goal or checkout suggests a different role, resolve that conflict before research. The old transfer-A branches are evidence only. The [four TUTOR efforts](TUTOR-REVIEW.md) are inputs for evaluation, never an instruction to switch roles.

1. Verify the origin is `pierreantoinedescoteaux-ui/ruleta_espagnol`. Fetch the named branch and `research/waves`. Use a clean dedicated checkout on the named local branch. Preserve older and unfinished work, including unpublished commits. No resets, force pushes or switching a shared worktree. For optional independent challengers use the branch and folder in their brief.
2. **New assignment** — before long work run `python3 -B research/waves/session.py claim ROLE` from the root, substituting the uppercase role. This publishes one empty commit. Immediately report the confirmed role, branch and run ID in chat. Only proceed after remote confirmation. If occupied, wrong or unverified, stop this launch and report the conflict. Never copy another run ID to bypass a refusal. A repeated paste must cost seconds, not another experiment.
3. **Continue the same run** — use `python3 -B research/waves/session.py start ROLE --run ID` with the ID from this assignment. No new claim. Read the last checkpoint and inspect newer local drafts before continuing. A replacement writer needs an explicit handoff after the first writer stops. A lost confirmation can be recovered by matching the attempted commit and ID to the remote history. Never infer abandonment from age. Preserve unpushed work separately if a branch moved.
4. **Coordinator** — `python3 -B research/waves/session.py board` reads published reservations and checkpoints. A claim signals ownership only. It supplies no learning evidence and does not indicate live activity. IDs are public labels, not credentials. Checks coordinate participating writers, not unrelated chats that ignore this workflow. Pin a baseline while other chats work. Inspect sibling code in detached worktrees.

## How to decide what to build

The learner outcome and the evidence for it matter. Approach, tools, tests and intermediate designs are yours. Examples illustrate risks. Replace any suggested test with a stronger fair comparison and explain the change. Start from the result a learner needs, make the riskiest assumption executable, and leave a working improvement or a reproducible boundary that changes the next decision.

- Work backwards. Name the learner outcome, what must be true, the riskiest assumption and a result that would change your mind. Pick the shortest runnable experiment that can distinguish plausible approaches. Fix the largest *observed* obstacle to the whole outcome. Keep going after an unsuccessful trial while a materially different route is feasible. Test working libraries, data, hybrid approaches or simpler methods. No attempt quota or reward for runtime.
- Save first-pass inputs, cost and failures before tuning. All prior catalog stages, published examples and the six external topics are exposed. Use these for regression. After freezing a commit, obtain new whole situations, multiple senses and adversarial replies independently. Keep raw labels apart from the predictor. If true separation is impossible, call it exploratory. Compare on identical targets, constraints, seeds and review budgets. Test a competing mechanism and removal of the supposed improvement. Track overfitting, missing answers, silent fallbacks, rejected valid variants and abstention.
- Run the cheap inventory on the full 2,520 entries where relevant. Sample human-readable results across topics and hard cases, including drops. Separate new topic, new construction and their combination. Count usable decisions, distinct contexts and coverage relative to all eligible requests. Report rejected and skipped results, review and repair minutes, model or data setup, offline size and latency separately. A high pass rate by refusing hard cases or repeating easy material is a regression. Inspect the worst subgroup. Scale evidence for sequencing comes from many histories, not sentence counts.
- A surprising, grammatical, meaning-preserving sentence is fine. Flag stylistic oddity separately from wrong meaning, malformed Spanish, mistranslation and incorrect feedback. Preserve a reproducible synthetic case when something goes wrong. A small error rate may justify a drafting tool. An uncertain answer should prompt clarification, never unsupported mastery or a penalty. Validate with fresh review where available and say who judged what.
- Reuse the [existing adapters](../scale/TRANSFER.md#runnable-common-experiment) for comparisons. Preserve a compatibility path or supply a local adapter. If a cross-area change would help, demonstrate it under your own folder with a versioned example and fallback, then offer the change to X. The historical evaluator stays fixed. Never teach to its answer key.

## Publish small recoverable checkpoints

Work on this research branch only. No release, production data, paid services or secrets. Commit an initial hypothesis and working baseline early, then save at each meaningful milestone, before long runs and before exhausting a budget. No paperwork per edit. A local commit is not a remote checkpoint. If interrupted, the last successful push is recoverable. During long tests work on another independent part when useful. Use the least expensive test capable of changing the decision.

Update one small file, `wave-3.json` in your assigned folder, in each checkpoint commit. Copy the real base hash printed by claim or start. Example for REUSE:

```json
{
  "wave": 3, "owner": "REUSE", "base": "<40-character base SHA>",
  "state": "partial", "inputs": {},
  "finding": "Initial hypothesis and current observation",
  "limit": "A concrete counterexample or untested assumption",
  "next": "Exact next action, including how to resume any interrupted run"
}
```

States are **partial**, **blocked**, **negative** or **candidate**. Use blocked only after advancing all independent work. For negative or candidate add `proof` (path to a new or changed small text report under your folder) and `replay` (the exact reproduction command). Show baseline, strongest alternative, costs, a failure and what changed for a learner. Pin every other wave branch actually consumed in `inputs` by role and full commit SHA. For an INTEGRATE candidate include all three, using the wave base SHA for unchanged engines. Record external inputs and versions in the report. Never invent a missing result. A newer sibling triggers revalidation of the combined claim, not erasure of earlier progress.

Review staged paths and data rights, commit only your files, run `python3 -B research/waves/session.py check ROLE --run ID`, push normally to your named branch and compare your local HEAD with `git ls-remote origin refs/heads/BRANCH` using its full branch name. Run board again. If a dependency advanced, keep the checkpoint with its original pins and reconcile in the next run. If push fails, inspect the divergence, preserve a local patch and report what is still local. Never describe a local patch as published.

**Finish with** a playable or runnable artifact, what changed vs baseline, the strongest failure, measured cost, exact published commit, remaining dependency and the next best test. A candidate is a proposal. Only a separate coordinator replay can adopt it. If the requested outcome already holds, test the weakest unresolved assumption before adding more machinery.
