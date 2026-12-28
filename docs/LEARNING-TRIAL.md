# R232 · Verb meanings after incidental exposure

**Decision.** Keep *correr* visible as seen after *Me gusta correr*. Offer it for learning in **Sens des verbes** until the learner actually works on the meaning or marks it known. Leave the conjugation grade alone. Keep a difficult word out of new introductions during its chosen break.

## What changed

In the local 1.84.0 baseline, reading four example lines reduced the learning pool from 236 verb meanings to 227 without a single attempt. Simulating a passing mention of every eligible verb emptied it. The revised selector keeps all 236 available in both cases. This uses existing content and does not award credit for hearing a word.

A second check caught a risk for returning learners. Previous versions could record successful production in the unit or exercise history alone. Those exact meanings stay out of new introductions. A subsequent lexical miss still triggers repair. A private card can keep its ID through an edit, so those old counters cannot settle its new meaning.

## Selection trial

For each synthetic profile, run 28 local days, restoring an exported profile after each practice day. Use 30 conjugable meanings, starting with the nine incidentally encountered in the four [regression examples](../tests/word-lesson.test.mjs), then fill in catalogue order from the verb picker. Each day take up to ten due reviews, then fill up to 15 total attempts with verb meaning practice. Count each distinct eligible meaning prompted at least once.

| Starting profile | Before | Revised |
| --- | ---: | ---: |
| Fresh, every answer right | 30/30 | 30/30 |
| Four examples, ten retired and five marked mastered | 6/15 | 15/15 |
| All 30 recognized by choice | 30/30 | 30/30 |
| One successful conjugation per verb, no meaning practice | 0/30 | 30/30 |
| Four examples, 14 days off after day one | 21/30 | 30/30 |
| Four examples, every third answer wrong | 21/30 | 30/30 |

No paused or retired meanings were forced in either run. This measures practice coverage. Human retention and the ideal spacing between sessions remain unmeasured.

## Repeat the checks

Run `node scripts/trial-learning.mjs` to reproduce the six profiles.

Run `node --test tests/word-lesson.test.mjs tests/memory.test.mjs tests/learner-trials.test.mjs`. The regressions cover passive mentions throughout the verb pool, a conjugation-only profile, a scheduled break, old records and repair after a lapse.

For a mobile smoke test, keep only *comer, beber, correr, llegar* eligible for verb study, hear them in examples, then reopen. Use **Mots → Autres options → Sens des verbes** and separately **Verbes → Sens des verbes**. Both should introduce the four together, open the quiz and leave conjugation scores untouched.
