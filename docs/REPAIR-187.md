# How many times did I actually retrieve the word?

**Decision for 1.87.0.** Keep the default pace. Fix one discovery setting. Under **Réglages → Apprentissage et rappels → Rappels à la découverte → Sans coche**, selecting three can now finish the third recall after a break.

## What went wrong

Take *morado* in Les couleurs. Leave after a correct choice. Return on two later days and recall it once on each visit. The spaced schedule has now reached level two. The old selector silently ended discovery even when the learner had asked for three unaided recalls. This happened in both Mots and guided map practice.

The [shared selector](../js/word-lesson.js) checks the actual count when a recognised meaning reaches that boundary. A lookup leaves the last recall open. Producing the same meaning independently in a dialogue can finish it. An early success does not advance the spaced level. Personal pauses, archived words, stronger records and old records without attempt counts keep their previous behavior. The same rule covers verb meanings without grading conjugation.

The profile records recognition, consecutive productions and spacing, but has no record of which preference was active on the day of each answer. Switching to three can bring back a previously recognised meaning with two recorded hits at spaced level two. Switching back to two restores the previous behavior. No profile migration is needed.

## What the comparison found

Each column covers 16 synthetic runs of 60 sessions with a maximum of 15 prompts. Every column used the full budget of 14,400 prompts. The planner chose which words to ask next. Each distinct meaning counts once per run. The same word in two profiles counts twice.

| Measure | Two recalls, both builds | Three, before | Three, after |
|---|---:|---:|---:|
| Meanings produced unaided at least once per 100 prompts | 27.08 | 26.33 | 25.92 |
| Meanings meeting the selected production count at cutoff | 3,624 | 2,848 | 3,048 |
| Recognised, produced and removed from discovery below target | 0 | 352 | 0 |
| Extra isolated discovery recalls after meeting the target | 0 | 0 | 0 |
| Unaided successful productions | 10,361 | 10,472 | 10,536 |
| Choices | 3,943 | 3,832 | 3,768 |
| Misses / answers with lookup | 80 / 16 | 80 / 16 | 80 / 16 |
| Correct independent repairs in the same session | 24 | 24 | 24 |
| First eligible later visit reached for the four tracked words | 400 / 400 | 400 / 400 | 400 / 400 |
| Of those, a recall prompt | 368 | 368 | 368 |

Three recalls traded a 1.6% reduction in breadth for 7.0% more completions. Some words still await practice when the session budget runs out. The 352 premature exits were already ineligible for the unfinished lesson. The repair keeps those goals open. These totals describe opportunities to practise. Real delayed retention still needs learner observation.

There was no case for general tuning under the [sprint threshold](NEXT-SPRINT.md). The default had no excess isolated recalls to reduce, and there was no 5% gain in breadth. The change addresses a reproducible settings failure only. The separate four-persistent-misses stress test still spent 189 of 893, 864 and 888 turns on those four meanings in the three original decks. A shorter interval or a harder difficulty mix would need a separate comparison.

## Reproduce

Run these from the project root. The longer command uses a trusted local baseline, public vocabulary and disposable profiles.

```sh
node --test tests/repair-retention.test.mjs
python3 -B scripts/compare-learners.py 1b00724 --repair
```

- [The comparison](../scripts/compare-learners.py) freezes 256 bilingual keys per deck at offsets 0, 256, 512 and 768. The first three use seed 47. The last was held out until the decision. It uses seed 937 and reverses the order, moving zero-based positions 2, 6, 8 and 10 to the front. The four profiles use the same order on both sides. With three recalls, the scheduling inputs are nearly identical across these decks because the third hit fills the production target before the optional context stage. Each deck therefore had the same 88 premature exits before and zero after. These controlled replays cannot establish statistical independence.
- [Recovery policies](../scripts/repair-trials.mjs) follow the first four meanings. Fail twice then recover, answer with help before recalling independently, forget on the day after producing twice, or miss two weeks after session one. Each day first offers a small review of those four when due, then uses the shared rolling discovery planner. The final eight keys stay retired. Each prompt advances the clock by six simulated seconds. Progress survives an export and reimport after every session. The remaining 32 delayed opportunities across each column used recognition. A recognition or lookup cannot increment the production count.
- [Separate queue checks](../scripts/learner-trials.mjs) use 120 active items. Worst due waits were seven sessions for daily use and ten for intermittent use in every deck on both builds. No early recalls displaced due work. The *llegar* versus *llevar* substitution affected meaning only. A wrong person affected forms only.
- [Six 28-day profiles](../scripts/trial-learning.mjs) replay the same 30 bilingual verb keys. All five full profiles reached 30 of 30. The advanced profile reached 15 of 15 with no prompt for the other 15. A missing or substituted key fails the replay. The [focused tests](../tests/repair-retention.test.mjs) separately check one-word repairs, filtered Mots, guided practice, delayed lookup, independent dialogue evidence, paused vocabulary, old records and infinitives.

The selector regression also checks the 1,728 eligible single-word course meanings after export and reimport. It switches from two to three and verifies the additional successful recall closes discovery for each word. This exercises the scheduling rule separately from the four-deck simulation.

**Phone check.** With three recalls selected, finish two independent answers on separate days, then use the word in a dialogue. A lookup on that word should leave it pending. A correct unassisted use should remove the final isolated discovery prompt. Deliberate practice and future spaced reviews remain available.
