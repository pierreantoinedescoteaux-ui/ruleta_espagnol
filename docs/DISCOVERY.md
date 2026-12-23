# Discovery index for the existing course and dictionary

**R133 · 1.54.0 source data · working database for lesson preparation.** The live app still uses the [reviewed map](MEANING-MAP.md). Earlier work restricted *collecting* suggestions as tightly as *publishing* them. Keep the complete candidate set offline so a new lesson can start with a lookup. Only reviewed changes belong in exercises.

| Records with this information | Course cards | Dictionary senses |
|---|---:|---:|
| Original record preserved and five nearby headwords indexed | 2,111 | 29,887 |
| At least one bilingual WordNet concept candidate | 1,107 | 12,983 |
| Exactly one such candidate | 391 | 6,943 |
| At least one broader concept for a candidate | 942 | 10,667 |
| Another expression sharing a possible concept | 626 | 5,972 |
| Same Spanish headword, different gloss to inspect | 682 | 10,406 |
| Additional subject shortcut via an existing category | 504 | 431 |

Columns overlap because a course card can already correspond to a dictionary entry. **760** dictionary rows already point to cards. The index preserves those links. It proposes category links for **1,009** dictionary entries, including **587** without an existing path. The other 422 already had a path. No category was overwritten. Category proposals that conflict with a known placement stay on hold. The shortlist is useful for discovery even without a category.

## What is safe to reuse?

- *La rodilla* has a direct link to running and the pharmacy, and a shortcut to the gym through **Parties du corps**. A shortcut never changes the vocabulary required to finish the gym lesson.
- The course *el archivo / le fichier* and dictionary *archivo / Archives* are related by spelling and retain separate IDs. The furniture suggestion for the file remains on hold. A shared dictionary concept can still be misleading.
- Similarity alone can rank *la llave* near the Wi-Fi meaning of *la clave*. Check the prompt and the actual grammatical role. Never import nearest words as accepted replies or distractors automatically.

## Regional labels

The first run grouped *el morral* (backpack) with *el mesero* (waiter). Excluding trailing **(Colombie)** and **(Espagne)** from the similarity input preserved the source labels. *La mochila* and *el bolso* ranked first and second afterward. Links between two labels with **(Colombie)** fell from 445 to 18. This measures sensitivity to regional notes. Unrelated suggestions can still appear among the five, even for *el morral*.

## Category check

Each row used the five nearest other Spanish headwords in its word class, based on the Spanish and French labels. Exclude copies linked to the same course card. Only original paths can vote. Compare the proposed path to the existing primary path when at least three agree. The target’s own path never votes.

| Agreeing neighbours | Exact path matches | Comparisons |
|---|---:|---:|
| 3 | 490 | 651 |
| 4 | 273 | 307 |
| 5 | 201 | 203 |

The two unanimous differences were *libro-arte* (art or cultural heritage) and *ácido araquídico* (chemistry or biochemistry). Both show why another category can be useful without replacing the first. These numbers describe the subset with votes and a known placement. They do not measure accuracy on unclassified senses or synonym equivalence.

## Repeat locally

Use Python with NumPy and the [pinned E5 and WordNet setup](CONCEPT-PILOT.md#method-and-replay). No translation API, NLLB, Marian or per-row language model calls are needed. Set the external folder containing the WordNet tables and e5 subfolder as `graph`. Run from the checkout with an unused external output directory.

~~~sh
work=$(mktemp -d ../discovery.XXXXXX)
node scripts/metadata.mjs --check --out "$work/export"
OPENBLAS_NUM_THREADS=2 TOKENIZERS_PARALLELISM=false python3 -B scripts/enrich_catalog.py \
  "$work/export" "$graph" "$work/cache" "$work/discovery.sqlite"
python3 -B tests/discovery_test.py
~~~

Reuse the same cache for an identical set of labels and model. The script refuses to overwrite a database. Keep the database local for authoring. Original row data, input hashes and source notices are stored inside. See [dictionary attribution](DICTIONARY.md) and [source conditions](LEXICAL-SOURCES.md#sources-and-reuse). Store references using the pair of source and source_id, since integer keys are internal to one build.

~~~sql
SELECT neighbour, gloss, shared_sense FROM discovery
WHERE source='course' AND es='el morral' ORDER BY rank;

SELECT e.es, e.fr, c.title, c.via FROM context_link c
JOIN entry e ON e.id=c.entry_id WHERE e.es='la rodilla';

SELECT e.es, e.fr, s.label, s.support FROM suggestion s
JOIN entry e ON e.id=s.entry_id WHERE s.status='candidate'
AND s.reason='peer_vote' ORDER BY s.support DESC LIMIT 20;
~~~

Review conflicting cases and unfamiliar meanings first. Keep learner data private. Removing the generated database leaves the app and all progress untouched.
