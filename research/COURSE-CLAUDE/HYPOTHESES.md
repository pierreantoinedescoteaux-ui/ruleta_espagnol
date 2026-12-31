# Hypotheses, written before reading any Ruleta design or algorithm

Written 2026-12-31 before opening LEARNING-DESIGN, area B or any existing algorithm.
Only AGENTS.md (loaded automatically) and the three vocabulary CSVs had been seen. Left unedited afterwards;
what happened to each hypothesis is in README.md.

**What must be true for "Continue" to work.** The value of an item is not a property of the item. It is the number of
*messages* the learner cannot yet express that become expressible, given everything else they know, divided by effort.

- **H1. Knowledge combines with AND, not OR.** A message needs all of its parts. Frequency credits a word for sentences
  the learner still cannot say. Expect frequency to lose where topics are narrow or budgets small.
- **H2. One-step marginal gain will fail too.** With AND, most single items unlock nothing alone, so greedy is blind at
  the start (cold start). The fix must look ahead: buy bundles, or value an item by the state the learner will be in later.
- **H3. Several sentences carry the same message (OR above AND).** Estacionar/aparcar/parquear. Counting sentences
  inflates value. Value should be reach in *meaning* space: the learner's best available paraphrase of a message.
- **H4. Grammar must be bought once and reused.** Regular endings are one item for all verbs; irregular forms are extra
  items. Regular or not should be computed from data, and constructions (tener que + inf) mined, not listed.
- **H5. Effort differs and is partly predictable** from French similarity, length and irregularity. Real learner logs
  should be used to check this. Value/effort may matter less than people expect, because effort varies by perhaps 3x
  while value varies by 1000x.
- **H6. Interests are a re-weighting of messages, never of words.** Weighting messages pulls in the function words and
  verbs that an interest needs; weighting words only brings nouns.
- **H7. CEFR and frequency are priors for missing evidence, not objectives.**
- **H8. The gain over frequency will be modest for a generalist at large budgets** (everything converges on the core) and
  large for specialised learners, small budgets and learners with uneven prior knowledge.

**Approaches to compare:** random, frequency, frequency/effort, CEFR order, existing curriculum, one-step gain, bundle
greedy (buy the cheapest complete message with the widest reuse), horizon planning (choose the end state, then order it),
meaning-space reach.

**How I could fool myself:** optimising and scoring on the same corpus; same tagger errors on both sides; counting
near-identical sentences; choosing the effort model that suits the winner; simulated learners who obey my assumptions.
So: score on different corpora from the ones optimised on, count a message once, vary effort, and use real learner data
wherever it exists.
