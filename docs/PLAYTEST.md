# Simulated learner review

## Independent visual review

Use [R252](VISUAL-QA.md) to capture the candidate. The coordinator keeps the route, flags, previous critique and expected controls out of the initial brief. When permitted, use a fresh reviewer. Choose the relevant roles, rather than running four reviews on every edit. Ask for the first intended tap, what happens next, any wrong turn and a simpler alternative. A static gallery supports a first-impression review. Verify interactions in an isolated live test before reporting behavior.

| Perspective | Blind task |
|---|---|
| First visit | A friend sent this link. Try Spanish and decide whether to save progress. |
| Tired returning learner | You have ten minutes. Learn something new and leave your previous lesson intact. |
| Experienced learner | Skip familiar colours except purple. Practise the rest from memory and return. |
| Designer | Identify the primary action, progress meaning, competing elements and likely wrong first tap. |

Give the reviewer only a task and the numbered `--blind` sheet first. For substantial work, let them try one unprompted variation, then compare the affected surfaces side by side. Useful pairs include quiz and typed recall, today and overdue, or a real typo and a different valid word. Verify disputed outcomes through the UI and the saved result after reopening. See the [1.92.1 comparison](BLIND-REVIEW.md).

Record results as observations, separate from hypotheses. Include an easy step, up to three issues and what changed after verification. Capture which alternatives were rejected. Never label a self-check independent.

