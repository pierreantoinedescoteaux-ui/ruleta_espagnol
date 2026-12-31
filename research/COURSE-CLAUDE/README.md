# COURSE-CLAUDE · what should this learner study next?

An offline curriculum engine, the experiments behind it and what they do not prove. Branch `research/CLAUDE-COURSE-A`,
based on `research/waves` c276da4. Nothing outside this folder was changed. [Hypotheses written first](HYPOTHESES.md) ·
[What was frozen before the final test](FROZEN.md) · [Raw results](results/)

```sh
cd research/COURSE-CLAUDE
node next.mjs --lessons 8                                             # a complete beginner
node next.mjs --interest "Course à pied" --known "-ar|pres,theme-0,w0003" --entries 15
node next.mjs --json                                                  # for another system
node --test engine.test.mjs
```

## The answer

**What to teach next is decided mostly by two things: cutting Spanish into reusable pieces, and knowing what this person
wants to say. Clever ordering on top adds little.** I expected the combinatorial optimization to be the hard, valuable
part. Four different optimizers disagreed with me.

| Decision | Effect on held-out messages at 400 units of effort |
|---|---|
| Teach reusable pieces instead of word forms, same frequency rule | 3.2% → 7.2% of everyday messages |
| Reorder the course's own content, nothing added | 1.6% → 7.3% |
| Learn what an interest really needs, from one French phrase | 1.5% → 13.3% (assistant requests), 6.6% → 27.1% (travel) |
| Look ahead instead of taking the most frequent piece | 7.2% → 8.1%, and nothing by 1,600 units |

One unit of effort is one ordinary new word. A message counts only when every word, ending, irregular stem and
construction in one of its wordings has been taught. Variations in person, number, tense or function words count once.
**These are simulated learners. No human has learned anything from this engine yet.**

## How it works

1. **Messages, not words.** 260,000 French-Spanish subtitle pairs, evenly sampled from 41 million lines, stand for everyday needs.
2. **Reusable pieces, discovered.** Each sentence becomes a set of items: word, regular ending (learned once for all
   verbs), irregular stem (*teng-*), unpredictable form (*fue*), what a verb selects (*ir a*, *acordarse*, *gustar* +
   person), clause pattern, fixed expression. Regular endings come from paradigm tables by majority, selections from
   unusual frequency, expressions from French that does not match word for word. Nothing is listed per word or topic.
3. **Demand.** For an interest: 40% everyday + 60% its own messages, half mined from 17 million distinct subtitle lines,
   half imagined once by a free local 4B model. Mined lines must resemble imagined ones. This is preparation, not runtime.
4. **Ordering.** Each message splits its value among its missing pieces, times 0.4 for every *other* missing piece. That one
   dial contains both classic rules: 1 is frequency, near 0 is "what completes a sentence now". Similar messages lose
   half their value each time one becomes sayable.
5. **Lessons.** Up to three pieces near the top of the plan that complete a real sentence.
   A beginner gets *Eso es* → *¿Por qué no?* → *¿Qué tienes?* → *¿Estás bien?* → *Lo quiero, ¿Por qué me quieres?*

The runtime is `engine.mjs` (no dependency) and `pack.json.gz` (about 1 MB). It knows no Spanish: items are opaque numbers.


## Final test

Method, baselines and predictions were committed ([5e9c502](FROZEN.md)) before the test was opened. Share of held-out
messages the simulated learner can fully build, by effort. Messages come from sources the engine never optimised on:
Tatoeba (18,434 distinct), voice-assistant requests (5,746), Wikivoyage phrasebooks (610).

| | everyday 400 | 800 | 1,600 | assistant 400 | 1,600 | travel 400 | 1,600 |
|---|---|---|---|---|---|---|---|
| Ruleta course as walked today (better of two ways) | 1.6 | 8.0 | 22.4 | 0.7 | 12.1 | **14.8** | **45.7** |
| Same course items, engine order | 7.3 | 18.1 | 28.8 | **1.7** | 15.5 | 9.5 | 46.6 |
| CEFR lexicon + grammar | 3.3 | 7.8 | 18.3 | 1.1 | 7.8 | 6.1 | 24.8 |
| Word-form frequency list | 3.2 | 8.7 | 17.1 | 0.6 | 5.5 | 7.9 | 27.2 |
| Reusable pieces by frequency | 7.2 | 18.9 | **38.5** | 1.3 | 15.7 | 7.9 | 34.8 |
| **Engine** | **8.1** | **20.1** | 38.2 | 1.2 | **16.2** | 9.2 | 34.1 |

With an interest given as one French phrase, at 400 units (mean over interests the method never saw):

