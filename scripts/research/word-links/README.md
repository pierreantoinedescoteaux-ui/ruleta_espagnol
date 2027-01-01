# Ruleta word meanings · Step 1

**Hold automatic credit.** The same French word can refer to different skills. In *hacer ejercicio*, the cue specifies physical activity. The selected card teaches an exercise in class. In *media hora* the duration card fits, but *¿A qué hora nos vemos?* asks for clock time.

## Results

Precision is the share of proposed links verified for this context. A wrong or insufficiently specific proposal counts against precision. An undecided link has no proposal and stays out of the denominator. The last column counts automatic abstentions on the 1,218 study pairs. The other columns concern only the reviewed sample.

| Rule | Sample | Proposed | Verified | Wrong | Unclear | Undecided | Precision | Undecided in study |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Overlap with a forced choice | 100 random pairs | 76 | 65 | 9 | 2 | 24 | 85.5% | 327 |
| Whole French words and word class | 100 random pairs | 54 | 49 | 2 | 3 | 46 | 90.7% | 586 |
| Compound checks | 100 random pairs | 34 | 32 | 0 | 2 | 66 | 94.1% | 682 |
| Compound checks | 100 proposals | 100 | 92 | 4 | 4 | — | 92.0% | 682 |
| Final conservative rule | 100 random pairs | 30 | 25 | 2 | 3 | 70 | 83.3% | 932 |
| Final conservative rule | 100 proposals | 100 | 85 | 5 | 10 | — | 85.0% | 932 |

The two 100-proposal checks include proposals from the corresponding 100 random pairs. They extend the same draw, so do not add them together. The later trials used different random links. Differences across those trials alone cannot establish which rule is better.

## Method and limits

- Ruleta 1.96.1 at `b4c6b814f299a0ddd2a3f6158a9c09d572625d79`. All 2,520 pairs in the supplied study match the catalog. Meanings come from the app cards and dictionary. The pack supplies segmentation and lookup keys. Its context-free gloss table is excluded.
- The supplied script counts a hit on **any** overlap. It reproduced 891 hits and 327 other links (242 ambiguous, 37 unmatched single candidates and 48 absent). It did not pick one sense. The comparison below picks the first matching course card, then the first matching dictionary entry in source order.
- Following the study, one pair is one distinct non-function lemma per expression. There are 747 expressions under that definition. Articles, function words, missed tokens and repeated occurrences are outside this measurement. A mistaken lemma or word class can still cause an error. This is a link audit, not a test of learning or a coverage claim for the entire sentence.
- Samples are drawn without replacement from sorted pairs with Python 3.12, seeded by the hexadecimal base commit as an integer, then +1 and +2. First draw 100 pairs. For each retest, shuffle the unused pool, read 100 pairs, then continue through the shuffled list for proposals alone until 100 proposals have been read. The final pool excludes the entire previous draw including skipped negatives. Distinct links can share a lemma or expression.
- I wrote the intended readings using Spanish and French before viewing predictions for the random pairs. For the extra proposals I knew that the matcher proposed something. I checked the suggested record, consulting card examples and topics to resolve distinctions. One AI reviewer designed and rated the rules. Some source glosses leave room for judgment. No independent human validation.
- Compute exactness at the word level. A transparent part can fit even inside a set phrase. This does not make the whole phrase predictable or eligible for inferred progress. A broad translation is insufficient where a material contrast remains unresolved.
- The first two rules share a sample. After those checks, the next rule deferred competing compound translations and some generic dictionary matches. The final rule also deferred capitalization changes, more noun compounds and competing cards. The rules were frozen at `5bfbed1`, `b7a6969` and `bd753b6` respectively. None reached the 98% target on the reviewed proposals. No app records were written.

## Handoff

R105, R113 and R287. Keep existing reviewed mappings. After approval, use the matcher to prioritize candidates for contextual review. Require explicit evidence for automatic links, including word class, construction, and a compatible example when senses compete. Hold uncertain cases offline. Check the duration and clock readings separately and retest automatic linking on fresh examples before trusting it. The experiment supplies no evidence of learner production.

**1. Do you approve proceeding with steps 2–6 using contextual review for unverified links and leaving uncertain offline matches undecided?**

Only the grouped rows in Lexique and Mes mots may change layout. Preserve existing IDs and progress. Show screenshots, tests and gaps and obtain a separate approval before merging with current main and deploying.

## Reproduce

Run from the repository root at the audited catalog revision with Python 3.12 and Node 24. Use the supplied study pack locally. The generated report includes the results table and all individual checks.

```sh
python3 scripts/research/word-links/report.py /path/to/course-study/pack.json.gz word-links-review.md
```

Dictionary references are zero-based snapshot indexes, not permanent IDs. Dictionary glosses come from [French Wiktionary contributors](https://fr.wiktionary.org/wiki/Wiktionnaire:Licence) via Kaikki, adapted by Ruleta under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). See [dictionary provenance](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/blob/b4c6b81/docs/DICTIONARY.md) for the source and history links. This report selects and annotates those glosses under the same license.
