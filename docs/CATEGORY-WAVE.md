# More words in the categories you practise

**R134 · 1.55.0 preview** · [Source rows](../data/category-wave.psv) · [Tests](TEST-STATUS.md) · [Selection script](../scripts/category_rank.py)

Search for the full title *Animaux de Colombie*, open the book and tap **Pratiquer les ajouts · 30**. The same shortcut uses the visible level filter. Practising this selection uses the same word history as the usual course and leaves the guided bookmark alone. Rehearsal turns can repeat words within a session. In *Émotions*, try *Parler de ses émotions* to hear the expanded vocabulary in use.

## What changed

The course grew from 2,111 to 2,273 distinct practice cards. Each new card names one Spanish meaning with a French cue, an example and its translation. The 162 additions include 131 nouns, 19 adjectives and 12 adverbs. Eight body parts already in the course can also be studied together. Those eight still have one history each.

| Existing book | Before | Now | New cards | Reused |
|---|---:|---:|---:|---:|
| Animaux de Colombie | 24 | 54 | 30 | 0 |
| Parties du corps | 20 | 41 | 13 | 8 |
| Chez moi | 66 | 84 | 18 | 0 |
| Sports et jeux | 42 | 59 | 17 | 0 |
| Faire les courses | 76 | 93 | 17 | 0 |
| Donner son avis | 37 | 53 | 16 | 0 |
| Vêtements et boutiques | 60 | 71 | 11 | 0 |
| Émotions | 36 | 46 | 10 | 0 |
| La météo | 29 | 38 | 9 | 0 |
| Quand et où ? | 32 | 41 | 9 | 0 |
| Décrire une personne | 37 | 43 | 6 | 0 |
| Écrans et messages | 70 | 76 | 6 | 0 |

**One conversation changed.** In the first reply of *Parler de ses émotions*, the generator can now draw from 14 feelings, up from four. For example, *el alivio* becomes *Sentí alivio* and *J’ai ressenti du soulagement*. The reply points back to *el alivio*. An adjective such as *aliviado* would need a different construction. The other additions are available for category practice. They have no blanket permission to appear in conversations or count as synonyms.

## What a script can decide

