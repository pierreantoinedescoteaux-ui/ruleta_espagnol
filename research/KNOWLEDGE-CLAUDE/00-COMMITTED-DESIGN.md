# Design committed before reading other work (2026-12-31, 18:43 UTC)

Contamination disclosure: the project memory tool automatically showed me two short summaries of the
other researcher's thread (Google Books dependency links; then Gemma writing typed sentence parts that a
judge filters). I have not opened their files, results or vocabulary findings. This design avoids both routes.

## The bet
A small model is a poor *author* and a decent *witness*. So never ask it to write. Ask closed questions and read
the probability of the answer. Everything it can say is then a number in a table: no parsing, no invented facts.

1. **Twenty questions.** Each noun answers the same ~50 yes/no questions (drinkable? can you go there? can it break?).
   Cost grows with words; usable combinations grow with words x verbs.
2. **Verbs speak the same language.** A verb slot is a small rule over those answers. The rules are *induced* from a
   sample of model-scored pairs, not hand-written, so an unseen noun works with every verb without new pair calls.
3. **Grammar facts are minimal-pair contests.** el/la, ser/estar, pensar en/a/de, gustar-type: score the variants.
4. **Causality is a tiny planner.** Things have states (dirty, empty, broken); actions need a state and change it.
   because / so / so that / although / before / after all follow from that algebra. No causal sentence is stored.
5. **Trust comes from disagreement.** Same question in Spanish and in French, and from two unrelated model families.
   Agreement is accepted, disagreement is dropped or put in a review queue.
6. **Constructions are code**, written once and shared by all words, rendering Spanish and French together.

## What must be true (kill criteria)
| Claim | Fails if |
|---|---|
| Closed answers are accurate | accepted cells < 95% precise on blind labels |
| Uncertainty is usable | dropping the least certain third does not at least halve the error rate |
| Rules replace pairs | induced rules lose > 5 points against scoring every pair directly |
| Works on unfamiliar words | held-out words lose > 5 points against development words |
| Knowledge composes | < 90% of two-clause sentences are grammatical, meaningful, and right in sense |
| Economical | > 1 hour of ordinary CPU per 1,000 words, or > 5% of cells need a person |

Baselines: (a) no knowledge, random within part of speech; (b) hand-written topic -> verb table; (c) the same model asked to
write the facts as JSON; (d) word-vector neighbours; (e) the same model asked to write the sentences directly.

Data discipline: `develop.csv` for building, `challenge.csv` for one round of repair, `retest.csv` opened only after freezing.
