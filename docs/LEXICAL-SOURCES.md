# Finding subcategories in the bilingual dictionary

**Use WordNet to suggest categories for review.** Keep the [bilingual dictionary](DICTIONARY.md) as the source of learner-facing meanings. Run the [probe](../scripts/lexical-probe.py) offline during content preparation. By default it only prints counts. An optional evidence file stays outside the app and uses no learner data.

## Trial with the current dictionary

13,566 of 17,868 local noun rows have at least one Spanish noun match in the Multilingual Central Repository (MCR). A WordNet synset groups words for a particular meaning. Its ID links Spanish MCR to French WOLF and to the Princeton 3.0 noun hierarchy. The verified path **animal → chordate → vertebrate → bird** can appear as **Animaux → Oiseaux** on a small screen.

| Branch, including root | Spanish hits | Single shared sense | Ambiguous | Elsewhere | No exact pair |
|---|---:|---:|---:|---:|---:|
| Animals | 875 | 255 | 119 | 46 | 455 |
| ↳ Birds | 244 | 71 | 23 | 14 | 136 |
| ↳ Mammals | 297 | 96 | 44 | 18 | 139 |
| ↳ Insects | 78 | 22 | 9 | 5 | 42 |
| Body parts | 571 | 108 | 105 | 82 | 276 |
| Fruit | 106 | 11 | 28 | 2 | 65 |

Each row counts dictionary entries whose Spanish noun has at least one sense in that branch. Counts overlap across branches. Intersect **all** Spanish and French noun senses before checking membership. Compare complete glosses after Unicode normalization, case folding and replacing underscores with spaces. Retain accents. Follow only noun “is a” pointers, excluding “part of”. These are candidates, with no measured precision or automatic approval.

- **Single** means just one shared sense, inside the branch. Three of the four [current bird labels](../js/taxonomy.js) have such a match in the dictionary. They are *colibrí*, *tucán* and *cóndor*. Check register and usefulness before proposing new cards.
- **Ambiguous** includes *loro / perroquet* (bird or imitator), *pollo / poulet* (bird or meat) and *rodilla / genou* (joint or trouser knee). Keep the original Spanish, French and part of speech together. Review the example and any source tags.
- **Elsewhere** means the shared senses all fall outside the branch. *Flamenco / flamant* supports birds. *Flamenco / flamenco* points to music or dance.
- **No exact pair** includes longer definitions such as the entry for *pájaro*. Keep these available for review without assigning a sense. A missing match provides no evidence against a category.

**1.48.0 trial.** The six branches gave 374 possible matches after counting each noun row once. The [review queue](../scripts/candidate-queue.mjs) compares all 17,868 noun records to the current inventory. It checks for duplicate or missing evidence and screens out already covered meanings, conflicts, homonyms and missing gender. The result was 101 proposals, including some too specialized for everyday conversation. Two runs gave identical output. Use new output paths for each run. Keep evidence and suggestions outside the app. In the [market trial](EXPANSION.md), an editor selected the fruit sense of *mango* separately from a handle or tree.

**Expanded roots, 22 December 2026.** `--expanded` adds four Princeton WordNet 3.0 noun roots to the historical six: solid food (07555863), clothing (03051540), furniture (03405725) and vehicles (04524313). Each row counts dictionary noun records with a Spanish lemma below that root. “Single” means exactly one Spanish–French synset intersection and that synset lies in the branch. These are lexical leads only; they do not establish daily usefulness, Colombian usage, A1/A2 level or category precision. Branches overlap, and broad roots include rare or technical items.

| Expanded branch | Spanish hits | Single shared senses in branch | Multiple synsets | Elsewhere | No exact pair |
|---|---:|---:|---:|---:|---:|
| Food | 437 | 39 | 111 | 35 | 252 |
| Clothing | 213 | 47 | 27 | 20 | 119 |
| Furniture | 94 | 9 | 13 | 12 | 60 |
| Vehicles | 167 | 45 | 23 | 14 | 85 |

The four roots add 140 single-sense leads before queue filtering. Running the full queue with all ten roots yielded 503 single-sense suggestions; 151 remained as `review` after excluding active cards, classified meanings, conflicts, homonyms and missing gender. The queue uses broad existing editorial paths (`Repas et boissons`, `Vie quotidienne / Équipement`, `Voyage / Trajet`); editors still need to choose the right destination and verify each meaning. The count is not a precision estimate.

