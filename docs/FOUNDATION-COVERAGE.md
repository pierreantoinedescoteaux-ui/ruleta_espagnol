# Vocabulary and alternatives · 1.51.0 release

[Try the changes](REVIEW.md#spanish-in-context--1510-preview) · [Dated checks](TEST-STATUS.md) · [Previous count](A1-A2.md) · [Backlog](BACKLOG.md)

**What changed.** 573 additional bilingual cards bring the offline catalogue to 2,040 practice cards in 60 topics. Nineteen existing topics gained cards. Seven new ones start with 20 Bronze cards each. All 13 broad vocabulary priorities still have at least 20 meanings. Published to the same site as 1.45.0.

| Search | Try |
|---|---|
| Quand et où ? | Locate something and choose a time. |
| Donner son avis | Compare options and explain a preference. |
| Raconter une histoire | Connect the stages of a story. |
| Monter un projet | Choose a task, agree on a time of day and deliver the document. Includes a Bronze conversation. |
| Décrire un lieu | Describe a neighborhood or building. |
| Parler des autres | Describe people, relationships and who needs help. |
| Se faire comprendre | Clarify a misunderstanding. |

## What the counts mean

A **meaning** is a Spanish practice target paired with a particular French sense. There are 2,039 distinct Spanish–French pairs. The existing two cards for *rápidamente* teach word recall and word formation separately. They keep their own identifiers. It can be a single word or a construction. Two examples of the same meaning are one card. Sharing it with another topic adds a placement. This version has 2,670 bilingual examples, up from 2,097. New targets include 245 nouns, 232 expressions, 39 adjectives, 29 adverbs, 11 verbs, 7 pronouns, 5 prepositions and 5 conjunctions. All have a French label, word class, category path and paired example. Only a subset belongs in a reviewed dialogue role.

**Curriculum reference.** The [Instituto Cervantes A1–A2 inventory](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/09_nociones_especificas_inventario_a1-a2.htm) has 547 distinct simple spellings in the lists our parser can compare. All 547 have a playable headword. A second reading of those spellings in their subject areas led to 25 more specific uses, including a recipe versus a prescription and a leaf versus a sheet of paper.

We also rechecked all 286 entries with examples, restrictions or alternatives. Every one retains a [linked exercise](../data/practical-uses.json). We added 260 more targets against 163 of those references, 77 linked to A1 and 183 to A2. The reference locates a use. It does not assign the entire word a level. The rest of the additions came from independent everyday vocabulary and the sense review.

The number of entries with at least one unmatched token fell from 45 to 16 including linked examples. Here are all 16 decisions, by local reference number. Keep this comparison literal so an editorial exception never silently raises a score.

| References | Why a spelling remains unmatched |
|---|---|
| 50, 53, 227, 311 | Sample place names, number labels and a cross-reference. The examples already use a country, an age, reading and a room count. |
| 78, 179, 191, 204, 294, 378, 397, 411 | Affixes, inflections and grammatical constructions. Prefer usable forms such as *exmarido*, *un error*, *¿a qué te dedicas?*, *se cambia de casa*, *me siento mal*, *el pelo sucio* and packing for a trip. Review the reflexive forms separately before adding full paradigms. |
| 282, 319, 344 | Modern spelling or an abbreviation. Use *guion*, *la televisión / la tele* and *el supermercado* in examples. The shortened forms still need their own recognition decisions. |
| 200 | The example teaches an office role and equipment. The optional wording in the source remains outside that example. |

**Independent frequency comparison.** The [ELELex research file](https://cental.uclouvain.be/cefrlex/elelex/download/) supplies an additional sample of common spellings. Use at least 20 document occurrences summed over A1 and A2 for one spelling and part of speech. Keep lower-case single Spanish words and deduplicate across tags. Count each once under its strongest evidence, preserving accents. The two inventories overlap. Never add their totals.

| Strongest matching evidence | 1.50.4 | 1.51.0 |
|---|---:|---:|
| Whole target after removing a noun article | 380 | 549 |
| Part of another target only | 57 | 147 |
| Main example only | 61 | 1 |
| No literal match in those fields | 210 | 11 |
| **Total spellings in the sample** | **708** | **708** |

The 12 spellings outside practice targets include a name component in an example, four alternate forms or spellings, four isolated letters or names, an apparent annotation anomaly, a Spain-specific pronoun and a less useful verb. Keep the source words in a private review queue. A component hit alone cannot show whether someone can recall the word independently.

**Scope.** These are bounded vocabulary checks. The 26 A1 and 25 A2 objectives still have two situations each. Unfamiliar speakers, writing and unprompted follow-ups need learner evidence. Eight contexts have generated Bronze conversations in the checked set. A read-only [B1 probe](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/09_nociones_especificas_inventario_b1-b2.htm) found 95 whole targets, 24 components, 18 example-only hits and 366 unmatched simple spellings, with 452 more complex entries to interpret separately. Start that work with a small topic after reviewing the new A1–A2 material.

## What a shared French cue permits

*À une allure tranquille* accepts *a paso suave* and *a un ritmo suave*. Keep the verb, time and speed intact. *El paso básico* is a dance step. *El ritmo básico* cannot replace it. The same safeguard applies to a dialogue choice and to contradictory microphone guesses. A valid equivalent passes. The scheduled word recall belongs to the wording produced if it has a card. The other spelling stays eligible for later recall.

The [import check](../scripts/foundations.mjs) found ten shared French prompts. Five have reviewed equivalents under the relevant cue. Five still require judgment. A shared French translation is insufficient evidence for substituting school types, adjectives or verbs in arbitrary sentences. [Near-synonym explanations](BACKLOG.md) remain planned.

## Plan and stopping conditions

1. **Recheck the whole inventory.** Read all 286 entries that have alternatives or restrictions, including the 45 flagged by the last comparison. Reuse equivalent lessons. Supply missing meanings, natural alternatives or a documented editorial decision. Keep grammar markers, place names, regional equivalents and unrelated word senses separate.
2. **Cross-check common words.** Use local ELELex evidence to expose gaps that the topic list misses. Set the comparison to 20 document occurrences summed across the two early bands for a spelling and part of speech. Check the actual targets as well as examples. Review false positives and omissions. Retain natural expressions where the object or construction teaches the meaning. Keep frequency evidence private.
3. **Compile and practise.** Reuse the existing metadata, lessons, artwork, progress system, audio, search and map. Add a conversation only where the role pools make sense. Check French cues and translations, example reconstruction, safe evidence, recognition, lookup, replay and old saves. Stop expansion on a broken check and retry after a fix.
4. **Measure and decide.** Compare the same sources before and after. Record sizes, timings, limits and independent checks. Rehearse a B1 extension only if the A1–A2 additions are stable. Do not award proficiency from coverage. Preserve the phone deployment and its five manual checks.

## Repeat a vocabulary wave

**Fast pass.** Start with the [existing content checks](CONTENT-CHECKS.md). Keep the [source and license notes](COVERAGE.md) with the workflow. The external teacher references are used locally for comparison. The repository holds original lesson material and aggregate outcomes. Start from a clean preview checkout and a private folder outside it.

1. Save a baseline with `node scripts/metadata.mjs --check --out "$before"` in the previous build. Keep released source batches intact. Use a separate file like [lost-property.json](../data/lost-property.json) for a new topic. Register it in [the compiler](../scripts/foundations.mjs) and add its file, release and count to [the source index](../scripts/import-trace.mjs). Use the same separation for additions to an existing topic and register their row format in both tools. The historical [addition rows](../data/spoken-additions.json) begin with a reference and topic number. Group rows hold the Spanish target, French cue, English search label, paired examples and word class. Reuse existing bilingual pairs through the topic's reuse list. Verify that lookup returns the original batch for a shared card.
2. Run `node scripts/foundations.mjs --review` **before writing**. Resolve duplicate prompts, missing targets, bad references and unused annotations together. A shared cue printed with `accepted:false` is a request for inspection, never an automatic alias. On the same machine, seven in-memory scans had a median of 15 ms for 1,377 compiled rows and 127 ms with 10,000 synthetic rows added. This measures only the initial conflict scan, excluding startup, editorial work and browser tests.
3. For each ambiguity, compare the precise French sense, usage and closest wrong answer. Store approved constructions in [phrase-variants.js](../js/phrase-variants.js), and nonliteral components in [sentence-memory.js](../js/sentence-memory.js). Test taps, mixed sentences, response selection and the words that actually gain evidence. A close alternative that changes intent still requires review. A spot check of a single prompt can miss another mode that handles conjugation differently.
4. Compile in a working copy. Regenerate metadata, then run the focused checks below. For an old topic, compare previous keys and starter selections. For a new one, preview the subject and confirm that its related links work in both directions. A category such as *Métiers et travail* belongs on a context's list of related categories.
5. Review the remaining private queue by change and risk. Give a language reviewer the card, context, nearest wrong reading and learner goal. Repeat only the affected checks after each repair. Use [one integrated run](TESTING.md) at the delivery boundary. A genuine repeat failure should leave a fixture or a shared validation rule in the next import.

```sh
node scripts/foundations.mjs --write
node scripts/metadata.mjs --write --out "$after"
node scripts/foundations.mjs --check --review
node scripts/import-trace.mjs
node scripts/sense-links.mjs
node --test tests/{import-check,foundations,group-practice,connections,verb-examples}.test.mjs
node scripts/audit-gloss.mjs
node scripts/audit-replay.mjs
node scripts/check-pilots.mjs
```

**When the reference or coverage changes**, follow [the original source setup](A1-A2.md#reproduce). Use fresh, private output paths. The optional next-inventory flag reads a separate file and reports only the B1 column. Run without it for an A-only comparison. An alternative `--minimum` changes the sample and needs a new baseline. Avoid comparing percentages across samples.

```sh
python3 -B scripts/pcic-audit.py "$inventory" "$after" "$lexicon" "$review" \
  --uses data/practical-uses.json --expressions "$private/remaining.jsonl"
python3 -B scripts/check-pcic-links.py "$inventory" "$after"
python3 -B scripts/early-coverage.py "$lexicon" "$after" --before "$before" \
  --local-queue "$private/remaining.tsv" --next-inventory "$next_inventory"
```

**What still needs judgment.** Scripts can verify identities, metadata completeness, examples, acceptance of exact inputs, saved progress, branch consistency and contradictory answers. They cannot establish idiomatic Colombian usage, validate all possible translations or measure a learner’s ability to improvise. No AI calls are required to run these tests. Reserve language review for changed material, conflicting interpretations and a selection of unflagged cases. A passing import must never promote a learner.

**Preparing a review sheet.** Run `node scripts/review-rows.mjs "$previous_checkout" > "$private/sheet.json"` against a trusted copy of the prior app. The summary counts topic placements. The vocabulary table uses canonical French glosses including the targets of word-formation rules. Preserve both example pairs for independently identified cards that share a gloss. The tasks table holds two situations per objective. Compare the exported Spanish, French, example and translation columns as a multiset against `active.jsonl`. A set alone could hide a repeated meaning. No learner storage is read.

[All 198 automated checks passed](test-runs/2026-12-23T020010Z-full.md) · [Upgrade and loading results](DELIVERY.md#spanish-in-context--1510-on-featureatlas-carnet)
