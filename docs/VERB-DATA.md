# Offline verb coverage

A card labelled **Verbe** can use a conjugation table as soon as it has a supported simple Spanish infinitive. Look up the authored entry in [verbs.js](../js/verbs.js) first. If it is absent, [extraVerb](../js/extra-verbs.js) returns rules for that infinitive or null. Keep the card’s own French sense and review key. A conjugation match supplies no context, French examples or evidence of level. Keep an unmatched word available for vocabulary study.

The index supports 9,896 Spanish infinitives. It stands independently of the changing course roster. Counts overlap. For example, *caminar* is present in both. The dictionary is another source with multiple senses and some expressions. Its headword count should never be added to the number of verb tables.

## A two-person example

Search *pasaste*, *pasarla bien* or *¿Cómo la pasaste?* for the question with *tú*. Tap **Réponse · yo** for *La pasé muy bien*. Both examples are also available in the existing guided *pasar* drill at the preterite, alongside the literal use of *pasar*. The sheet and search reuse the bilingual frames in [sentences.js](../js/sentences.js) and the regular conjugation engine. Looking up a model never earns recall credit. *Pasarla bien* is common in Colombia and elsewhere in Latin America. Other regions also use *pasarlo bien*.

## Reuse and reliability

- Source [@jirimracek/conjugate-esp 2.3.6](https://www.npmjs.com/package/@jirimracek/conjugate-esp/v/2.3.6), [upstream](https://github.com/jirimracek/conjugate-esp), MIT. Copyright 2020 Jiri Mracek and Automation Controls & Engineering, Colorado LLC. The [generated index](../js/extra-verb-data.js) includes the original license. The package and its comparison dependency are used only by the editor.
- Use the 2010 spelling convention. Select yo, tú, él/ella/usted, nosotros and ellos/ellas/ustedes. Skip the vosotros row. The app builds the near future with its existing *ir a* rule.
- Extract the indicative present, preterite, simple future and conditional. For each row, retain the smallest supported combination of shared rules that reproduces the source forms. Keep explicit present or preterite rows where necessary. The importer checks 197,920 finite forms against the source, including accents. That measures faithful conversion. It cannot rule out an upstream error.
- Spot checks against SpanishDict include [hervir](https://www.spanishdict.com/conjugate/hervir) with *hiervo*, *hirvió*, *hirvieron*, [conducir](https://www.spanishdict.com/conjugate/conducir) with *conduzco*, *condujeron* and [sonreír](https://www.spanishdict.com/conjugate/sonre%C3%ADr) with *sonrió*, *sonreiré*, *sonreiría*.
- Leave pronominal entries and multiword constructions for future work. Of 10,019 source infinitives ending in r, the script excludes 123 with conflicting paradigms, no complete non-defective paradigm, or a reserved use such as weather or auxiliary verbs. A specific reviewed course entry can still cover one of these, such as *responder*. Keep accents in lookup, including *oír* and *reír*. Avoid inferring regularity from spelling alone.

## Reproduce locally

Use Node and an empty separate directory. No packages are installed in the app. Run from the repository root.

```sh
npm install --prefix ../verb-source --ignore-scripts --no-fund --no-audit @jirimracek/conjugate-esp@2.3.6 fast-diff@1.3.0
node scripts/import-verbs.mjs ../verb-source --check
node --test tests/extra-verbs.test.mjs
```

To regenerate, omit `--check` in the second command. Review any changes in coverage and spelling before updating tests. The generator uses exact matching across all five persons before selecting a rule. Building a new table for a known verb requires no edit to the script or the index. Keep both JS modules in the service worker cache.
