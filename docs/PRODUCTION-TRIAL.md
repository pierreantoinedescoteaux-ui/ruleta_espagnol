# How much of a new lesson can we prepare automatically?

**23 December 2026 · R98, R122 · Editor tools.** The [published app](https://pierreantoinedescoteaux-ui.github.io/ruleta_espagnol/) is Ritmo 1.51.0 with 2,040 practice cards. The experiments below used temporary files outside the app. No draft was added to a lesson and no progress was written.

See the [1,000-word trial](BULK-TRIAL.md) for a prospective test and one full compiler load.

## Corrections that affect the decision

- The 374 [dictionary suggestions](MEANING-COUNTS.md) from the earlier noun study and the 374 [multiword targets](REUSE.md#measured-workload) in the latest batch have different definitions. The former were research candidates. The latter are part of the 573 new cards already included in the release. Never add these counts.
- The 142 course verbs were the wrong denominator for evaluating a replacement dictionary. The [existing verb importer](VERB-DATA.md) covers 9,896 infinitives. We checked its output against its own source. Independent correctness and learner recall are separate questions.
- The [earlier estimates](REUSE.md#measured-workload) counted written characters. No per-task bill or control group was available. This work tests how much material a script can propose and how often it reproduces a known cue. It has yet to establish the cost of approving a card.

## Results in order

**1 · Find a French cue and word class.** Use only Spanish headings to retrieve up to two options. The label checks use the existing answer after retrieval. Keep accents. Ignore leading articles when comparing nouns. The trial selected 35 short and 65 multiword targets deterministically from the last batch, reserving all of *Monter un projet* for a separate comparison. This is a retrospective check. Future evidence should include a genuinely new topic.

| Cumulative method | Exact French label and class in first two, 100 targets | Same check, 36 project targets |
|---|---:|---:|
| Current dictionary | 18 | 9 |
| Also try gloss fragments | 19 | 11 |
| Also use Apertium | 24 | 14 |
| Also use WordNet | 24 | 14 |

Keep Apertium as a source of suggestions. WordNet added no exact hits on these two samples. Use its bilingual concept IDs for relations. Across the entire 573-card batch, including both samples, the original lookup found 94 matches and the combined lookup found 141. An alternative phrasing may be correct even without matching our specific label.

**2 · Find bilingual examples.** Direct Tatoeba links with both authors and a contiguous Spanish target yielded candidates for 54 of the 100 and 19 of the 36. A candidate can express the wrong sense. Reviewing the first results prompted a topic-aware ranking for restaurant, care and art examples. A drink now comes before an ice pack for *con hielo*. A positive model for *me siento bien* precedes its negation. Flag *cada vez más* separately from *cada vez*. These cases informed the fix and cannot serve as an independent estimate of accuracy.

**3 · Convert and validate at scale.** This experiment starts with a different population, all dictionary nouns with no classification or active card. Intersect the full Spanish and French meanings with MCR and WOLF. Require one shared noun concept before mapping a Princeton branch or broad noun class to an existing app path. The dry run gave 737 path suggestions, including 561 with at least one potential Spanish relation. Most were about people. A proposed relation never becomes an accepted synonym automatically.

Of those 737, 226 had a possible bilingual example. The compiler accepted **76 review drafts** after requiring the French cue in the example, known gender, an English search suggestion, Spanish article evidence and conflict checks. Each carries its original sense, category, evidence, sentence IDs and both author names. The standard app compiler ran in memory. All existing identities and active entries stayed intact. Dictionary paths were tested separately using the real metadata importer.

The first compilation caught two meanings of *caballero* competing for one prompt. Two month cards reused the same French sentence. Hold all sides of a collision, independent of order. A sample of drafts also exposed *chivo expiatorio* used for the animal, a noun used as an adjective and *espalda* translated as *épaule*. Additional checks flag longer expressions and mismatched supporting nouns. These conservative signals can withhold valid sentences. Review exclusions and the surviving drafts. The latter still need checks for meaning, level, regional usage, appropriate subject matter and rights.

## How to repeat the experiment

Use Python 3.11+ and Node in the checkout. Keep all inputs and outputs in an external working directory. Follow [WordNet setup](LEXICAL-SOURCES.md#reproduce-outside-the-repository) to populate `$dir`. Use the pinned [Apertium bilingual dictionary](https://github.com/apertium/apertium-fr-es/tree/0ad7566ffc13d65a69126a921b69d0300ae29a55) and the three Tatoeba exports below. The Tatoeba hashes in [the retrieval script](../scripts/production_examples.py) apply to the 19 December 2026 snapshot. Public downloads rotate. Reuse the private cache. For a new snapshot, check schema, date, terms and source continuity, update hashes together, and record a new baseline. Never quietly override a mismatch.

```sh
sources=$(mktemp -d)
root=https://raw.githubusercontent.com/apertium/apertium-fr-es/0ad7566ffc13d65a69126a921b69d0300ae29a55
curl -fsSL "$root/apertium-fra-spa.fra-spa.dix" -o "$sources/fra-spa.dix"
for pair in spa/spa-fra_links spa/spa_sentences_detailed fra/fra_sentences_detailed
do
  curl -fsSL "https://downloads.tatoeba.org/exports/per_language/$pair.tsv.bz2" -o "$sources/${pair#*/}.tsv.bz2"
done
python3 -B tests/production_trial_test.py
python3 -B scripts/production_trial.py "$sources" "$dir" --examples --out "$sources/targets.jsonl"
python3 -B scripts/category_trial.py "$dir" --examples "$sources" --out "$sources/paths.jsonl"
```

- For new targets use `--input` with one JSON object per line, for example `{"unit":"theme-51","es":"con hielo"}`. The [target script](../scripts/production_trial.py) accepts only those two keys. The [category script](../scripts/category_trial.py) works on the current dictionary. Omit the example option to run either without Tatoeba. Use a new output filename on each run. No third-party executable code, API key or AI service is needed.
- Both private outputs were byte-identical on replay. Local elapsed time was about 9 seconds for the target pass and 12 seconds for the category pass, excluding download and review. Record the results for each method independently.
- Keep the [dictionary attribution](DICTIONARY.md), [WordNet license information](LEXICAL-SOURCES.md#sources-and-reuse), [Apertium GPL terms](https://github.com/apertium/apertium-fr-es/blob/0ad7566ffc13d65a69126a921b69d0300ae29a55/COPYING) and [Tatoeba attribution requirements](https://tatoeba.org/en/terms_of_use) separate. The review JSONL is deliberately incompatible with live patches. Before distribution, check individual rights, attribution, any adaptation and license compatibility. Audio has separate terms.

## Next decision

On a fresh topic, compare normal editing and assisted preparation using comparable target sets, then swap methods on a second set. Include the cost of preparing inputs, rights checks, reviewing bad suggestions, repairs and omissions. Measure minutes and model usage per approved meaning where available. Continue only if quality holds and recurring effort falls enough to repay setup. The proposed 30% time reduction remains unmeasured. Favor new tests for multiword expressions over another general repository search.
