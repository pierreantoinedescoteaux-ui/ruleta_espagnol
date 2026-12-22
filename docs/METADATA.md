# From dictionary sense to practice

**[Foundation trial · 1.49.0](FOUNDATION-PILOT.md)** · Inventory on the feature branch. The installed app stays at 1.45.0.

**Try it.** Import *loro* in the notebook. The **Perroquet** suggestion gets **Oiseaux** and belongs to **Animaux**. The radio and plant senses stay out. *Buitre* in the sense **Vautour** also joins Oiseaux, but it has no reviewed dialogue slot. An edited category takes priority. The saved category survives an offline restart.

| Inventory | Audit outcome |
|---|---|
| Dictionary | 29,887 Spanish–French senses for 23,487 headwords. Every sense has a French gloss and a word class. |
| Topic paths | 6,848 classified across 243 paths. 57 use reviewed pairs, 203 match catalog cards and 6,588 have one source domain. Review 612 conflicting or multiple matches and 22,427 without a mapping. |
| Active catalog | 663 distinct cards with French cues, word classes, topic paths and bilingual examples. Some cues are questions. For formation exercises the export takes the gloss from the explicit target. |
| Exact dialogue links | 59 cards occur in reviewed social roles and 56 in generated scenario slots. Four overlap, giving 111 distinct cards. 35 dictionary senses link to these cards. |
| Direct contexts | 368 active cards have one or more links, 32 have multiple links. 122 dictionary meanings inherit links via exact joins. See [the worked example](CONNECTIONS.md). |
| First level | 427 positions across 32 initial topic lists, representing 409 distinct card IDs. A fresh recall pass offers direct dialogue for 90 positions and matched sentence practice for 337. This is a separate sample for testing the transition from recall to conversation. |

A link identifies a reviewed use of the original card. A role needs compatible partners and a binding to the current topic. Slots can have their own grammatical surface. The audit counts only exact bilingual matches to those surfaces, so some valid transformations go uncounted. No mass dictionary import into progress or automatic insertion of new dialogue replies occurs. Use [the subject workflow](RELATED.md) to verify additional uses.

**C03 and C08.** The [reviewed manifest](../data/content-batches.json) selects exact Spanish noun and French sense pairs from the [language examples](../data/foundation-trial.json). Run `node scripts/content-batch.mjs --check` and `node scripts/curriculum-audit.mjs` to verify all 24 joins and the original card order. The dictionary keeps *puente* under city landmarks. Its active card belongs to Randonnée and retains the same meeting-point key. *Cumbre* keeps the exact source gloss *Sommet de montagne* alongside the idiomatic exercise wording. A new entry in the examples alone grants no practice or dialogue permission.

## Repeat the pass

For each new meaning or changed form, apply [the vocabulary checks](CONTENT-CHECKS.md#adding-vocabulary) before accepting a patch. For a subject, include the second section too.

```sh
node scripts/metadata.mjs --check --out /tmp/ruleta-metadata
node scripts/check-pilots.mjs
node --test tests/metadata.test.mjs tests/library.test.mjs
```

The inspection export includes 135 categories, 13 contexts, 14 generated templates and 281 individual slot uses. Follow identifiers in `bindings.jsonl` back to the meaning rows in `active.jsonl` or `extra.jsonl`. Category membership alone does not make a word suitable for a slot. The pilot checks walk the 336 decision paths separately.

The output contains dictionary and active rows, an unresolved dictionary queue and a role-review queue. Each row has its own meaning. The source join uses the original Spanish, French gloss and class. The catalog comparison also normalizes case and noun articles. Accents, ñ, distinctions in the translation and regional qualifications matter. Topic labels describe domains. A field like anatomy alone cannot certify a body part for a gym exercise.

1. Select a batch of unresolved rows. Keep the exact `sense` triple, supply an existing `path` and a short `reason`, and remove the `issue` field. See [reviewed patches](../scripts/metadata-patches.jsonl). [WordNet](LEXICAL-SOURCES.md) can help find candidates.
2. Run `node scripts/metadata.mjs --patch /tmp/batch.jsonl --out /tmp/ruleta-trial`. Review the changed rows. Duplicate senses, fabricated translations, unrecognized paths and attempts to inject dialogue slots fail validation.
3. Append accepted rows to the patch file, run `node scripts/metadata.mjs --write`, then rerun the checks. Only the grouped index ships to phones. The dictionary loads on demand.

## Refresh the original data

The [dictionary attribution and import instructions](DICTIONARY.md) apply to the source snapshot, exports, patches and generated index. The adapted French Wiktionary data via Kaikki remains CC BY-SA 4.0. Keep the original dump outside the repository. After updating the dictionary run `python3 scripts/metadata-source.py /path/to/dict`. It reuses the same extraction filters and verifies the source digest and every retained sense. Use `--check` to verify an existing snapshot. Review new domain labels in [the mapping](../scripts/metadata-labels.mjs) and regenerate the grouped index. No learner profile is read.