**1.76.0** · [Independent learner review and temporary import](CURRICULUM-PLACEMENT.md#review-of-this-release). Kept a short menu progression and placed individual object pronouns immediately before combining them.

**1.75.0** · [Independent learner simulation and phone screenshots](TOUR.md#what-we-checked). Verified the first earned souvenir in Mots and addressed a 320 px overlap. Check real device comfort separately.

**1.74.0** · [Three independent beginner simulations](GRAMMAR-PATH.md#independent-simulated-learners) prompted fixes to search, grammar discovery, map return and teaching the plural of estar. Human follow-up concerns later recall and accepted replies.

## 1.62.0 · ordinary learner routes

- **Start with one familiar word.** An empty profile tries *llegar / llevar*. On a profile with both seen, the next group included *llamar*. At 320 px, the French explanations fit and the next recall opened after one wrong and one correct choice. Automatic candidate selection initially surfaced *viajar / viajaré / viajaba*. The practice filter now rejects conjugated cards.
- **Finish a topic.** In a separate 412 px profile with all but one subject pronoun self-marked as mastered, select pronouns and questions. The quiz had one target. The result offered *Suite · Poser des questions* and started the selected topic. Back kept the suggestion, and Escape from guided practice went straight to Mots.
- **Wait to review.** After two direct productions of *rojo* and one correct use in dialogue, a one-word review drew missed *verde*. A correct choice led to one recall. This exercises scheduling, without establishing that a learner will remember the word in three days.
- **Physical follow-up.** Listen for music gaps around the microphone on Android. Check whether the suggested groups are useful and whether the pace feels right with real history.

Run alongside functional QA after a meaningful change to the learner experience. Assign one or two **goals**, a candidate build and a starting state. Do not supply the route, expected button labels or the proposed fix. Keep the test isolated from real saves. Use a fresh local browser profile. Seed only synthetic state when testing a returning learner.

Read [confirmed preferences](LEARNER.md). Choose one plausible gap to explore. For example, a French speaker may know a word's meaning but have trouble producing its past form, or may want to invite someone to run without knowing the word for knee. These are test conditions, never new claims about the learner.

1. Try the goal on a phone-size viewport using visible controls before inspecting code. Include an interruption, mistake or return visit. If UI testing is unavailable, explicitly label the exercise a desk review.
2. Report at most three findings. For each, separate the observed steps and outcome from the suspected confusion. Include build, device size, any mock, severity and the shortest reproduction. Mention an easy or successful step too.
3. The lead reproduces functional defects, adds checks and retests. Use reversible improvements for clear friction consistent with the brief. Put uncertain ideas in the backlog as hypotheses. Discard conflicting suggestions and respect the learner's stated preference. Never equate simulation with human validation, learning gains, real speech quality or aesthetic approval.

## 1.52.0 · two airport reports

Fresh 360 and 412 px Chromium profiles, automatic sound and microphone off. Open the map stop and type a loss or theft report. *Presentar una denuncia* reached the theft branch. A separate check exposed a blocker for *mochila* in the complete reply despite accepting it alone. After the fix, both *Me robaron la mochila* and *Perdí la mochila* prompted a question about the location and retained the correct bag. The [regression](../tests/import-check.test.mjs) also checks the opposite intent and the wallet.

One minor issue remains for review. The location prompt can show *les toilettes* and *aux toilettes* together. They teach different spans, but both hints may be unnecessary on a small screen. This was a scripted interaction, with no learner rating or live microphone.

## 1.49.1 · simulated offline return

In fresh touch Chromium at 320 × 690, save three meanings of *mango*, star the handle and reopen offline. The three records and one star persisted. Saving both grammatical classes of *abisinio* also survived a reload. The last of eight *bajo* options was reachable. At 412 × 915 the same mango flow and the failed-import retry are now automated in [mobile QA](../scripts/smoke.py). Storage quota was simulated. The test did not use a phone or a learner profile.

## Vuelta 1.39.0 · learner check on the installed app

Proposed phone test, separate from the simulated runs below. Feedback can be a voice note with a test number, a colour and a few words about the sticking point. Green means worth doing again, yellow means useful with friction, red means blocked or little learning. Skip any unavailable step. A wrong Spanish answer can still be a green test.

1. **Find a goal.** Take 30 seconds on Accueil to find a way to arrange a second outing with someone. Note the first tap or where choosing gets difficult.
2. **Turn words into a plan.** On the yellow card use the sliders → Un café à deux → Prévoir la suite. Scan the compact words if offered. Choose De mémoire, finish one scene aloud, then try Autrement. Which words came back in a whole reply? If the app rejects it, distinguish the transcript from the intended sentence.
3. **Use a verb.** Verbes → Passé terminé → Réguliers → -AR → Pratiquer. Try five prompts aloud. Close the app and say what you did yesterday with one of the verbs. Distinguish a missing word, an ending, sentence order and speech recognition.
4. **Remember tomorrow.** Before opening Ruleta, invite someone for a different activity on a different day. Then try the ↻ exchange if offered. Note what came back independently and what needed help.
5. **Optional vocabulary check.** Try Mots for five prompts, then the chart beside Mes mots → + 5 mots if available. Check whether familiar words leave choices quickly enough and whether fresh words get enough support.

Prioritize fixes using the first real obstacle. If the learner can produce a new reply and use the verb unaided but runs out of useful words, expand those word families and topics next. If the same words only work on screen, improve the transition to unaided recall first.

## Vuelta 1.39.0 · return visits

1. Two simulated phone learners tried the previous build using isolated Chromium profiles. A learner targeting Prévoir la suite needed 12 skips. A runner gave a natural order with *hoy* at the end. It failed the old comparison. Fixes include direct jumps and scoped word-order variants. Repaired phrases now have a separate pending count from historical misses.
2. In the updated 390 × 844 café flow the learner found the scene directly and resumed the same prompt with help status after a vocabulary detour. A new open invitation rejected *¿Hacemos una caminata la próxima semana?* and the last scene appeared to finish a whole session. Added open templates across all nine scenes and a completed-scene count.
3. At 412 × 915 a fresh learner tried the new café invitation. *¿Hacemos una caminata la próxima semana?* passed. The summary counted one finished scene and eight skipped questions. Reload led to the suggested Trouver une table. Regression checks vary both slots, require the intended details, and reject negated or changed plans. A 360 × 780 simulated date change exercises the home retry, interruption, helped attempt and subsequent independent recall. Test real retention, dictation and audio focus separately.

## Rumba 1.38.0 · three passes

1. Independent simulated learners on Pista tried a later verb lesson, a running invitation and a rule transfer. The grammar path blocked later starts, a natural day-first invitation was rejected and a missed adverb led to unrelated nouns. Keep the verb sheet, timed band and optional assistance.
2. On the revised 390 px home, independent testers found two full café answers, a different session, Cali and a resumed order. A short *¡Qué alivio!* was rejected for missing *Ay*. The order label wrapped onto one stray letter and the existing speaking bookmark was hard to discover. Accept the shorter reaction in the shared template, adapt the layout and mark a pending speaking turn.
3. Recheck the three-scene session with typed answers, including a hint across reload, a direct jump to sentences and an optional Sprint. Verify the short reaction, narrow controls, open grammar stops, backup, transfer and the vocabulary offered after a rule. The tests cover browser behavior. Delayed recall, real phone audio and learner preference remain open.

## Rotación 1.24.0 · simulated learner regression

- Save something heard locally and practise it later. In a fresh Chromium profile at 390×844, imported *hervir*, saved an expression, reloaded and found the expression through global search. The type list opened and Libre Mix presented the French cue. Earlier checks had exposed a lesson-only search destination and a missed first turn. Both have regression checks in `scripts/smoke.py`.
- Drill only my imported verbs. After setting Mon carnet and reloading, the first spin offered *hervir* and the table displayed *bouillir*. Searching *conversation nombres* opened a choice of two set counts. These checks used the staged preview. They establish navigation and content only. Physical phone sound balance and permission timing remain open.