| | 9 assistant scenarios | 12 travel sections |
|---|---|---|
| Course | 0.6 | 3.0 |
| Course, closest five units first | 1.7 | 14.8 |
| Frequency | 1.5 | 6.6 |
| Frequency + words nearest to the interest | 6.6 | 16.2 |
| **Engine** | **13.3** (ahead of each baseline in 9 of 9) | **27.1** (ahead in 9, 11 and 10 of 12) |
| Engine's demand, plain frequency order | 11.7 | 29.1 |

The interest costs everyday ability: 4.5% instead of 8.1% at 400 units, 35.9% instead of 38.2% at 1,600.

**Where the course wins.** General travel. Its units on numbers, days, months, colours and time answer the phrasebook's
lists: 53% against the engine's 7% at 400 units. Without the lists the engine leads 8.9% to about 5%, and they meet by 1,600
(split made after seeing the result, on the run before the repair).
Closed sets are worth learning together and nothing here knows that. That is the clearest thing to fix next.

**My predictions.** At least twice the course at 400: true for everyday (4.7 to 5.9 times), false for assistant
requests (1.7 times, plausibly 1.3 to 2.7) and false for travel. Within 20% of frequency: true. At least three times frequency for interests: true.

**One repair came after the test.** A word tagged differently in a unit and in a sentence (*gracias*) was two items, which
was unfair to the course. One word is now one item. The table above is after the repair, and
[the sealed run before it](results/final_test_before_word_class_repair.txt) tells the same story.

**A second, independent judge** (run before the repair) agrees on direction and shrinks the claim. A translation model may use only word forms the
learner has, in any wording, and must preserve the meaning (200 messages per source, everyday / assistant / travel):

| units | course | CEFR | frequency | engine |
|---|---|---|---|---|
| 400 | 4 / 2 / 6 | 10 / 2 / 7 | 17 / 0 / 12 | 17 / 0 / 13 |
| 800 | 16 / 8 / 18 | 16 / 4 / 15 | 28 / 7 / 16 | 25 / 8 / 18 |
| 1,600 | 42 / 20 / 28 | 28 / 12 / 19 | 46 / 22 / 26 | 44 / 22 / 26 |

So the benefit is **being able to say things much earlier**. A learner who completes 1,600 units ends up close either way.

## What happened to the hypotheses

| | Verdict |
|---|---|
| H1 frequency loses because messages need all their parts | Mostly wrong. 9 to 16% behind early, equal later. The same few pieces complete most messages. |
| H2 greedy fails, look-ahead or bundles are needed | Half right. Pure one-step gain is worst early. Bundles, horizon planning and mild look-ahead tie, so the simplest stayed. |
| H3 count reach in meaning, not sentences | No measurable gain over a simple discount on similar messages. |
| H4 regular grammar is bought once | Supported, and the largest general effect. |
| H5 effort varies much less than value | Supported on real learners. Features of the item explain 11% of its errors. |
| H6 interests re-weight messages, not words | Supported: 13.3% against 6.6% with the nearest words, 27.1% against 16.2%. |
| H7 CEFR is a prior, not an objective | Consistent. The CEFR order is far behind at every budget. |
| H8 gains fade with budget and grow with specialization | Supported. |

**A cheating planner that already knew every test message** reached 31% where frequency on the same knowledge reached 28%, and
a planner without that knowledge about 2%. Knowing what the person needs is worth ten times more than ordering well.

## Challenges to the brief

- *"The most valuable next item"* is nearly flat at the top. Many items are within a few percent. The exercise generator and
  the scheduler can safely choose among the first 20 or 30 for variety, energy or review. Do not enforce one path.
- *"Adapt to each learner"* is mostly subtraction. Replanning around prior knowledge beats a fixed plan minus what is known by
  10% at most. Personal **interests** matter far more than personal **levels**.
- *Vocabulary first* wastes effort. A simulated learner with 750 known words and no grammar can say 0.1% of messages. After 25
  units of grammar they gain about 3%, while a beginner gains nothing with 25 units.
- The inventory is a dictionary of entries, not a curriculum. It has almost no verb forms or sentence patterns, and those
  carry the early value.

## What the current course teaches late or not at all

Read from the 249 exported stops: a single perfect tense example (*Ya he comido*), no *esto*, no *dejar de*, *volver a* or *cierto*, few
commands. *Vamos*, *muy*, *creer*, *pero*, the progressive and the imperfect arrive late. Subtitles lean toward Spain
and drama, so treat the perfect tense as a question for a Colombian speaker, not as an instruction.

## Failed or abandoned

