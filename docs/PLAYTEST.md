# Simulated learner review

Run alongside functional QA after a meaningful change to the learner experience. Assign one or two **goals**, a candidate build and a starting state. Do not supply the route, expected button labels or the proposed fix. Keep the test isolated from real saves. Use a fresh local browser profile. Seed only synthetic state when testing a returning learner.

Read [confirmed preferences](LEARNER.md). Choose one plausible gap to explore. For example, a French speaker may know a word's meaning but have trouble producing its past form, or may want to invite someone to run without knowing the word for knee. These are test conditions, never new claims about the learner.

1. Try the goal on a phone-size viewport using visible controls before inspecting code. Include an interruption, mistake or return visit. If UI testing is unavailable, explicitly label the exercise a desk review.
2. Report at most three findings. For each, separate the observed steps and outcome from the suspected confusion. Include build, device size, any mock, severity and the shortest reproduction. Mention an easy or successful step too.
3. The lead reproduces functional defects, adds checks and retests. Use reversible improvements for clear friction consistent with the brief. Put uncertain ideas in the backlog as hypotheses. Discard conflicting suggestions and respect the learner's stated preference. Never equate simulation with human validation, learning gains, real speech quality or aesthetic approval.

## Rotación 1.24.0 · simulated learner regression

- Save something heard locally and practise it later. In a fresh Chromium profile at 390×844, imported *hervir*, saved an expression, reloaded and found the expression through global search. The type list opened and Libre Mix presented the French cue. Earlier checks had exposed a lesson-only search destination and a missed first turn. Both have regression checks in `scripts/smoke.py`.
- Drill only my imported verbs. After setting Mon carnet and reloading, the first spin offered *hervir* and the table displayed *bouillir*. Searching *conversation nombres* opened a choice of two set counts. These checks used the staged preview. They establish navigation and content only. Physical phone sound balance and permission timing remain open.
