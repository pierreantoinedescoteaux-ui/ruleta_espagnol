# Word meanings · 1.97.0 candidate

R105, R113 and R287. [Step 1](../scripts/research/word-links/README.md) found 92 correct choices among 100 proposed links in the stronger confirmation sample. The 98% target remains unverified. The decision after that trial was to proceed with contextual review and leave unclear offline links undecided. Only the word grouping in Lexique and Mes mots changes the layout. Approval for release is separate.

## What counts as a link

The inventory covers all 2,520 bilingual vocabulary cards from 1.96.1. Its wordParts function linked 148 of the 754 expressions under the current counting rule. Another 606 had no links. A dictionary noun with an article counts as one headword. In a longer expression every written token has a meaning, including articles, contractions and inflected forms. The AI review used the app's Spanish, French and relevant examples, without the study pack’s generic translations. This gives 754 course expressions with 2,322 links and 97 independently scored set phrases. The original study counted non-function lemmas and omitted some expressions. Its 1,218 links are the measurement sample population only.

The 516 supporting word records include 15 existing cards reused under their prior keys and 501 new meanings. Another 32 existing sentence and word-formation records have permanent references, including 14 phrase units with 30 links. They keep their own review history. Together the three lists have 3,068 IDs. These counts exclude private data, dictionary search results and dynamically composed dialogue lines.

*Comprar un piso* uses the apartment (s0162) and leaves the floor (w1441) alone. *Por favor* has readable parts, but no inferred score and no literal word credit. The first review incorrectly treated *al lado de la fuente* as a single idiom. The dialogue check showed the problem. The unit *al lado de* has its own meaning, and *la fuente* is still the fountain. Keep that place interchangeable.

## Import and editing

The chat adding content owns this entire step. Use Node 24 from the project root. Edit the course source or its pending batch first, then run the editor. Keep the review file outside the repository.

```sh
node scripts/word-review.mjs --prepare > /tmp/word-review.json
# Resolve every word in this JSON file, checking the full French cue.
node scripts/word-review.mjs --apply /tmp/word-review.json
node scripts/content-batch.mjs --write
node scripts/content-batch.mjs --check
node scripts/word-senses.mjs --check
```

1. Preparation includes the catalog and new records in the batch source before generated files exist. To handle a separate JSON array of cards with es and fr fields instead, supply the same input path as the last argument of both review commands. Install those cards in the course before the final checks.
2. Each expression has its French, available examples and ordered words. Check prefilled IDs as well as blanks. Select an existing ID from options. For *visitar el piso*, French *visiter l’appartement* requires s0162, while *visiter l’étage* requires w1441. Set fixed to true for an independently scored phrase or false for a combination. Leave the original card text, ID and token order intact.
3. For a missing meaning leave the word ID null and add a create object. For example, the final word of *tomar un tintico* can be reviewed as follows.

```json
{"word":"tintico","id":null,"options":[],"create":{"es":"el tintico","fr":"le petit café noir","pos":"Nom"}}
```

Repeat the same create object to reuse that meaning within a batch. For a previously unlisted surface, confirm the lemma explicitly with `"reviewedForm":true` on that word after checking the inflection. When a homograph already exists, compare the Spanish and French context before choosing. Neither an exact spelling nor an automated proposal establishes meaning by itself.

4. Applying rechecks the source, generates missing IDs and writes the validated registry. Incomplete decisions, stale input and invalid references fail before writing. Check the diff, rerun preparation for an empty queue, then run the import and release checks. Both the release check and preparation of the offline cache cover direct course edits. They do not change GitHub repository permissions.

The prefixes w, s and t identify course, supporting word and other existing teaching records. Never regenerate IDs from position. Keep IDs on label edits and maintain any old bilingual learning keys. A promotion of a supporting word into the course needs an explicit migration to preserve the old ID, key and progress. See [the registry](../js/word-sense-data.js). The lower-level `node scripts/word-senses.mjs --draft [cards.json]` emits compact proposed rows for inspection.

