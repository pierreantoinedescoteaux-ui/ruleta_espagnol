# Finding missing practice behind familiar spellings · 1.73

Try **contar** in *Raconter une histoire*, **contar hasta diez** in *En classe*, then **contar con** in the grammar lesson *Penser à, rêver de…*. The first means *raconter*, the second *compter* and the third *compter sur*. Knowing the first does not give automatic credit for the others.

## What still needed practice?

The previous [frequency check](LEXICAL-LIFT.md) found 35 out of 708 early Spanish spellings without a standalone target. The [local audit](../scripts/lexical-reuse.py) now checks the actual answer and transfer exercise in grammar practice, including the three explicitly reviewed form links below. A visible word in a sentence does not count as a grammar decision.

| Treatment of the 35 gaps | Count | Evidence |
|---|---:|---|
| New standalone target | 1 | *Culpabilizar a alguien por algo*, to blame someone for something. Verified *culpabilicé*, both sentence frames, all six tenses and the difference from *la culpa*. |
| Already a direct grammatical decision | 24 | Learners must supply the word, e.g. *cada*, *mí*, *ti* and *y*. A grammar item ID and matching Spanish focus are required. |
| Reviewed form or spelling | 3 | *Gana* through *tener ganas de*, *soler* through *suelo*, *suele* and *solemos*, and *sólo* accepted for *solo* meaning *seulement*. This covers those uses only. |
| Held | 7 | Two letters, two names, the title *san*, the regional pronoun *vosotros* and *miar*, which needs source review. |

The unchanged standalone measure rises from **673 to 674 of 708**. The separate Cervantes A1–A2 sample remains at 547 of 547 distinct spellings. No claim about every sense, learner attainment or an entire CEFR level follows. Among the 35, 19 had a local dictionary entry, 13 had a compatible part of speech and 10 occurred in a linked course example. These overlap. *Ese* can return the letter S in the dictionary while the exercise needs a demonstrative. No match automatically creates a study card.

## Seven deliberately tricky contrasts

The measurement here requires two specific Spanish–French study keys per pair. Three pairs were playable in 1.72. All seven are playable now. The four additions are meaningful phrases with a second example and a tip each. This small regression sample was chosen to expose ambiguity. It cannot estimate accuracy across the dictionary.

| Already taught | Second use | Destination |
|---|---|---|
| *el banco*, la banque | *el banco del parque*, le banc du parc | Décrire un lieu · 57 |
| *contar*, raconter | *contar hasta diez*, compter jusqu’à dix | En classe · 39 |
| *la tarde*, l’après-midi | *llegar tarde*, arriver en retard | Quand et où ? · 53 |
| *solo*, seulement | *vivir solo*, vivre seul | Parler des autres · 58 |
| *el este*, l’est | *en este barrio*, dans ce quartier | Existing phrase, plus a new decision in *Quiero este mapa*. |
| *la mañana*, le matin | *hasta mañana*, à demain | Existing pair |
| *la carta*, la carte des plats | *escribir una carta*, écrire une lettre | Existing pair |

The [batch](../data/lexical-reuse.json) adds these four phrases and the verb to existing books. The goals are counting aloud, warning of a late arrival, giving a meeting point and describing how people live or assign blame. All four passed subject briefs, related and preview checks. They reuse their tiles, audio and rewards. Keep the new senses in sentence practice pending a dialogue that uses them naturally. There are now 2,520 study cards, 2,459 fresh placement entries and 219 catalogue verbs. No previous ID, French cue or class changed.

A second script pass flags **17 early spellings** with a frequent noun, verb, adjective or adverb tag missing from their standalone target classes. Review these in context first. *El centro comercial*, *hace frío*, *llegar tarde* and *hasta mañana* demonstrate why the flag alone is insufficient. Consider *azul claro* compared with *claro que sí* and *el transporte público* compared with *el público* in a future sense review. This tag check cannot distinguish two uses of the same noun such as *banco*.

## B1 readiness only

Of the 98 common B1 spellings, 69 still have standalone targets. Of the 29 remaining, **19** have one class-compatible local gloss, **6** have several, **3** need an authored cue and **1** is the title *san*. No B1 queue entry was activated. Prioritize single leads by frequency for review, then distinguish competing senses with context, for example *carrera* as a race or a course of study. One matching gloss only means less lookup work. The source inventory does not guarantee that gloss is right. Hand-check topic fit, examples, grammatical form and distractors before publication.

## Bilingual example check

The optional draft pass links the word to the Spanish example, its reviewed French sentence, and the compatible dictionary entries with their original gender and category path. A date lesson can mention a race. Its category cannot decide the meaning of *carrera*. Match a whole dictionary gloss exactly once, preserve competing senses, and reject repeated Spanish targets and incomplete matches. A match only suggests a sense for that example.

In a dry run on the 29 B1 gaps, six non-held spellings already had example pairs. The script returned two leads (*conducir* and *continente*), two overlaps (*carrera* and *espacio*) and two contexts without a safe gloss (*oferta* and *oro*). The French *or* is especially short and can be a conjunction. The three examples of *conducir* all concern driving licences, so a future standalone verb lesson should also demonstrate actually driving. The other 22 non-held gaps have no reusable pair in these sources. Keep these review drafts private and separate from publishable data. Fresh examples and editorial decisions still matter.

## Reproduce locally

Use the [same source files](CONVERSATION-BRIDGE.md#coverage-measured-on-the-same-sample) and run the metadata export in 1.72 at `6d6e928` and the current checkout with separate output paths. Run the audit on the current grammar in the new checkout. Both queues are optional, private and refuse overwrites. Keep all downloaded sources and exports outside the repository.

```sh
node scripts/metadata.mjs --check --out "$OUTPUT"
# After both exports
python3 -B scripts/bridge-audit.py "$BEFORE" "$AFTER" "$A_HTML" "$B_HTML" "$ELELEX_TSV"
python3 -B scripts/lexical-reuse.py "$BEFORE" "$AFTER" "$A_HTML" "$B_HTML" "$ELELEX_TSV" \
  --queue "$LOCAL/residuals.jsonl" --sense-queue "$LOCAL/cross-class.jsonl" --drafts "$LOCAL/review-drafts.jsonl"
node scripts/import-trace.mjs --lookup rumbo-173-lexical
python3 -B tests/lexical_reuse_test.py
node --test tests/lexical-lift.test.mjs tests/grammar-practice.test.mjs
```

Tests distinguish the conjunction *y* from isolated letter names. The first draft incorrectly held all single letters. The corrected rule checks the grammatical tag. Other checks cover ambiguous dictionary joins, tag thresholds, accents, protected local exports, distinct sense histories through backup, and choice → two recalls → contextual use for every addition.
