# Everyday vocabulary coverage

Run the offline check after a change to lesson cards, the import dictionary or verb support. It reads the catalog, never personal saves. It makes no changes to the app.

```sh
node scripts/audit-coverage.mjs
node --test tests/coverage.test.mjs
```

The 170 prompts are an editorial checklist for everyday conversations, commuting, family, food and exercise. The order carries no frequency or CEFR claim. Each check requires a Spanish form and grammatical class. Accent marks are significant. Only nouns have their initial article stripped. A phrase containing *café* does not by itself teach *el café*. A card for *cansada* may cover the concept even when *cansado* is flagged. Treat every gap as a review lead.

## Palabras

The catalog now has 566 senses. Running the same script finds 167 of the 170 requested targets. All 66 nouns, 34 adjectives and 67 of 70 verbs are present. The 67 covered verbs also have a table and participate in open roulette. The missing three are *llamarse*, *levantarse* and *sentarse*. Verify reflexive pronoun placement, stem changes, prompts and scoring before teaching those paradigms. Stripping *se* would change what the learner needs to produce.

[Daily practice](DAILY.md) adds 46 original bilingual entries and 92 translated examples. The checklist determined what to examine. Dictionary spellings were leads only. Reuse the audit after future additions. The optional reading evidence below is still the old snapshot.

## First pass

Snapshot with 520 catalog senses on the Memoria branch. Rerun for updated figures.

| Class | Checks | No standalone target | Of those, dictionary leads |
|---|---:|---:|---:|
| Verbs | 70 | 9 | 8 |
| Nouns | 66 | 26 | 24 |
| Adjectives | 34 | 14 | 13 |

67 of those 70 verbs could open a present tense table. 61 were in the built-in roulette pool. Check dictionary availability, a dedicated teaching card, supported forms and built-in roulette participation separately. An imported word can have a table while remaining outside the built-in pool. A dictionary lead only indicates a matching spelling and class. Check the intended French meaning and Colombian usage before creating a lesson.

1. Start with preferences and plans. Teach *gustar* through *me gusta* and *me gustan*, and *quedar* through arranging a meeting. A conjugation table alone does not teach these constructions.
2. Reuse the new *amigo*, *familia* and *ciudad* cards across introductions and directions. Reuse *casa* and *barrio* for plans. Follow the [topic workflow](TOPIC-WORKFLOW.md).
3. Check gender and number variants before adding adjective cards. Contrast *bueno* with *buen* in context. Reuse one meaning where agreement changes the form.
4. Recheck missing dictionary entries by hand. Avoid silently treating a reflexive such as *llamarse* as *llamar*.

## Original 49 gaps

These are missing exact headword and part-of-speech combinations on a selected checklist. Some are already inside expressions, occur in examples, or have a different inflected form. Check the actual meaning before creating a new card.

| Class | Missing standalone targets |
|---|---|
| Verbs · 9 | llamarse, gustar, costar, quedar, despertar, levantarse, sentarse, doler, probar |
| Nouns · 26 | hombre, mujer, idioma, estación, baño, llave, mesa, silla, cama, puerta, teléfono, dinero, precio, café, comida, desayuno, cena, minuto, mañana, tarde, noche, tiempo, sol, lluvia, cuerpo, cabeza |
| Adjectives · 14 | malo, viejo, feo, difícil, rápido, lento, frío, caliente, triste, vacío, alto, bajo, igual, rico |

The import dictionary has 45 spelling and class matches. *Llamarse*, *desayuno*, *tarde* and *malo* require another check. A match does not guarantee a correct contextual translation.

## Optional reading evidence

Use a local copy of [ELELex, CENTAL at UCLouvain](https://cental.uclouvain.be/cefrlex/elelex/download/) for noncommercial research. See [the prior source audit](DATA-ENRICHMENT.md) for download, attribution and checksum. The helper uses the existing Python matcher. Pass a fresh external output path to keep an editor-only JSON report. Omit the report option for aggregate results.

```sh
python3 -B scripts/coverage-evidence.py ../ELELex.tsv | node scripts/audit-coverage.mjs --reading --limit 10 --report ../private-coverage.json
```

The optional report keeps a stable ID, Spanish, French, grammatical class and a `cefr` evidence object per sense. Without the corpus each `readingBand` is null. With the corpus the script checks exact form and compatible FreeLing tags. Each tag records the first band with at least three distinct documents, A1 through C1. A single qualifying band gives a provisional reading hint. Conflicting bands or multiple meanings in the same class go to review. Sparse evidence and missing matches stay ungraded. The script rejects ID, language or class drift between input and report.

On the 520-sense snapshot there were 243 candidate reading bands, 15 for review, 33 sparse matches and 229 unknowns. The estimate describes exposure in textbooks. It cannot certify productive proficiency, the meaning of a homonym or the difficulty of a Colombian expression. Neither the learner's level nor an exercise gate is inferred from it.

For additional gap leads, consider only single words seen in at least three A1 and three A2 documents for the same compatible tag. Order by the sum of the two counts, keeping the largest sum for each form and class to avoid double-counting tags. Auxiliary verbs such as *haber* require a separate teaching decision. Test relevance for spoken Spanish.

Keep the corpus, results and rankings outside the repository and PWA. ELELex licensing is [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The report records its source, checksum, matching and threshold changes. The [Wiktionnaire dictionary](DICTIONARY.md) remains separate. Reports only include a Boolean for dictionary availability.
