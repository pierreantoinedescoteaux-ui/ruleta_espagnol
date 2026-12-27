# Everyday conversation · 1.70.0

**Try it.** Search **acabo de** and open **Quand et où ?**. Practise *Acabo de llegar a Cali* and *Acabo de ver tu mensaje*. In **Se faire comprendre**, try *Si entendí bien, salimos a las seis*. In **Donner son avis**, practise giving a reason with *depende de*. Each phrase is available in the unit book, Mes acquis, word recall and contextual exercises.

## What changed

The [reviewed additions](../data/conversation-bridge.json) give nine existing units 12 more targets each. **108 targets** comprise 59 nouns, 33 expressions, 13 adverbs and 3 adjectives. There are 147 paired examples. Each expression has a second context. Cards include French and English cues, word class and an existing topic path. Examples and translations were written for Ruleta. Reference inventories identify coverage gaps, without importing textbook examples. Existing entries keep their order and keys.

| Measured population | 1.69.0 | 1.70.0 |
|---|---:|---:|
| Catalogue study card IDs | 2,303 | 2,411 |
| Unique Spanish–French labels | 2,302 | 2,410 |
| Mes acquis entries on a fresh profile | 2,247 | 2,353 |

The catalogue includes separate formation and recall tasks for *rápidamente*. Placement excludes sentence and rule cards and includes some supporting vocabulary. Two additions, *ayer* and *la realidad*, already had supporting entries. They retain the same bilingual keys. The number of placement choices therefore grew by 106. Comparing fresh profiles found zero lost choices.

## Coverage measured on the same sample

| Reference | Distinct spellings | Direct targets before | Direct targets now | Still lacking a direct target |
|---|---:|---:|---:|---:|
| Cervantes A1 | 249 | 249 | 249 | 0 |
| Cervantes A2 | 308 | 308 | 308 | 0 |
| ELELex frequent A1 and A2 | 708 | 551 | 569 | 139 |
| Cervantes B1 | 503 | 133 | 189 | 314 |
| Of those B1 spellings, frequent in ELELex A1–B1 | 98 | 47 | 57 | 41 |

Samples overlap. The first two rows share ten spellings and together contain 547. The last row is a subset. Never sum these rows. The 18 extra early high-frequency matches had previously occurred only inside longer targets. The original 110 A1 and 176 A2 linked uses also survived both checks. The B1 probe excludes 452 complex source entries.