Wikidata was also checked through its [entity search API](https://www.wikidata.org/w/api.php) for the Spanish queries *ropa*, *muebles*, *transporte* and *alimentos*. Search returned relevant concepts such as indumentaria (Q11460), transporte (Q7590) and alimento (Q2095), but also unrelated ranked results. It is not an exhaustive category inventory and did not produce a usable count. A broader SPARQL subclass query timed out during this check. Wikidata structured data is [CC0](https://www.wikidata.org/wiki/Wikidata:Licensing); the search test is exploratory and provides no additional classification evidence here.

**Use case is separate.** Deciding which body parts help in a running dialogue needs a reviewed link between the activity, action and meaning. A noun hierarchy alone cannot infer a gym conversation, grammatical compatibility, regional register or difficulty. Keep mastery attached to the reviewed meaning when including it in several collections.

### Where the 101 proposals came from

The 6,844 classified meanings are an independent inventory across all word classes. The WordNet experiment started over with **all 17,868 nouns**, including unclassified entries. Of the 374 matches in the six branches, 230 already had a path, 6 were already active, 5 conflicted, 21 shared their spelling with another noun meaning, and 11 lacked a usable gender. This leaves 101 editorial leads. Counts here apply only to the 374. The raw queue log groups active cards before checking match status and therefore shows a different all-noun active count. A reviewer can recover useful ambiguous senses by selecting the complete bilingual entry, as in [the wrist example](FOUNDATION-PILOT.md).


## Reproduce outside the repository

Use Python 3.11+, curl and tar. From the repository root run

```sh
dir=$(mktemp -d)
omw=https://raw.githubusercontent.com/omwn/omw-data/406bf83b3c507a3d1f26e88252d5d66893fd36bf/wns
curl -fLsS "$omw/mcr/wn-data-spa.tab" -o "$dir/wn-data-spa.tab"
curl -fLsS "$omw/fra/wn-data-fra.tab" -o "$dir/wn-data-fra.tab"
curl -fLsS "$omw/mcr/LICENSE" -o "$dir/MCR-LICENSE"
curl -fLsS "$omw/fra/LICENSE" -o "$dir/WOLF-LICENSE.html"
curl -fLsS https://wordnetcode.princeton.edu/3.0/WNdb-3.0.tar.gz -o "$dir/wn.tar.gz"
tar -xOf "$dir/wn.tar.gz" dict/data.noun > "$dir/data.noun"
python3 scripts/lexical-probe.py "$dir" --show bird --words colibrí tucán cóndor loro pollo flamenco
python3 -B scripts/lexical-probe.py "$dir" --candidates "$dir/evidence.jsonl"
node scripts/candidate-queue.mjs "$dir/evidence.jsonl" "$dir/review.jsonl"
python3 -B scripts/lexical-probe.py "$dir" --expanded --candidates "$dir/expanded-evidence.jsonl"
node scripts/candidate-queue.mjs "$dir/expanded-evidence.jsonl" "$dir/expanded-review.jsonl"
python3 scripts/lexical-probe.py "$dir" --show body --words rodilla brazo hombro
```

The script verifies the SHA-256 digest of each input. Keep the offsets pinned to WordNet 3.0. To probe a new category, confirm its intended noun meaning, add that offset to ROOTS, and review false positives and omissions against known examples.

## Sources and reuse

- [Open Multilingual Wordnet snapshot](https://github.com/omwn/omw-data/tree/406bf83b3c507a3d1f26e88252d5d66893fd36bf) and [per-language citations](https://github.com/omwn/omw-data/blob/406bf83b3c507a3d1f26e88252d5d66893fd36bf/index.toml). Francis Bond and Ryan Foster (2013), [Linking and extending an open multilingual wordnet](https://aclanthology.org/P13-1133/).
- [Spanish MCR](https://github.com/omwn/omw-data/tree/406bf83b3c507a3d1f26e88252d5d66893fd36bf/wns/mcr). Aitor Gonzalez-Agirre, Egoitz Laparra and German Rigau (2012), *Multilingual Central Repository version 3.0*. Spanish data use CC BY 3.0. Retain attribution and identify modifications. The English graph has separate terms.
- [Princeton WordNet 3.0](https://wordnet.princeton.edu/license-and-commercial-use). Keep the full copyright, notices and disclaimer included in the data file with any copies or modifications.
- [WOLF French](https://github.com/omwn/omw-data/tree/406bf83b3c507a3d1f26e88252d5d66893fd36bf/wns/fra). Benoît Sagot and Darja Fišer (2008), *Building a free French wordnet from multilingual resources*. CeCILL-C 1.0. Use it locally for cross-checks. Review redistribution and modification obligations before shipping derived links, especially alongside CC BY-SA 4.0 dictionary data. No source tables are bundled here.
- [Wikidata structured data](https://www.wikidata.org/wiki/Wikidata:Licensing) uses CC0. A spot check of [bird](https://www.wikidata.org/wiki/Special:EntityData/Q5113.json) returned *aves* and *oiseau*. [Cat](https://www.wikidata.org/wiki/Special:EntityData/Q146.json) returned *gato doméstico* and *chat*. Useful for known concepts and alternate labels. These labels may differ in number or specificity and do not directly resolve local word senses.