Run `python3 -B tests/word_import_test.py` to repeat a temporary import. It blocks an unprocessed expression before the cache changes, resolves the apartment reading, creates one new meaning shared by two expressions, rejects stale input and confirms the cache can then be prepared. No test vocabulary enters the course.

## Practice and lookup

In Lexique, open *la estación*. The four meanings retain independent marks, favorites and evidence. In Mes mots, filter *banco* and open one row to see the matching senses. Filtering by a specific meaning can leave just that entry. Existing histories keep their original storage keys. New supporting words are searchable under Mots des expressions and start at Non vu. Viewing or listening earns zero. Practising adds a sense to the practised list. Explicit placement remains a separate learner action.

An unassisted answer credits the actual submitted words once per meaning. A typed gap excludes its displayed frame. Hints, an omitted word or a competing sense cannot supply production evidence. Active recognition and assisted practice keep their existing lower bands. A component estimate is displayed with ≈ and never writes a successful recall. Reviewed clock frames and independently taught subphrases retain their scheduling keys.

Private additions are resolved on device. A full bilingual match can reuse reviewed links. A new expression gets only unique, literal matches with corroborating French words. *Comprar un libro* with *acheter un livre* can resolve comprar and libro while un stays open. A known Spanish expression with a conflicting cue stays unresolved. No personal text leaves the profile. Free prose without a target ID still depends on local context rules.

## Reproduce the generator trial

Use the user-supplied generator-v2 folder locally with Python, then compare the output against [the fixture](../tests/fixtures/generated-senses.json).

```
python3 -B scripts/research/word-links/generator.py /path/to/generator-v2 > /tmp/generated-senses.json
diff -u tests/fixtures/generated-senses.json /tmp/generated-senses.json
node --test tests/word-senses.test.mjs tests/sense-production.test.mjs
python3 -B scripts/smoke.py --only word_meanings shared_mastery quiet_search
```

The generator draws from 20 reviewed action contexts covering ten pairs of competing meanings. Select the ID before inflection and bind it with `generatedSlots(text, bindings)`. A repeated word requires a UTF-16 start offset. Pass the resulting support to `observeSentence` with the learner’s submitted Spanish. The tests check zero for display, one contextual success after production and zero for competing readings after export and import. This verifies attribution on known targets. It does not measure autonomous disambiguation, validate all generator output or prove learning.

## Integration findings

The 412 px test profile showed *70 % estimé* on the open apartment card and *≈70%* on its collapsed row. Opening *por favor* marked the expression as seen at 0%, with both parts at Non vu. Only the album and display flags changed. The review schedule stayed intact. The grouped station, entrance and bank rows were also checked at 320 px. These are simulated profiles.

Early integration checks caught a missing clock-frame credit and premature lesson completion. Repeating *a las* must credit the time frame while a hinted hour stays unchanged. Practising *contar hasta diez* must continue through the requested recalls and context even after its parts earn credit. Private measurements keep their own schedule. A repeated error on *corredores* now schedules the runner meaning alone. The nine focused files passed 63 tests after these corrections.

The [first parallel run](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/actions/runs/53185859934) exposed two timing or navigation assumptions about grouped rows and a timeout in café scoring. The revised checks expand tomar before opening its conjugation, wait for the three distinct entrada keys and keep café feedback visible. The local offline check also passed in isolation after a timeout. All [321 checks](test-runs/2027-01-01T192054Z-full.md) passed together in [the final parallel run](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/actions/runs/53186573294) at 1a9b28b, including the editor introduced in f782171. A fresh code or content combination needs its own verification.

## Release decision

The designated deployment chat owns integration and release. The branch is based on b4c6b81. Before release, recheck the tip of main and reconcile concurrent UI changes, the service worker version and inventory. Repeat integration checks on the combined tree. No production or physical phone verification is implied by a local mobile run.

**2. Do you approve having the deployment chat merge this work with the latest main and deploy Ruleta once the combined checks pass?**