- The [Instituto Cervantes A1 and A2](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/09_nociones_especificas_inventario_a1-a2.htm) and [B1 and B2](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/09_nociones_especificas_inventario_b1-b2.htm) inventories supply plain lists in 20 subject areas. Count each spelling once per band, dropping a leading article from nouns only. Keep accents. Ignore B2. A hit can cover a different use. For instance, *el andén* here teaches the Colombian sidewalk meaning, while a railway exercise may require a platform.
- [ELELex](https://cental.uclouvain.be/cefrlex/elelex/download/) richness is measured with a threshold of 20 document occurrences summed across the selected levels for **one** word and tag. Deduplicate lowercase single spellings after the cutoff. This reading sample cannot say how often somebody speaks a word in Cali. The separate [frequency filter](FREQUENCY.md) still uses subtitle ranks.
- Of the 139 early gaps, 127 appear in larger targets, one only in a main example, and 11 in neither field. Of the 314 B1 gaps, those counts are 19, 11 and 284. These checks measure exercise availability. They cannot certify proficiency, complete sense coverage, dialogue naturalness or retention. The [51 A1 and A2 objectives](COMPETENCIES.md) still have two situations each. B1 skills remain a sample.
- **Next priority.** Of the 41 frequent B1 gaps, 13 are components of targets, five occur only in main examples and 23 occur in neither. Check usable infinitives and verb senses first, including the role of *tocar* in music versus physical contact. Keep inflected spelling variants and grammatical fragments out of automatic imports.

## Unit review

| Existing unit | Practical focus | Boundary |
|---|---|---|
| Dans les transports | Ask about traffic and locations | The transit role uses the original seat and luggage. The highway cannot fill a seat slot. |
| À la pharmacie | Explain an injury or a symptom | *Me duele la espalda* needs a singular subject. Use *duelen* for plural feet. Keep the existing pain dialogue. |
| Arts et sorties | Choose a show or a channel | *El canal* teaches a TV channel. Navigation on water needs a separate reading. |
| Choisir son plat | Discuss ingredients and orders | In *¿Qué lleva esta sopa?*, *llevar* means contain. Avoid giving a transport meaning. |
| Quand et où ? | Distinguish immediate past and imminent action | Compare *acabo de llegar* with *estoy a punto de salir*. Finishing a book remains separate. |
| Donner son avis | Give or qualify an opinion | A taste or preference can support a response. Similarity alone cannot validate a replacement. |
| Raconter une histoire | Connect events, reasons and contrasts | Use *por eso* for consequence and *sin embargo* for contrast. |
| Parler des autres | Explain a relationship | *Me cae bien* expresses liking somebody. It need not imply attraction. |
| Se faire comprendre | Clarify or reformulate | *¿Qué significa…?* asks about meaning. *¿Cómo se dice…?* asks for wording. |

Before and after briefs and related-group checks covered all nine books. The existing tiles, offline bundles, movement, speech playback, praise and map destinations are reused. No new recordings, standalone verb tables, venues or art were needed. Keep the transit and pharmacy dialogues in their existing roles. The other books use contextual sentences. Novel conversational roles require a separate exchange review.

The [repeatable checks](../tests/conversation-bridge.test.mjs) exercise all 108 recall targets and all 147 paired contexts, one search destination per book, the batch ID, placement and saved evidence. An initial duplicate *no* made the gap ambiguous. Four tokens lacked a gloss. Eight finite-verb frames were excluded from placement. A unique occurrence, local glosses and an explicit reviewed expression marker fixed those failures. An unrelated complete sentence remains outside word placement. Across 24 focused files 182 tests passed. Both the example gloss audit and the separate dialogue replay reported zero unresolved tokens.

## Reproduce the comparison

Keep reference files and exports outside Git. In the 1.69.0 checkout at `45103f9` and the current checkout, run the metadata export into separate directories. Use the same source files for both. The A inventory, B inventory and ELELex TSV used here have SHA-256 prefixes `5d61462f6826`, `80bf28f151c0` and `87a28dc6d3c5`.

```sh
node scripts/metadata.mjs --check --out "$OUTPUT"
python3 -B scripts/bridge-audit.py "$OLD" "$NEW" "$A_HTML" "$B_HTML" "$ELELEX_TSV"
python3 -B scripts/check-pcic-links.py "$A_HTML" "$NEW"
node scripts/import-trace.mjs --lookup rumbo-170-bridge
node scripts/foundations.mjs --check
node --test tests/conversation-bridge.test.mjs
```

The comparison rejects missing or rewritten IDs, as checked by reversing the two exports. Review a future wave from its own source file and trace ID. Recompile the catalogue and refresh the frequency and metadata tables before retesting.

## Regression checks after integration

The [first release run](test-runs/2026-12-27T014238Z-full.md) exposed two failed suites. The remaining browser checks on that revision were stopped when the fixes were ready.

- A new short reply can be present inside another construction. *No puedo* uses negation. *No, prefiero esperar* starts with the answer *no*. [Context resolution](../js/sentence-memory.js) now distinguishes these in both lookups and automatic practice credit. Check nearby adjective and noun readings too, including *azul claro* and *la cerca*. Check idioms such as *a pesar de* against unrelated literal verbs.
- When a supporting term gains its own study card, an old example can mask the new one in review. Use the original bilingual key and give the complete catalogue object precedence. [Component tests](../tests/word-parts.test.mjs) still demand that the phrase, original sentence and tap lookup return the exact same object. They now resolve a promoted term through its bilingual key first. [Integration tests](../tests/conversation-bridge.test.mjs) verify saved evidence, the richer example and excluded readings.
