# Can Ruleta import 1,000 new words at once?

**23 December 2026 · R98 and R122 · Offline experiment on Ritmo 1.51.0**. All drafts stayed outside the app. No new lessons or learner records were published.

| Question | Population | Result |
|---|---|---|
| How much can we prepare for a list chosen in advance? | 1,000 distinct Spanish words selected by frequency | 989 had a possible French cue in the selected word class. 204 produced structurally complete drafts. Of these, 96 had the strongest support for review. |
| Can the importer handle a full batch? | 23,569 eligible spellings screened for complete records | 1,003 passed structural screening. The first 1,000 went through the production compiler in one call. All 2,040 existing card identities survived. |

The two runs share 182 targets. Never add the results. The capacity run deliberately selects easy-to-fill records. Neither run measures the percentage of words ready to teach.

See the [5,000-word extension](SCALE-TRIAL.md) for the same first 1,000 targets with inflections and machine translation.

## What the scripts did

Freeze the list before looking up translations. Rank [ELELex](https://cental.uclouvain.be/cefrlex/static/resources/es/ELELex.tsv) single words by the highest tagged row's combined A1, A2 and B1 document counts, breaking ties alphabetically. Exclude current standalone targets and course verbs. A word can still occur in a lesson sentence or dictionary. Count each spelling once and retain accents. This yielded 464 nouns, 326 verbs, 180 adjectives and 30 adverbs. This test covers one proposed meaning per word. Phrases and other meanings need separate tests.

Join the local Kaikki dictionary, Apertium, Spanish MCR and French WOLF concepts with directly linked Tatoeba examples. Require one shared concept for the proposed reading, check gender and noun use where applicable, and retain sentence IDs and authors. English search labels and broad fallback categories from Princeton WordNet are provisional. For the capacity test, extend ELELex with other eligible local dictionary words and require a local cue for these additions.

**What changed on the same 1,000 targets**. The previous shortlists found 104 potential drafts. Checking all candidate readings and examples before shortening the list found 183. Allowing a single compatible gender from ELELex brought this to 234. Withholding both sides of repeated prompts or examples removed 30, leaving 204. These are counts before language review.

| Why 796 words were held | Words |
|---|---:|
| Exact Spanish example available, expected French wording absent | 443 |
| No exact Spanish example in the indexed pairs | 158 |
| No unique supported sense for a reading | 69 |
| Missing noun context | 50 |
| Conflicting prompts or examples | 30 |
| Missing or conflicting gender | 24 |
| No suggestion of the required word class | 11 |
| Supporting words or expression warnings | 11 |

Each word has one recorded reason. The next experiment should target the 443 mismatches, including 220 nouns and 145 verbs. Compare exact lookup with inflection-aware matching on these same examples. Review a sample of both recovered and still-missing cases. Reject a change that recovers examples by assigning the wrong word.

**Quality checks**. Of the 204, 96 have direct dictionary support and no detected rival, 97 need a sense check and 11 have a competing word. In *azul oscuro*, *bleu* can describe *azul*. The mere presence of *bleu* in the French line previously let it through for *oscuro*. The new check flags these cases. It cannot prove a translation is correct.

A spot check of 20 of the 96, ordered by SHA-256 of `spot-v1:` plus the Spanish word, caught a typo in the French example for *líder*. Consider *jugo* and *parquear* for Colombian learners when reviewing *zumo* and *aparcar*. This sample informed editing decisions. Accuracy, rights clearance and cost per approved lesson remain open.

## Repeat without model calls

Use the [cached sources and setup instructions](PRODUCTION-TRIAL.md#how-to-repeat-the-experiment). Keep the original `wn.tar.gz` in `$dir`. Keep source material, drafts and attribution data outside Git. Source hashes are checked. For a new snapshot, verify licenses, provenance and schema and establish a new baseline.

```sh
curl -fsSL https://cental.uclouvain.be/cefrlex/static/resources/es/ELELex.tsv -o "$sources/ELELex.tsv"
python3 -B tests/production_trial_test.py
python3 -B scripts/bulk_trial.py "$sources/ELELex.tsv" "$sources" "$dir" --capacity --out "$sources/run-1"
python3 -B scripts/bulk_trial.py "$sources/ELELex.tsv" "$sources" "$dir" --capacity --out "$sources/run-2"
cmp "$sources/run-1/capacity.jsonl" "$sources/run-2/capacity.jsonl"
```

Omit `--capacity` for the fixed list alone and `--out` for aggregate counts only. With downloaded sources the fixed run took 17 seconds. Both tests together took 18–21 seconds per run here. The offline pipeline makes zero model calls. These times exclude downloads, development and editorial review. They do not establish savings per approved card.

The [loader](../scripts/bulk-trial.mjs) adds one temporary topic in memory, scans and compiles it, checks existing identities and hashes the rendered output. It rejects a repeated input word and a missing French example in the last row. A clean retry must reproduce the same hash. Independent capacity runs produced byte-identical draft files. This tests batch processing. Phone performance, topic fit, dialogue and progress after a real release require separate checks.
