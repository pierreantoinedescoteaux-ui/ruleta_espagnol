# What Ruleta counts

**Current release · 1.51.0.** [2,040 playable cards](FOUNDATION-COVERAGE.md) across 60 topics. The old 374 noun suggestions and the [374 multiword targets](REUSE.md#measured-workload) in the last expansion measure different things. The latter are already included in the card count.

**Previous comparison · 1.50.4.** The [follow-up](A1-A2.md) raises playable meanings from 663 to 1,467. It covers the 547 simple spellings and gives each other reference item a representative sentence. Counts below are historical snapshots. The 26 leads mentioned below now have matching labels.

**374 proposed meanings, across six branches.** A word can have several meanings. A category can contain many words. This page uses the [1.48 baseline](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/tree/ce48e6a) and the 1.49 preview, both measured with the same Spanish–French dictionary. The phone release is separate.

**1.49.1 follow-up.** The [notebook audit](EDGE-CASES.md) found 4,878 Spanish spellings with more than one entry, accounting for 11,278 of the dictionary’s 29,887 rows. A repeated spelling can represent a different meaning or a different grammatical role. The counts describe available definitions, independent of lesson coverage.

## One example

| Headword | Illustrative label | Meaning in French | Likely use |
|---|---|---|---|
| mango | 1.a | la mangue | Order juice |
| mango | 1.b | le manche d’un outil | Describe a broken tool |
| mango | 1.c | le manguier | Identify a tree |

That is **one Spanish spelling and three dictionary meanings**. The 1.a labels explain the idea. They are not permanent IDs in the software. Each source row is identified here by the exact Spanish label, French gloss and word class. Changing the order of definitions is safe. Renaming a gloss still requires preserving the learning key or a migration.

A *path* such as Sport et santé → Parties du corps → Haut du corps describes where a meaning belongs. An *active card* gives the learner something to practise. It can represent a word, expression or short phrase. A dictionary entry can exist without any exercise. One exercise can contain several words.

## Two populations

| What we counted | Before | Preview |
|---|---:|---:|
| Spanish dictionary headwords | 23,487 | 23,487 |
| Dictionary meanings | 29,887 | 29,887 |
| Meanings with a category path | 6,844 | 6,848 |
| Distinct paths used by the dictionary | 241 | 243 |
| Meanings with reading evidence | 5,382 | 5,382 |
| Spanish spellings behind those 5,382 rows | 3,841 | 3,841 |
| Meanings with **both** reading evidence and a category | **862** | **866** |
| Playable cards | **639** | **663** |
| Playable cards with reading evidence | **315** | **336** |
| Dictionary meanings explicitly linked to a playable card | 198 | 222 |
| Of the linked meanings, those with both signals | 168 | 189 |

Here “reading evidence” means the spelling and a compatible word class appeared in at least three documents in at least one reading band in [ELELex](DATA-ENRICHMENT.md). A corpus can tell us that learners encountered *mango*. It cannot reliably tell us which of its three meanings the author intended. The clue can apply to all three.

The 862 belonged to the 5,382. That leaves 4,520 with reading evidence alone in the original build. Another 5,982 had a category alone, and 18,523 had neither. These four groups add to 29,887. Only four of the 24 additions needed a new dictionary classification. All 24 needed playable cards.

The 315 belonged to the 639 cards. Don't subtract them from 862. Card wording includes articles, conjugations and phrases, and matching a reading corpus does not require an exact dictionary link. The explicit links avoid comparing *muñeca / Poignet* directly with *la muñeca / le poignet*.

## A separate search for missing categories

We searched all **17,868 dictionary noun meanings**. A suggestion needs a shared Spanish–French concept in WordNet under one of the selected branches. This is a hypothesis to review.

| Branches | Suggested meanings | With reading evidence | With evidence and path | Linked to a card before → after |
|---|---:|---:|---:|---:|
| Original six | 374 | 28 | 19 | 6 → 7 |
| Expanded ten | 503 | 58 | 31 | 9 → 10 |
| Remaining proposals after filtering the ten | 151 | 16 | 0 | 0 → 0 |

The wider probe added food, clothing, furniture and vehicles. It kept the previous 374 suggestions and added **129 distinct ones**. Branch totals overlap. Filtering out known assignments, active rows, conflicts and ambiguous cases leaves 151 proposals. None are automatically added to practice. See the [source audit](LEXICAL-SOURCES.md) for the criteria.

## A1 and A2 comparison

A second check used the [Instituto Cervantes A1–A2 inventory](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/09_nociones_especificas_inventario_a1-a2.htm). We scanned 91 pairs of A1/A2 cells across 20 subject areas. We kept 303 plain lists and excluded 286 items containing phrases, complex formatting or other conditions. This deliberately narrow sample measures exact spellings. It misses inflected words, phrases, synonyms and regional alternatives and can overcount a homonym.

| Sample | Distinct spellings | In dictionary | At least one categorized sense | Earlier reading clue (A1 or A2) | Matching active headword |
|---|---:|---:|---:|---:|---:|
| A1 | 249 | 234 | 91 | 207 | 63 |
| A2 | 308 | 267 | 109 | 195 | 49 |
| Combined, counting shared spellings once | 547 | 491 | 197 | 393 | 110 |

Only six of these 547 spellings appeared in the 151 WordNet proposals. A better next step is to start from a communication goal. There are **26** additional spellings in this sample that already have a single dictionary meaning, a category and early reading evidence but lack a matching standalone card. Four already appear in a card or example. Review those overlaps first. A single dictionary row still does not establish which sense is intended in a sentence. Check the regional phrasing, possible duplicates, and what someone should say with each word. The next pass should also inspect expressions and the terms the dictionary misses. Never convert these counts into a percentage of the language learned.

## Rebuild the comparison

Generate metadata snapshots from both checkouts using `node scripts/metadata.mjs --check --out DIR`. Follow [source preparation](LEXICAL-SOURCES.md) to create both private WordNet files and the expanded queue. Use the [ELELex TSV](DATA-ENRICHMENT.md) privately and a locally saved copy of the Cervantes page. Do not publish the original databases or curriculum text.

```sh
python3 -B scripts/meaning-counts.py --before BEFORE_DIR --after AFTER_DIR \
  --wordnet six.jsonl --expanded ten.jsonl --proposals review.jsonl --elelex ELELex.tsv
python3 -B scripts/pcic-audit.py inventory.html AFTER_DIR ELELex.tsv review.jsonl --review PRIVATE_DRAFT.jsonl
```

The comparison rejects a duplicated or stale source key, a change of dictionary between snapshots, a broken card link and an ineligible proposal. The inventory probe checks the 20 themes and paired level columns. The measured inventory snapshot has SHA-256 `5d61462f6826103e141b56615ed44a9d0001027198af504ff2a859deae60be9a`. Recheck the structure when it changes.