1. Reuse the [1.54 discovery database](DISCOVERY.md), including [Wiktionary via Kaikki](DICTIONARY.md) and bilingual WordNet candidates. Group by dictionary path, broader concept, curriculum heading or part of speech. One word can appear on several shortlists.
2. Rank within each list using the sum of log(1 + count) for [Spanish subtitle tokens](https://github.com/hermitdave/FrequencyWords/blob/master/content/2018/es/es_50k.txt) and [ELELex](https://cental.uclouvain.be/cefrlex/elelex/download/) A1/A2 document counts for that part of speech. [Instituto Cervantes A1–A2](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/09_nociones_especificas_inventario_a1-a2.htm) and [B1–B2](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/09_nociones_especificas_inventario_b1-b2.htm) supply possible teaching topics. The parser keeps unmarked single words with numbered headings. These external sources run privately. No learner statistics, corpus tables, embeddings or model services are needed on the phone.
3. Inspect the strongest candidates for relevance, exact sense, gender and natural examples. A high count for *llama* includes verb uses. Subtitle frequency alone would overrate the animal. The article *el* in *el águila* also needs an exception to the usual gender shortcut. Keep disambiguating cues such as *la côte (os)*.
4. The compiler requires the exact Spanish headword, source gloss and part of speech. It resolves gender, records source keys in the import ledger, appends examples and builds the approved feeling substitutions. A changed source gloss or duplicate key stops the build.

The 1.54 snapshot contains 276 distinct dictionary paths. **185** had suggestions after excluding words already represented, and **57** had at least 20 suggestions. These are overlapping editorial lists with specialist subjects among them. The additional curriculum, concept and grammar views overlap too. Showing all these lists as units would inflate the menu.

| Evidence on the 29,887 input senses | Rows | Meaning |
|---|---:|---|
| Existing | 1,926 | Already linked or the same headword is in the course. A different sense may still be useful. |
| Ambiguous | 10,577 | Repeated dictionary spelling or conflicting evidence. |
| Corroborated | 229 | Single spelling, known noun gender and a topic supported by the dictionary path and a bilingual concept branch. |
| Review | 17,155 | Other entries, including many valid adjectives and adverbs. |

These are screening labels. They do not estimate the chance of a correct placement. The language review chose **36** corroborated, **43** ambiguous and **83** other senses. Each choice is traceable to its source. No unreviewed placement passed directly to scoring. The 162 cards are a first selection, so dividing by 29,887 would give a misleading measure of accuracy. Before automating approvals, sample unseen suggestions and measure wrong senses and wrong groups separately.

The metadata export links all 162 approved uses back to their dictionary entries. Three source entries (*ratón*, *corazón*, *fresa*) still have unresolved generic category hints. Their reviewed course uses are specific to animals, body parts and fruit respectively.

## Reproduce the run

Use the original 1.54 database for comparison. Refresh it from the latest course before sourcing a subsequent batch so existing additions are excluded. Keep the five inputs, ranks and shortlists outside the checkout and respect the individual licenses, including ELELex's noncommercial terms. The output paths must be new. The last argument to the ranker stores all records, including those held for review.

```sh
python3 -B scripts/category_rank.py "$database" "$subtitles" "$elelex" "$pcicA" "$pcicB" "$work/queue.jsonl" --shortlists "$work/topics.jsonl" --top 20
python3 -B tests/category_rank_test.py
node scripts/category-wave.mjs
node scripts/foundations.mjs --check
node scripts/metadata.mjs --check
node --test tests/category-wave.test.mjs tests/group-practice.test.mjs
python3 -B scripts/smoke.py --only category_wave
```

Only the ranking command needs those private datasets. It prints their fingerprints. Two runs with the same inputs produced byte-identical queues. To regenerate reviewed app files use `--write` in the order category-wave, foundations, metadata. Follow [content checks](CONTENT-CHECKS.md) for all touched subjects. The batch ID is `ritmo-155-categories`. Revert the batch as a unit if necessary. Never delete saved progress as part of a content rollback.

## Test record · 2026-12-23

The [full run](test-runs/2026-12-23T225342Z-full.md) passed all 132 code suites and 69 of 71 browser flows. Both failing browser assertions still expected seven birds. The new checks compare all 14 birds with the catalog, check each gender including *el águila*, and verify the three Bronze insect choices. The [focused rerun](test-runs/2026-12-23T225604Z-focused.md) passed all nine relevant suites and eight browser flows on the same app fingerprint. Physical phone feedback is separate.

## Questions and complements · 1.57.0

The [reviewed input](../data/questions-pronouns.json) adds 30 distinct practice meanings with two Spanish and French examples each. The course moves from 2,273 to 2,303 unique cards. Of those 30, two match dictionary entries (*conmigo* and *contigo*) and 28 are course edits. Seven additional placements reuse existing cards and their histories. Use the batch ID `ritmo-157-questions` to trace these additions.

| Book | Prior cards | Existing cards reused | New meanings | Current cards | Practice sentences |
|---|---:|---:|---:|---:|---:|
| Poser des questions | 10 | 5 | 18 | 33 | 56 |
| Les pronoms compléments | 10 | 2 | 12 | 24 | 36 |

**Check the result.** Open the book, filter Bronze, then return to all levels and select **Pratiquer les ajouts**. A new Bronze contains 20 targets in either book. A previously started eight-target Bronze keeps eight. The remaining additions enter later or supplementary sections. The targeted shortcut includes the new cards only.

**Review notes.** Compare ownership (*¿De quién es este morral?*) and recipient (*¿A quién le mando la foto?*). Contrast *Se lo presto a Ana* with *Se las doy mañana*. A duplicate *para mí* was caught and reused. A question containing an unsupported lookup was replaced. Check each clitic in its actual sentence and keep duration questions out of duration answer slots. Cross-checks include Heure et durée, Nombres et quantités, Randonnée en groupe and Parler des autres. All six groups passed review. The existing role bindings and scenario templates are unchanged.

These are vocabulary and phrase books. They use the existing illustrations, speech and rewards. This batch adds no locations, actors, recorded lines or dialogue roles. Rerun the category-wave suite, the compiler and the content review when changing the source.
