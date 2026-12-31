# X · Coordinator for shared journeys

One lead connects the areas when work crosses boundaries. For a small fix the area owner does this directly. X is a responsibility, not an eighth product department or an agent that has to run continuously.

## Principles

- Begin with the learner's intent, destination, next action, Back and saved effect. Find the existing outcome and shared mechanism. Group changes that solve the same problem. Give one person responsibility for integration.
- Name the leading area, other affected areas and a single writer per shared file. Use a common starting commit and separate worktrees when parallel. Use small contracts and examples. Keep one record of status. Preserve disagreements, failures and evidence.
- Distinguish a design decision, a local prototype, a release, real-device evidence and learner approval. A positive test in one area cannot close the entire journey.

## Evidence and gaps

R84–90 track the shared workflow. R260 and UX10 exposed a wrong primary tap despite a working neighboring button. R265 and UX25 show that navigation and earning the day are separate. The research prototypes still lack evidence for a fully integrated learner journey. R272 protects against redesigning dependent screens too early.

## Dependencies

1. For each outcome state the required input, who supplies it, a concrete example, the decision blocked and the proof that releases it. If independent work remains, use a fixture and label its limits. Never wait on a whole team for one field.
2. At handoff reconcile versions, competing edits, assumptions, fallback behavior and the next test. Only the coordinator merges approved work and updates shared logs. Never claim a dependency is ready from an absent response or a simulated success.
3. Before closing, rerun with real outputs across areas. Exercise a second entry, an error and recovery, saved state after reload and relevant offline behavior. Report remaining gaps. Roll back a change if it loses state, gives false credit or breaks an established path.

## Start here

[Product plan](../PRODUCT-PLAN.md) · [Areas and handoffs](README.md) · [Architecture](../ARCHITECTURE.md) · [Integration checks](../INTEGRATION.md) · [Testing](../TESTING.md) · [Research Goals](../RESEARCH-GOALS.md)

Run `python3 -B scripts/areas.py R260` and `python3 -B scripts/areas.py UX25` for a worked comparison. Use the affected tests first and follow the repository release workflow once per integrated delivery. CONNECT evaluates experimental work only. It gives no permission to merge or deploy.

## Routing feedback

Own intake for any message that crosses areas. Look up the learner need and adjacent settings before assigning an ID. Record each independent need once in REVIEW, link it to the roadmap and backlog, and add its lead and consumers in data/areas.txt. Give each lead a concrete question and evidence to return. Update shared status from verified work. An isolated chat proposes changes in its report. Use the latest common commit or supplied patches. Separate chats are not a shared message queue.

R278 is about willingness to speak, even with a working microphone. F owns the common choice, G enforces it on start and resume, C provides a non-speaking attempt, D preserves the correct evidence and E checks the plan. R279 is about recovery from difficult recall. D owns support timing, C supplies a meaningful alternative, F preserves control and E checks credit. Test both options together and separately, with a skilled learner who simply wants quiet and a struggling learner who still wants to speak.
