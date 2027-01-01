# Recurring content checks

When a supporting term becomes a full study card, verify the original key, primary example, saved review, phrase and tap lookup together. A standalone reply like *no* also appears as a negator. Check both the reply and a contrary sentence such as *No puedo*, including the dialogue preparation screen. Run `node --test tests/{conversation-bridge,word-parts,verb-prep}.test.mjs`. [Examples and regression notes](CONVERSATION-BRIDGE.md#regression-checks-after-integration)

For every expression, [review each meaning at import](WORD-SENSES.md#import-and-editing). Confirm the exact bilingual pair and each surface span before checking practice and repair in [word-parts](../js/word-parts.js). Check a second meaning, plural or contraction, an isolated wrong part, a private homograph, a hint and a reload. Run `node --test tests/{word-parts,strength,measures}.test.mjs`. A substring can be misleading. Keep *por la pista de baile* separate from a running track and *hace dos días* separate from *hace ejercicio*. Never credit an utterance twice for one meaning.

For an existing category use the [R134 shortlist and replay](CATEGORY-WAVE.md#reproduce-the-run). Check all new words in recognition and recall, the complete first rotation at the selected pace, all old tier records, and every allowed dialogue substitution in both the guided and mixed players. A dictionary conflict can block a general hint even when a specific course use is confirmed.

When a bulk import source, selection rule or test changes, update the [visual import report](WORD-PIPELINE.md) and replay instructions. Preserve the baseline and separate software checks from language approval. Regenerate the diagrams from verified aggregate counts only.

Before repeating a vocabulary search, use the [offline discovery index](DISCOVERY.md). Check the source hashes for freshness. A nearby word, matching headword or category vote can guide discovery but cannot authorize a grade.

Use the first section even for **one new word**. For a **new or expanded subject**, run both sections. For a fix, reproduce the original case and try a second subject where the same failure could occur. Record one sample, its expected result and any unresolved risk in the existing topic trial. Counts can find gaps. They cannot establish that a sentence sounds natural.

For a [batch import](EXPANSION.md#repeat-a-small-batch), run the source check before writing. Reject shifts to old slot indices, senses or paths. Restore a learner at Bronze, Silver and Gold. Confirm that previously earned medals and studied lists survive. Inspect additions in the next tier or Libre.

For foundation imports, use the [repeatable wave](FOUNDATION-COVERAGE.md#repeat-a-vocabulary-wave). A regression belongs in the narrowest shared check that can catch the next occurrence. Route unusual meaning and regional decisions to a language reviewer after automated checks.

For [model-suggested alternatives](CONCEPT-PILOT.md), check the specific sense and read a counterexample that changes only one fact, such as who sent the message or morning versus evening. A parent concept, shared translation or high similarity alone cannot authorize credit. Keep a missing sense unresolved.

When a word could fill a [shared concept or secondary category](MEANING-MAP.md#reuse-on-the-next-lesson), use the offline proposal check on the active export. Check for a misleading shared concept (*aprender* and *enseñar*), a wrong broader category (*el archivo* as furniture), and an omitted link. Exercise both wordings, agreement, credit, preparation and replay. A repeated variant within one intent should never invalidate a correct reply.

## Adding vocabulary

For R149, run the [answer coverage report](MEANING-MAP.md#repeat-the-comparison) on new cards and inspect changed examples. Include a neighbouring sense and a changed fact or agreement as negative tests. Check specific region prompts, ambiguous dialogue options, the actual credited word and continuation without a due date. The shared resolver applies reviewed slots automatically.

**Before adding a second wording** check the target in each direction. Group the French heading by meaning in [the answer rules](../js/phrase-variants.js). Require both a matching cue and a reviewed Spanish form. For sentence use, write the precise condition and a counterexample. Try the alternative in a complete reply as well as alone, especially where noun gender changes. Check which card actually got recall with [import-check](../tests/import-check.test.mjs). Keep uncertain cases out of that particular exercise. A good standalone label can coexist with a bad example.

**Check overlap.** Try an answer shared by two groups, then a neighbor valid in only one. Verify the score after export and restore. A museum *boleto* must leave the bus card alone. Include a word such as *señal* when testing contractions so an internal *al* stays intact. A related vocabulary category needs a category link, while a related situation needs a context link. Open both directions. [Regression cases](../tests/study-lessons.test.mjs).

**Before closing a batch** check the [source lookup](WORD-REPLAY.md#trace-or-withdraw-a-batch). Compare prior keys, tags and context changes. A fresh group can change several older groups through shared vocabulary. Inspect those links once and keep the original histories. Run both the example and dialogue gloss checks. Each samples words the other can miss.

The [5,000-word test and staging procedure](SCALE-TRIAL.md) exercise two meanings of the same word, a counterexample, and a novel context. Check the supporting words as well as the target. Keep unrelated senses separate when an abbreviated French cue merges two dictionary entries. A high alignment score or a simulated review cannot authorize release.

For [bulk imports](BULK-TRIAL.md), choose targets before retrieval. Check all candidate readings against examples before truncating. Flag competing words such as *azul* for *bleu* in *azul oscuro*. Repeat the clean load after injecting a duplicate and an incomplete last row.

Before repeating a lookup, check the [offline production tools](PRODUCTION-TRIAL.md). Validate sentence role as well as spelling, supporting nouns in both languages, longer expressions, negation and collisions. Keep evidence outside live files. Drafts need language and rights review. Run `python3 -B tests/production_trial_test.py` after changing the process.

| Risk and example | Check before publishing | Existing regression |
|---|---|---|
| A second meaning silently replaces the first. | Search the bare spelling and article. Add the second meaning, reverse the order, verify different roles with the same translation, rule out a competing answer in both directions and restore both histories. Try a sentence with no decisive cue and two occurrences with different cues. | [Multiple meanings](../tests/sense-boundaries.test.mjs) |
| A spelling points to the wrong meaning. *Paso* can mean pace, a dance step or a form of *pasar*. | Compare two real sentences. A tap, an exercise and credit in Mes mots must agree on the same meaning. Keep private and unrelated senses separate. For *llevo dos horas*, explain duration and give no carrying credit. Leave unresolved senses explicit. | [Sentence meanings](../tests/sentence-senses.test.mjs) |
| A word exists only as an infinitive or a singular noun. | Tap the actual forms in the prompt and correction, including plurals, gender variants, a conjugation like *llegó* and a gerund like *esperando*. Show French meaning with the lemma. Check accent variants without merging different words in the catalog. | [Gloss](../tests/gloss.test.mjs) and [library](../tests/library.test.mjs) |
| The same meaning is learned twice, or a component is mistaken for a whole expression. | Check existing and fresh profiles across two units. Reuse the same ID for shared meanings. Vary a known number in *dos kilómetros*. Teach a distinct idiom as a unit. Keep common descriptors usable without tagging every topic. | [Links](../tests/connections.test.mjs) and [adaptive review](../tests/adaptive-review.test.mjs) |
| A shared cue hides alternatives, or a phrase teaches a false component. | Run `node scripts/foundations.mjs --review`. Test both directions, one close distractor and competing microphone results. Try the same sentence with a conjugated verb. A soup recipe cannot give prescription credit. Keep evidence for independently correct components. See [the examples](../tests/import-check.test.mjs). |
| A prompt permits another answer, or the wrong part gets penalized. | Check a valid alternate, an accent omission, a wrong form and two separate errors. Distinguish one Sunday from a recurring habit in the French cue. *Yo siempre correr los domingos* needs a conjugation correction. Only isolate *corredores* after repeated, identifiable misses. | [Answer parts](../tests/answer-parts.test.mjs) and [targeted repair](../tests/part-practice.test.mjs) |

Run `node scripts/metadata.mjs --check` and `node scripts/audit-gloss.mjs`. Review mismatches in the [metadata workflow](METADATA.md). An available translation still needs a meaning check.

For growing categories, compare the complete bilingual entries in the book with the current catalog on both online and offline routes. Check a specific old meaning and a new one. Keep the agreed minimum, allow more reviewed cards and reject duplicates. See the [body book checks](INDEPENDENT.md#22-december-2026--integrated-verification).

## Adding a subject

| Risk and example | Check before publishing | Existing regression |
|---|---|---|
| A generated dialogue is listed but starts Mix. | Start from the unit after recall and through the dialogue selector. Check the actual speaker, options and summary even if the unit has no social roles. | `batch_orders`, `round-chain`, `content-batch` |
| A category is registered as a context and breaks the way back. | Verify the type of **both** endpoints before adding links. Include `tests/connections.test.mjs` in the subject pass. Look for an exact search query whose former destination a new alias might displace. |
| A related category leaks into a unit or another unit takes over. | Check membership separately from navigation. A knee can support running and gym. Other body parts need their own justification. Search, Home and related links must open the same unit. Resume the earned batch after a manual detour and go back one level. | [Links](../tests/connections.test.mjs) and [mobile flows](../scripts/smoke.py) |
| An action, object or agreement does not fit the sentence. | Preview two draws and a branch. Check the verb, article, gender, number, place, register and French cue together. Inspect one empty or narrow pool. Ask to take turns at the gym without forcing equipment, sets and reps into every exchange. Check another setting such as a café. | [Roles](../tests/social.test.mjs) and [scenarios](../tests/scenario-engine.test.mjs) |
| A learner is asked for unseen material, shown an unrelated prerequisite or credited for reading. | Try a fresh and a returning learner. Show new words before recall. Check the actual branches in this draw. *Nos vemos* needs *ver* while *quedamos* needs *quedar*. Check an assisted answer and an independent one. Dialogue-free categories should finish naturally. | [Preparation](../tests/verb-prep.test.mjs) and [guided practice](../tests/guided-pass.test.mjs) |

Run `node scripts/preview-subject.mjs Gym --summary` with the relevant title, then inspect the actual turns. Run `node scripts/audit-replay.mjs` and `node scripts/check-pilots.mjs`. Finish the [topic checklist](TOPIC-WORKFLOW.md) and [editorial review](RELATED.md).

## When someone shares a report

1. Treat the voluntary export as feedback data. Keep the file, names, private vocabulary and raw notes out of Git. Match repeated exports by report ID, compare dates for edits and use the release, exercise and prompt to reproduce the issue. A thumb alone is a signal, never approval or a confirmed bug.
2. **Local** means the translation, cue or allowed variant is specific to that sense. Fix the smallest content entry and keep a contrasting example. Accepting *el domingo* universally would lose the difference between a date and a habit.
3. **Reusable** means another subject can fail through the same lookup, filter, template, route or scoring rule. Add a focused regression with a second example, fix the shared implementation and update the relevant row above. If uncertain, preserve the example and mark it unverified.
4. Record the public-safe outcome and a short way to test it under the existing [review ID](REVIEW.md) or create one for a new request. Keep Android-only observations open until checked on a device.

### Personal additions at release time

On each release, check for a new export that the learner explicitly shared. The app stores personal data on the phone. A deployment cannot access it. Under **Réglages → Mes retours → Retours + mes ajouts**, the learner can export visible reports with incomplete sheets, or choose all additions for an audit. The plain text log alone has no vocabulary. Keep inputs and replies outside Git.

Run `node scripts/fill-additions.mjs ../private/export.json ../private/suggestions.json` with an existing private directory and a new output filename. The offline helper checks every row against the current course using the editor’s bilingual identity rules. It outputs suggestions only for eligible gaps, without the reports. It cannot select a sense for an untranslated draft. Manually review the suggestions, unresolved words and any proposed examples. Never publish personal vocabulary. Return the reviewed file for **Importer les compléments → Appliquer**. The phone skips changed cards and validates the additions again before saving.

Check `node --test tests/notebook-exchange.test.mjs` and `python3 -B scripts/smoke.py --only notebook_handoff personal_words notebook`. Include an unrelated sense, a changed card, an incomplete example pair, a draft and a repeated import.

### Locating a report

The `#` value identifies one report. Search for that ID to find the same report in a later export. Each record also has a line of named fields for grouping related reports. For example, `page=free-round topic=run mode=talk level=1 scenario=run-plan` plus `turn=2` points to the second exchange of a particular scenario. Start in `js/free.js`, then check the scenario definition and the captured cue. The draw number alone cannot reproduce random choices.

For `page=v-play form=comer|pret|0`, inspect the Roulette result, tense and person. In `page=rule-room`, search by `rule` and `exercise`. For a level book, check the topic, level and kind filters. A reference identifies the active screen, not the learner’s intention. Read the optional note before deciding whether the problem involves the wording, control or scoring. For a new surface, register stable identifiers with `tagFeedback`, reset them on each change of exercise, and keep user input out of those fields.
