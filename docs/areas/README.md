# One product, seven areas

Read the [north star](../LEARNING-DESIGN.md#north-star) and the relevant guide. Each guide is a living brief with principles, existing behavior, past mistakes, dependencies and a first check. The [architecture](../ARCHITECTURE.md#independent-work-across-ruleta) explains how the pieces fit. A lead owns the outcome and its handoff. The existing engineer, pedagogue, researcher, designer, artist, QA and learner roles are ways to contribute within any area. Keep a blind reviewer free of these briefs until after the first attempt. Area boundaries do not forbid a shared fix.

| Area | Decision | Examples and current questions |
|---|---|---|
| [A · Language](A.md) | What does this mean and where does it apply? | R105, R113, R273 · Can we discover reusable relationships? |
| [B · Course](B.md) | What should unlock next in the curriculum? | R112, R209–210 · Useful milestones and frequency |
| [C · Practice](C.md) | How can the learner demonstrate it? | R244–245, R269, R275 · Varied replies and fair assessment |
| [D · Tutor](D.md) | What does this person need now? | R249, R270, R274, R277 · Memory and adaptive pacing |
| [E · Plan](E.md) | What is scheduled and what counts? | R227–229, R265, UX25 · Daily credit |
| [F · Experience](F.md) | How does the learner reach it and return? | R257–261, UX10, UX16 · Routes and usability |
| [G · Platform](G.md) | Will it work reliably and preserve data? | R219–224, R230, R247 · Offline, speech, recovery |
| [X · Coordination](X.md) | Does the entire journey work? | R84–90, R266 · Dependencies, verification and release |

## Use the existing records

Use `python3 -B scripts/areas.py E` for a short brief and open items. Add `--history` for all linked [requirements](../REVIEW.md), [features](../FEATURES.md), [UI rows](../UI-BOARD.md) and matching references in the [roadmap](../ROADMAP.md) and [backlog](../BACKLOG.md). Add `--notes` for the full matching passages including [learner decisions](../LEARNER.md). The lookup uses explicit IDs, ranges and small invisible annotations on historical passages without reliable IDs. For new material, prefer the existing requirement ID or add a trailing HTML comment such as `<!-- areas EF -->` for a standalone decision. Search the originals for anything untagged. These tags add context and never change ownership or status.

The letter is a work area. A letter followed by digits is an existing outcome. For example, A01 is the Home feature, owned by F.

Use an ID such as `R260` for the current requirement, code areas, linked tests and available evidence, or `UX25` for its current board row. The short list filters by recorded status. Live items can still have device checks or new reports. Check [test status](../TEST-STATUS.md) before declaring success.

[Area assignments](../../data/areas.txt) keep one row per ID. First letter leads, remaining letters identify consumers to check. These are starting points based on the present requirements. Trace actual consumers, including new dependencies. When adding an outcome, assign the letters once and run `python3 -B scripts/areas.py --check`. Update a guide when a principle, shared interface or failure lesson changes. Keep status, test results and history in the original records. Do not copy chronological logs into guides.

## Coordinating without waiting on everything

**Example · earning a scheduled lesson.** E leads R265. B supplies a stable unit and tier. C reports practice completion and any supplied help. D records one attempt and distinguishes independent evidence. E maps work to a scheduled day. F opens the named unit and returns to the selected date. G verifies the result survives reload and offline recovery. X tests the whole route. A becomes involved if meanings or their keys change.

While credit rules are unsettled, E can test sample events, F can fix Back and G can test recovery. Hold the real credit change. Label its dependency as “E needs the qualifying unit event from C and D and a decision on partial work before awarding a day.” Verify early, late, repeated and incomplete attempts. A tap alone must earn nothing.

## Assigning a Goal

Run `python3 -B scripts/areas.py COMPOSE` or substitute REUSE, COURSE, TUTOR or CONNECT. [Research instructions](../RESEARCH-GOALS.md) still determine scope. For a new assignment give the agent a concrete outcome, area or ID, expected evidence, allowed changes and stop condition. CONNECT also lists local research reports and flags missing ones. A file still needs review and reproduction. The script supplies context. It does not start agents, monitor other chats, merge changes or infer that another branch is ready.

For an independent chat, keep a short handoff with the starting commit, decision and inputs, result and counterexample, reproduction command, changed paths, outstanding dependency and next action. Use the assigned work folder for experimental reports. The coordinator folds verified findings into the right guide and shared records at integration. Repository evidence survives a change of chat or agent.

### Example for a new area Goal

The five existing research prompts still work. For another outcome use a brief like this, replacing the ID and the desired result.

> Own R265 as an investigation. Start with AGENTS.md and run `python3 -B scripts/areas.py R265`. Read the lead guide and the dependency sections for affected areas. Trace how a real unit completion could count toward a scheduled day. Use synthetic events to compare partial, early and overdue work against current behavior. Preserve independent checks. Verify the same outcome through Home and calendar. Return the proposed credit rule, counterexamples, tests, unresolved decision and files each area would need to change. Leave live credit and shared records untouched.

### Optional coordinator prompt for a new batch

> Coordinate the feedback I attach as one product delivery. Read AGENTS.md and docs/areas/X.md. Run `python3 -B scripts/areas.py X`. Reconcile each request with existing outcomes and the UI board. Group by learner journey. For each group name one lead, affected areas, shared files, what can start now, which decision must wait for which evidence, and how to verify the entire outcome including Back and credit. Give me self-contained briefs only where separate work adds value. Flag consequential open choices with a recommendation. Keep this pass to planning. Do not start agents, merge, deploy or assume the other chats can see each other's branches.

### Coordinator at the beginning and end

Before parallel work, have one lead group requests by the learner's intended outcome, assign each shared file to one writer, choose a common starting commit and isolate experiments. Ask for help only on decisions that would change the result. When a required input is absent, identify exactly what cannot be verified and keep unrelated work moving.

At integration, reunite the returned commits or patches in an isolated checkout. Follow [X](X.md) and the CONNECT scope for research. A branch name alone is insufficient when another chat ran on a different machine. Preserve the result, counterexample and next uncertainty under the relevant brief or its linked research record. Put outstanding product work in the shared backlog with its original ID.
