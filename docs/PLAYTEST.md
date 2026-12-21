# Simulated learner review

Run alongside functional QA after a meaningful change to the learner experience. Assign one or two **goals**, a candidate build and a starting state. Do not supply the route, expected button labels or the proposed fix. Keep the test isolated from real saves. Use a fresh local browser profile. Seed only synthetic state when testing a returning learner.

Read [confirmed preferences](LEARNER.md). Choose one plausible gap to explore. For example, a French speaker may know a word's meaning but have trouble producing its past form, or may want to invite someone to run without knowing the word for knee. These are test conditions, never new claims about the learner.

1. Try the goal on a phone-size viewport using visible controls before inspecting code. Include an interruption, mistake or return visit. If UI testing is unavailable, explicitly label the exercise a desk review.
2. Report at most three findings. For each, separate the observed steps and outcome from the suspected confusion. Include build, device size, any mock, severity and the shortest reproduction. Mention an easy or successful step too.
3. The lead reproduces functional defects, adds checks and retests. Use reversible improvements for clear friction consistent with the brief. Put uncertain ideas in the backlog as hypotheses. Discard conflicting suggestions and respect the learner's stated preference. Never equate simulation with human validation, learning gains, real speech quality or aesthetic approval.

## Rumba 1.38.0 · three passes

1. Independent simulated learners on Pista tried a later verb lesson, a running invitation and a rule transfer. The grammar path blocked later starts, a natural day-first invitation was rejected and a missed adverb led to unrelated nouns. Keep the verb sheet, timed band and optional assistance.
2. On the revised 390 px home, independent testers found two full café answers, a different session, Cali and a resumed order. A short *¡Qué alivio!* was rejected for missing *Ay*. The order label wrapped onto one stray letter and the existing speaking bookmark was hard to discover. Accept the shorter reaction in the shared template, adapt the layout and mark a pending speaking turn.
3. Recheck the three-scene session with typed answers, including a hint across reload, a direct jump to sentences and an optional Sprint. Verify the short reaction, narrow controls, open grammar stops, backup, transfer and the vocabulary offered after a rule. The tests cover browser behavior. Delayed recall, real phone audio and learner preference remain open.

## Rotación 1.24.0 · simulated learner regression

- Save something heard locally and practise it later. In a fresh Chromium profile at 390×844, imported *hervir*, saved an expression, reloaded and found the expression through global search. The type list opened and Libre Mix presented the French cue. Earlier checks had exposed a lesson-only search destination and a missed first turn. Both have regression checks in `scripts/smoke.py`.
- Drill only my imported verbs. After setting Mon carnet and reloading, the first spin offered *hervir* and the table displayed *bouillir*. Searching *conversation nombres* opened a choice of two set counts. These checks used the staged preview. They establish navigation and content only. Physical phone sound balance and permission timing remain open.