- Bundle optimization (set-union knapsack), horizon planning and a paraphrase graph: more code, same result.
- Mining an interest by its name alone: *Course à pied* returned *curso*, *piedra*, *pésimo*. Mining with imagined sentences as
  the query was worse. Keeping mined lines that resemble imagined ones fixed the sense, at a small cost at 800 units.
- French-to-Spanish sound rules as a new kind of knowledge (`bridges.py`): five discovered (*-isme → -ismo*, *-ition → -ición*…),
  95 words, plugged in without engine changes, no gain in early conversation.
- Transfer between verb forms in Duolingo data: real but tiny (+0.4 points of accuracy per log unit). Those exercises mostly test recognition.
- Early versions lost *tener*, *querer*, *venir* and *poner*, which are missing from the open verb table. No aggregate score revealed it. Reading the output did.

## How robust is it?

Everyday messages at 800 units, development data, normally 19.2%:

| Change | Result |
|---|---|
| 25,000 / 5,000 / 1,000 messages instead of 40,000 | 19.3 / 16.1 / 9.5 |
| 30% of items randomly mislabelled | 18.7 |
| Four common verbs missing from the verb table | 16.5 |
| No constructions in the data | 11.4 |
| True effort differs moderately / strongly from the estimate | 17.1 / 9.7 |
| No transfer: each verb + known ending costs a full extra unit | 14.7 (frequency 13.9) |

**Random errors are harmless, systematic gaps are not.** Perfecting 2,520 entries one by one matters less than missing no
common verb or construction.

## Contract with the other parts

The engine is replaceable: `plan(pack, learner)` and `next(pack, learner)` in `engine.mjs`.

| Part | Gives the engine | Gets from it |
|---|---|---|
| Knowledge data | messages as sets of item ids, an effort per item, a topic tag, example sentences | which missing items block the most messages |
| Exercise generation | which items it can really elicit (`avoid` the others) | 1 to 3 new items, known items to combine (`combineWith`), prerequisites, safe example sentences |
| Practice scheduling | the set of known items, later a probability per item | ranked new items with value and effort, to compare with a review |

A new topic is a phrase, a new word is a row, a new kind of knowledge is a new item id. None needs engine code. `rankEntries`
orders all 2,520 entries for a learner and says `null` when the data cannot place one.

**What would make it substantially better**
1. *Data*: everyday Colombian conversation, 5,000 to 25,000 varied messages. Subtitles bring *matar*, *capitán* and *vale*. Also word
   senses, sets to learn together, and a systematic check that no common verb or construction is missing.
2. *Exercises*: production tasks in situations not practised, logged by item with success, hints and seconds.
3. *Scheduling*: a calibrated probability that an item can be produced now, and real minutes per item to replace my effort table.

## The most important remaining uncertainty

**Does owning the pieces mean being able to say the sentence?** Every score here assumes it. If combining known pieces is itself
the hard part, ordering matters less than practice. A cheap test: one hour of study on engine items and one on course items, same
effort, then 20 unseen French messages to say in Spanish, repeated a week later. One learner gives a hint, ten give an answer.
If the engine does not win on those messages, drop it.

Other limits: a consistent set of simulated learners, one tagger on both sides, effort measured in invented units, no
forgetting, no word senses (*tiempo* is one item), no pronunciation or listening, similarity threshold chosen by me.

## Reproduce

The runtime needs only Node. Rebuilding needs about 15 GB of disk, 16 GB of memory and a few hours. See
[build/README.md](build/README.md). Nothing was paid for.

## Sources and related work

Tatoeba (CC BY 2.0 FR, example sentences ship with their French sentence number), OpenSubtitles via OPUS (counts only, no text
shipped), MASSIVE (CC BY 4.0) and Wikivoyage (CC BY-SA) for testing, UniMorph (CC BY-SA), MUSE dictionaries (CC BY-NC, glosses and
effort), ELELex (CC BY-NC-SA, baseline only), Duolingo traces (CC BY-NC, study only). **Before commercial use, replace the
MUSE-derived glosses and effort, and check the subtitle terms.**

- Loach and Wang 2016, [ordering Chinese characters by dependency and use](https://arxiv.org/abs/1602.08742): closest ancestor. Read, not run.
- [Adaptive sequencing of Korean sentences](https://arxiv.org/abs/1905.10893): a graph of sentences by shared knowledge.
- Taylor 2016, [densest k-subhypergraph](https://arxiv.org/abs/1610.04935): why buying whole messages is hard in theory. In this data it hardly matters.
- Settles and Meeder 2016, spaced repetition on Duolingo traces. ELELex, the graded Spanish lexicon of the CEFRLex project.
