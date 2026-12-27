# From a first answer to a useful next lesson

## Plan · 1.70.0

1. Inspect A1 and A2 gaps and the next B1 steps against the existing scope and independent references. Fill high-value gaps in actual units and check the practice path. Keep evidence of missing material explicit.
2. Exercise the actual lesson and review engines across many sessions with fixed clocks, choices and errors. Compare 1.69.0 with the same candidates, preferences and response policies after each change. Protect recall, personal checks, small decks and mistakes without recommending a completed item indefinitely.
3. Diagnose errors in a sentence separately from the current target. Test a wrong verb, a wrong form, a valid alternative and ambiguous language. Keep the feedback and next practice tied to the evidence.
4. Independently challenge the draft, inspect narrow mobile use and run the whole release suite. Confirm saved progress and offline use on upgrade. Treat retention, enjoyment and hardware speech as separate observations.

## Results on two independent word sets

The old and new engines each ran 826 scripted sessions or drills, including the single-question verb probes. 1.69.0 served 7,852 prompts and 1.70.0 served 8,038. The learner can end a round early when all of its useful work is done. The table reports the first set followed by the held-out set in parentheses.

| Scenario and measure | 1.69.0 | 1.70.0 |
|---|---:|---:|
| Four recurring misses, new meanings encountered in 60 lessons | 60 (60) | 177 (177) |
| Same scenario, first exposures per 100 prompts | 7.7 (7.7) | 20.2 (19.9) |
| Same scenario, prompts spent on the four difficult words | 540 of 780 (540 of 779) | 189 of 876 (189 of 891) |
| Fast correct learner, distinct meanings produced | 216 (211) | 216 (211) |
| Returning learner, paused words shown from 90 double checks | 0 (0) | 0 (0) |
| Daily reviewer, early prompts for recalled words with other work due | 59 (65) | 0 (0) |
| Daily reviewer, longest consecutive wait for a due meaning, sessions | 29 (28) | 7 (7) |
| Every fourth day with mistakes, longest wait, sessions | 42 (35) | 10 (10) |
| Every fourth day, average number still due after a round | 63.9 (65.1) | 65.4 (65.9) |

**Tradeoff.** This prioritizes how long the oldest word waits. In the overloaded intermittent scenario, the outstanding queue averaged about one extra word, and the number of distinct start-of-round due items directly served across 60 sessions went from 827 to 764 (821 to 771). Some turns went to retries and words that were new at the start of the round. A learner with 120 active items and only 15 questions every four days can still build a backlog. Keep opportunities for real repairs. Do not increase the session cap automatically.

**A path check outside the mixed deck.** The reviewer reproduced a case in which *yo* was the last difficult item in the first pronoun tier. After placing the other words, six consecutive short visits yielded 18 prompts about *yo* and no new words. With the same response policy, Mots offered 17 different new meanings and three prompts about *yo* over 71 prompts. This test used the actual Mots shelves. The first two tables of results in the [curriculum report](CONVERSATION-BRIDGE.md) measure vocabulary availability separately.

**Diagnosis controls.** Answering with a different verb at the requested tense and person flagged one lexical target over 60 probes and left all form grades unchanged. Using the wrong person of the same verb targeted ten forms across two tenses and never lowered the vocabulary score. These controls already passed before the change. The [new sentence and dialogue checks](DIAGNOSIS.md) isolate the additional behavior.

## What changed in practice

- When other work is available, a group of four can take one persistent repair alongside recent mistakes, interrupted work and fresh vocabulary. Rotate difficult targets by last attempt. If the entire selection is difficult, use the remaining slots for repairs.
- After two misses, a stalled tier can yield to another for ten minutes. Keep explicit retry and filtered themes available. Honour the learner's chosen threshold for returning to multiple choice independently.
- In guided and adaptive vocabulary review, handle mistakes first and use the earlier deadline to order due words. Keep an occasional easier recall during a block of misses. An independent answer soon after a hint clears the miss while preserving the scheduled interval.

## Reproduce

Run `python3 -B scripts/compare-learners.py 45103f9` from this checkout with the trusted 1.69.0 commit in local history. The [runner](../scripts/compare-learners.py) exports its JS into an isolated folder, executes the same [policies](../scripts/learner-trials.mjs) on both versions and prints two JSON lines. It deletes temporary decks on exit. Use `node --test tests/learner-trials.test.mjs` for fast boundary checks.

- Use two disjoint 256-meaning selections from the old path, at offsets 0 and 512, with seeds 47 and 921. Keep the same keys on the new build. These controlled selections exercise the shared planner. Ordinary Mots stays within a theme. The separate pronoun path and the two verb controls use the same scenarios on both runs.
- For the first three policies, reopen a lesson every day, stop at the end of the deck or 60 sessions, and cap each session at 15 answers. The difficult profile always recognizes four specific words but consistently fails to produce them. Other responses use the expected answer. A returning learner pauses 90 mastered words. The pronoun path reopens Mots every 90 seconds for six visits.
- Review 120 meanings, 80 already recalled once the previous day, for 60 sessions. Answer correctly each day, or visit every fourth day with a wrong attempt every seventh turn. Track words that remain eligible and due across sessions. A word can be retired by another sentence. Count it as waiting only while still eligible.
- Each verb policy issues one French-to-Spanish probe per visit. Alternate present and preterite across five persons. Compare *llegar* with *llevar* or use a different person of *llegar*.
- The tests measure software behavior under explicit assumptions. Simulated successful production cannot establish retention, learning speed, comfort or real-world proficiency. No learner records are used.

[Release check and recovery notes](DELIVERY.md#rumbo--1700) · [What to try](REVIEW.md#practice-and-feedback--1700)
