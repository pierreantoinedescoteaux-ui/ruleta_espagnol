# One meaning in three activities

**[Current expansion · 1.78.0](DIALOGUE-EXPANSION.md#finding-alternatives)** · The original study below used a smaller inventory. The current comparison holds the course constant at 2,520 cards. It measures accepted responses separately from related suggestions.

**Ruleta 1.54.0 · original study · [Checks and open questions](REVIEW.md#using-the-meaning-map--1540) · [Test history](TEST-STATUS.md) · [Earlier model study](CONCEPT-PILOT.md)**

Take *el morral* in **Objets perdus**. Its meaning here is a backpack. *La mochila* names the same thing in the hiking lesson. Both belong to **Sacs**. A shopping bag belongs there too, but it cannot replace the missing backpack. Each expression keeps its own evidence.

## Try it

For a portable, unscored comparison, run `node scripts/meaning-sheet.mjs > /tmp/ruleta-exemples.html`. It uses the current course pairs and captures the actual generated turns under controlled choices. Open **Dialogues**, switch **Perte / Vol** or **el morral / la mochila**, then turn the French text on and off. In the app, use the checks below.

1. Search **Objets perdus**, open the book and expand **el morral**. Type *la mochila*. Compare the note about Colombia with **Voir la réponse** on a different pair. A reveal counts as exposure. A correct first production credits the word you supplied. An unknown alternative invites a retry without a penalty.
2. Open **Autres mots · Sacs**. Save a useful word with the star and find it in **Mes mots**. Similar items can be worth studying even if they would be wrong answers. The list prioritizes unseen and weak words. It appears only where there are suggestions.
3. Replay **Signaler une perte ou un vol**. The item varies. With a black backpack, either *Perdí la mochila negra* or *Perdí el morral negro* works. Try a different color or *la mochila negro*. Check that the next speaker keeps the same bag and color. In **Dépannage Internet → Rétablir la connexion**, *la clave* and *la contraseña* both fit a password change. A door key, *la llave*, does not.

## When one card belongs in several places

*La rodilla* means knee. It belongs in **Parties du corps** and in situations such as running or explaining a pain at the pharmacy. **À la salle de sport** links to the body vocabulary too. All routes to that meaning share its progress. This is useful even if a workout only needs a handful of body parts.

*El archivo* can refer to a collection of records or a place that houses them. In the course sentence *¿Puedes abrir el archivo?*, the French cue is *le fichier*. That card describes a computer file. A physical filing cabinet is commonly *un archivador*. The furniture suggestion did not fit this particular card. The app has no separate archive or cabinet lesson for this spelling. Keep any new sense separately labelled and reviewed.

## What changed

| Layer | Scope on this build | Boundary |
|---|---|---|
| Discovery | 2,037 of 2,111 existing course cards have another study item. | Prefer a reviewed secondary category. Otherwise require the same full primary category path and word class. Leave 74 cards without a suggestion. |
| Extra metadata | 147 cards have a secondary category, 51 have a concept ID. These sets overlap, covering **160 distinct cards**. | The 21 secondary categories group material across lessons. A concept links particular senses. Several have only one available course expression. |
| Spanish recall | 21 two-way practice pairs across 42 existing cards, each with a usage note. | Nine pairs reuse earlier groups. Twelve are new study links. A regional cue can still require a particular expression. Prevent competing synonyms as quiz distractors. |
| Dialogue | Two existing scenarios have reviewed variations. | The report rotates through plain and black items with alternate wording where permitted. Wi-Fi alternates two access terms. Other scenarios retain their own rules. |

The 1.53.0 and 1.54.0 active exports match row for row after removing the optional `field` and `concept` attributes. The dictionary is unchanged. This expands what can be practised without adding cards, changing tiers or creating a new store for learner progress. Personal entries are excluded from automatic grouping.

The phone loads rules and builds the related-word index on first use. The extra JS, CSS, page and worker total 21,746 bytes before compression and 8,512 bytes when each file is gzipped separately. These are build differences from f3f0d78, not timings on an Android device. Model files and proposal lists stay outside the app.

## How reliable is the automatic part?

The [offline script](../scripts/concept_candidates.py) joins existing Spanish and French labels within the same part of speech. It keeps all matching WordNet senses. A broader category must be common to all the joint readings. The script can rank existing terms with multilingual E5, putting terms that share a joint sense first. It writes a private review file. The app uses only the [reviewed rules](../js/meaning-map.js).

**Finding a second expression.** We hid the practice group from the ranker. For each of 21 known pairs we tried both directions, looking among the existing course cards. A hit means the expected partner appeared in the list.

| Method | First suggestion | First five |
|---|---:|---:|
| E5, bilingual labels and word class | 29 / 42 | 39 / 42 |
| Prefer a shared bilingual sense, then use E5 | **40 / 42** | **41 / 42** |

The dictionary alone connected 17 of the 21 pairs. E5 ranked *la bolsa* above *el morral* for *la mochila*. Prioritizing shared senses fixed that. Both directions of the Wi-Fi pair still missed first place. These are known positives from the course. This test cannot tell us the proportion of new suggestions that are safe synonyms. For example, the dictionary also connected *aprender* and *enseñar*, which reverse the learner and teacher roles.

**Assigning categories.** Of 2,111 cards, 391 had one shared WordNet sense, 716 had several and 1,004 had none under these lookup rules. Phrases and unsupported word classes are included in the last count. This measures lookup coverage. It says nothing about how many cards have translations in Ruleta.

Seven broad categories could be compared directly. There were 69 proposals, of which 68 were retained. One suggestion, *el archivo* as furniture, was wrong for the computer file in this lesson. The script missed 14 other reviewed links, including *el bus* and *la rodilla*. The other 2,028 cards fell outside this comparison. The same review informed the app rules, so this is a reconciliation with the trial set. Test unseen imports separately before automating acceptance.

## Reuse on the next lesson

- Inspect both languages, the example and one plausible counterexample. Keep a new sense separate. A label such as *la muñeca* can refer to the wrist or a doll. Keep category, dialogue role and answer permissions independent.
- For a new pair, add the usage note and verify both directions with [the shared checks](../tests/meaning-map.test.mjs). Do not infer transitive answers. A second expression may be useful for practice even when it cannot replace the first in a particular sentence.
- For a dialogue, check the exact role, agreement, both branches, preparation, actual spoken credit and restoration of an older draw. Preserve slot order. A new wording index defaults to the original for old saves. Repeated spellings inside one reply count once. Preserve ambiguity between different intentions.
- Keep private proposals outside Git. [WordNet source and reuse notes](LEXICAL-SOURCES.md#sources-and-reuse) and the [previous study](CONCEPT-PILOT.md#method-and-replay) describe the pinned data files. Only the optional ranking step needs the E5 tokenizer, model and Python inference packages. No translation service or private learner data is required.

~~~sh
# Run from the repository root. Set graph to the external WordNet folder.
out=$(mktemp -d)
node scripts/metadata.mjs --check --out "$out/export"
python3 -B scripts/concept_candidates.py "$graph" "$out/export/active.jsonl" "$out/graph.jsonl"
# Optional local ranking with the E5 environment from the earlier study
"$py" -B scripts/concept_candidates.py "$graph" "$out/export/active.jsonl" "$out/ranked.jsonl" --e5 "$graph/e5"
python3 -B tests/concept_candidates_test.py
node --test tests/meaning-map.test.mjs
node scripts/check-pilots.mjs
python3 -B scripts/smoke.py --only meaning_map foundation_rounds
~~~

## Which answers count in 1.58.0

An ordinary question about *la voiture* accepts *el coche* as well as *el carro*. A question that specifically requests the Spanish usage in Spain keeps its original target. For clothing, *los zapatos* fits a general French prompt for shoes. For *les chaussures de course*, keep the qualifier, for example *los zapatos para correr*. *Juego al tenis* remains about the sport.

The [reviewed alternatives](../js/accepted-answers.js) apply through the [same resolver](../js/phrase-variants.js) in word recall, placement, eligible spoken gaps, sentence practice and dialogue. A new example can use a reviewed slot when the Spanish form and French cue agree, the surrounding construction fits, and the rest of the answer stays intact. Allow one substitution at a time. A dialogue must still have one unambiguous intent. Multiple-choice exercises exclude competing accepted answers. Exercises explicitly targeting a spelling or a particular expression keep their restrictions.

A correct alternative passes the question. Only the form produced can earn independent recall. If there is no identifiable matching card, leave the original at exposure without inventing an interval. The answer screen can still show the course wording. Keep the next button available even when there is no new due date.

### Repeat the comparison

- Run `node scripts/sense-links.mjs --coverage` against the current catalog. Add `--examples` to inspect real bilingual sentences. Use `--peers` to review dictionary candidates. Both options are local reports.
- The **dictionary review score** counts four checks. A candidate shares the full normalized French heading, has the same word class, has a reviewed Spanish alternative for this cue and passes the production grader. A perfect score is an audit result, not a statistical probability. A translation, similarity rank or shared WordNet sense alone cannot enable an answer. The app uses reviewed rules offline. A term may have a different accepted reading even if this dictionary row fails, such as *rosa* as a colour versus a flower.
- For a before/after comparison, save the self-contained 1.57 module with `git show 3548fe3:js/phrase-variants.js > ../baseline-157.mjs` and run `node scripts/sense-links.mjs --compare ../baseline-157.mjs`. The comparison exercises answers and checks stored recall after export and restoration. Run `node --test tests/accepted-answers.test.mjs` for counterexamples and coverage.
- On the same 2,303 course cards, the resolver went from 33 to 161 prompts with alternatives. The increase comprises 108 direct cues and 20 phrases. There were 264 new accepted strings including optional articles and zero removals. The 234 distinct Spanish example lines reached by the new sentence rules include prior special cases such as the colours. Separately 84 of 29,887 dictionary entries matched reviewed word rules. No new cards were imported.
- The local cross-check found 458 candidate links by French heading. Of these, 45 passed all four checks. The other 413 were left as suggestions for those particular dictionary readings. Inspect the meaning before extending a rule. *El diario de mi abuela* can be a personal diary, and *estudiar fotografía* can refer to photography as an art.
