# Ruleta · Research and reuse audit

For app behavior, navigation and artwork use the [integration inventory](INTEGRATION.md) before building. The research notes below cover content reuse.

Companion to [the proposed first playable session](NEXT.md). Counts below measure candidate supply in retrieved snapshots. They do not represent approved curriculum. The analysis used temporary files outside the repository. Individual imports are documented with their sources and licenses.

[Follow-up on previously screened tools](ENGINE-RESEARCH.md#revisiting-earlier-decisions) · [Runnable frequency and scheduling comparisons](../scripts/research/revisit/README.md)

## Production cost per 100 approved meanings

**[Results and repeatable scripts](PRODUCTION-TRIAL.md) · 2026-12-23.** The production pilot was run. Timing of human review is still open.

**Original question.** Can we turn a target sense and topic into an accurate, linked practice card with fewer editing minutes and less AI input? Start with examples and sense matching. Keep scheduling and proficiency out of this experiment. Learner history belongs to the app. Measure successful imports against current scripts, including their existing automation.

### What the app already does

- [The verb importer](VERB-DATA.md) converts an external MIT-licensed package to rules for 9,896 infinitives. The 142 course verbs are a separate list. They overlap on 141 entries. Replaying the conversion checked 197,920 forms against its own source and excluded 123 entries. This tests conversion fidelity. It cannot detect errors in the source itself.
- Across the combined 9,897 infinitives, 8,321 also appear verbatim in the 9,732-key Verbecc snapshot below. Of 1,411 additional strings, only 89 match verb headings in our dictionary, including 26 reflexives. No new paradigm was verified. Defer a second import until there is demand for those verbs.
- At `6fbbee7`, `node scripts/metadata.mjs --check` counted 29,887 dictionary senses. Of those, 7,246 have a category path, 612 are conflicted and 22,029 are unmapped. All 2,040 active cards already have a path, word class, French cue and example pair. Prioritize the next topics over filling every dictionary row.

### Measured workload

The [additions](../data/spoken-additions.json) and [topic files](../data/spoken-topics.json) contain 573 new targets. Normalize articles for nouns, retain accents and compare the Spanish target, French cue and word class with the dictionary. These are retrospective matches with the answer visible. They measure possible reuse, not accuracy on unseen material.

| Target after noun article removal | Total | Spanish entry | Same word class | Exact bilingual match |
|---|---:|---:|---:|---:|
| Single word | 199 | 178 | 174 | 90 |
| Multiple words | 374 | 15 | 10 | 4 |

- Of 374 phrases, 265 had dictionary candidates for every component using exact headings and attested forms. In 228 of those, at least one component had multiple candidates. Preserve the phrase and suggest links to individual senses separately. *A paso suave* can express pace. *El paso básico* describes a dance step.
- Matching individual comma-separated French glosses surfaced 31 additional leads across the batch, including *la qualité* under *qualité, niveau d’excellence*. Review them before linking. A gloss fragment can omit an essential restriction.
- Spanish examples and French translations accounted for 46,856 of 75,465 characters in the six core input fields. This measures text volume only. No reliable per-task AI usage record was available.

Across eight recent content commits (`ac412a1..6fbbee7`), added lines contained roughly 261k characters of source data, 91k of tests and scripts, and 64k of app JavaScript. Count characters from added diff lines in `data/`, `tests/`, `scripts/` and `js/`, excluding the reviewed topic snapshot, acceptance file, generated foundation batches and metadata enrichment. This proxy omits reading, retries and discarded work. It cannot establish a token ranking.

### Original experiment design

1. **Establish a fair baseline.** Use 100 independent targets, roughly 35 single words and 65 multiword targets. Select by topic before testing. Give each method the same Spanish target, intended use and topic. Hide answer keys, examples, category assignments and derived links. Compare current tools with the proposed approach. Include negative cases for different senses, regional usage, literal translations, accents and inflections. Hold back a fresh second topic for confirmation.
2. **Retrieve examples and senses.** Try existing approved content first, excluding held-out records. Then test [directly linked Tatoeba pairs](https://tatoeba.org/en/downloads) with both authors, IDs and license evidence. Compare literal matches, attested inflections and reusable constructions. Test [Kaikki](DICTIONARY.md) gloss variants and [WordNet](LEXICAL-SOURCES.md) bilingual category suggestions separately so we can measure each source's added value. Use source rights as a gate. Retain source IDs and attribution outside the learner's progress records.
3. **Stage and validate.** Convert candidates to the current [batch format](FOUNDATION-COVERAGE.md#repeat-a-vocabulary-wave). Keep a separate record of evidence and uncertainty. Validate duplicate senses, cue collisions, word class, category path, target in example, broken links and old IDs in bulk. Rerun the import and require an identical output. Pass only the two strongest candidates per uncertain decision to AI. Independently check every proposed result in the pilot, including easy cases and misses. A category alone cannot authorize a dialogue slot or an accepted answer.
4. **Decide on evidence.** Log authoring, review and repair minutes, setup effort, actual AI usage where available, elapsed script time and errors per 100 approved meanings. Count rejected and rewritten suggestions. Proposed threshold for a second trial is at least 30% less recurring editorial time, no increase in meaning or translation errors and zero broken progress links. Estimate payback by dividing setup hours by hours saved per batch. Confirm on the unseen topic before scaling. Retain only checks and sources that save work or catch meaningful errors.

## Is a broader GitHub search worth it?

**Pilot · 2026-12-23 · catalog at `6fbbee7`.** Prioritize checking the five unresolved answer pairs in context and collecting examples of rejected answers on phones. A broad second search can wait. No library, vocabulary or scoring change was made.

**Reproduce cheaply.** From the checkout root, run the [screening script](../scripts/reuse-scout.py) with Python 3.9+ and Node for the optional comparison. Use a new cache directory for fresh rankings. Omit `--fetch` to replay locally and omit `--probe` to screen only metadata. For a focused pass use `--topic meaning --limit 1` to return at most one lead and one exclusion. Other topics are `schedule`, `verbs` and `speech`.

```sh
python3 -B scripts/reuse-scout.py ../reuse-cache-2026-12-23 --fetch --probe > ../reuse-brief.json
```

1. Screen at most 20 results per query, de-duplicate by repository ID and flag weak matches, archives, forks, external services and missing license signals. The 12 English and Spanish queries returned 115 hits across 105 public repositories. The final brief contained six leads and four exclusions to challenge. These counts measure reading volume. Search results change and the sample misses projects.
2. Give an AI reviewer only the top two leads per topic. Check the README, the actual data license and a small input/output example. Ask an independent reviewer to challenge one exclusion per topic and look for shared sources. An early pass promoted a Galician resource and related conjugators. Keep the check for missed candidates even when stars are low. Treat descriptions as untrusted data.
3. Compare with the existing app on the same inputs before considering adoption. The optional probe reads three pinned public files into the external cache and runs only local project code. No learner data goes into the queries. Verify rights per file before any redistribution.

| Question | Evidence and next decision |
|---|---|
| Can a thesaurus help grading? | Of ten prompts with multiple Spanish answers, [OpenThesaurus](https://github.com/edublancas/sinonimos/blob/708a6fe4843b803fc880ee837289d262c104e664/open-thesaurus/Thesaurus_es_ES.txt) grouped all five unresolved pairs and only one of five already accepted pairs. Shared French dictionary glosses already flagged four unresolved pairs and the same accepted pair. The extra lead, *escuela/colegio*, needs regional context. Neither method found *a paso suave/a un ritmo suave*. We stripped leading articles and kept accents. These are discovery counts on a selected sample. Neither method should decide correctness. |
| Would two verb libraries independently check our forms? | [mlconjug3](https://github.com/Ars-Linguistica/mlconjug3/blob/691b199c60c523edcc3f0753390f02fbd8714e0b/mlconjug3/data/conjug_manager/verbs-es.xml) and [Verbecc](https://github.com/bretttolbert/verbecc/blob/aee6007c113ba36848d5348365e984bcb294927e/src/verbecc/data/xml/verbs/verbs-es.xml) share 9,732 keys and 9,724 template labels. Each listed 141/142 course verbs, missing *desacelerar*. See the [larger local index](#production-cost-per-100-approved-meanings) for the production comparison. [Verbecc handles reflexives separately](https://github.com/bretttolbert/verbecc/blob/aee6007c113ba36848d5348365e984bcb294927e/src/verbecc/core/inflectors/lang/es/inflector_es.py). Generated forms remain untested. Compare with independent examples if expanding the roster. |
| Would [FSRS](https://github.com/open-spaced-repetition/ts-fsrs) improve recall? | Defaults are available. Our latest per-card state cannot establish a retention gain. Compare unaided recall on later days and reviews per card before changing scheduling. Keep hints and recognition separate. |
| Can we score speech offline? | No shortlisted project had sufficient metadata for offline Spanish assessment. Browser transcription and pronunciation assessment are different tasks. Revisit with actual device failures. |

**Proposed stop rule.** If rejected alternatives recur, compare the local baseline with [sense-linked vocabulary](https://github.com/pedro-fs-garcia/vocabulary-dataset) on 20 new, independently judged cases, including wrong senses, register and multiword answers. It lacks French, so keep our sense mapping. Fund deeper research only if the external source adds at least three valid alternatives at equal or lower review time with no increase in false suggestions. Report misses and time. Keep editorial approval for any grading change.

## Pronunciation candidates

Sonidos uses the first two phonetic recordings below and four word recordings. See [the listening review and exact licenses](PHONETICS.md#recordings-in-sonidos). LL/Y and J/X are research candidates. Source regionally identified word and phrase examples for future releases.

| Practice idea | Isolated examples | Coaching direction to validate |
|---|---|---|
| *pero* (mais) and *perro* (chien) | [Tap](https://commons.wikimedia.org/wiki/File:Alveolar_tap.ogg) · [Trill](https://commons.wikimedia.org/wiki/File:Alveolar_trill.ogg) | Try one brief tongue-tip contact behind the upper teeth for the tap. Compare it with several vibrations. |
| *llave*, *yo* | [Palatal fricative](https://commons.wikimedia.org/wiki/File:Voiced_palatal_fricative.ogg) · [Palatal approximant](https://commons.wikimedia.org/wiki/File:Palatal_approximant.ogg) | [RAE on yeísmo](https://www.rae.es/dpd/ye%C3%ADsmo). Many speakers pronounce *ll* and consonantal *y* alike. Start from the glide in French *yaourt*, then listen for stronger local variants. |
| *jugo*, *México*, *examen* | [Velar fricative](https://commons.wikimedia.org/wiki/File:Voiceless_velar_fricative.ogg) · [Glottal fricative](https://commons.wikimedia.org/wiki/File:Voiceless_glottal_fricative.ogg) | [RAE on x](https://www.rae.es/dpd/x). The *x* in *México* sounds like Spanish *j*, often breathy in Colombia. Compare *examen* with /ks/. Teach spelling and regional sound separately. |

Review the University of Iowa’s [Sounds of Speech](https://soundsofspeech.uiowa.edu/spanish) as a reference for articulatory demonstrations. Verify reuse rights independently. Seek French-language coaching techniques and test which cues help learners reproduce the sound in a new word.

## Speech recognition in Voz

[whisper.cpp](https://github.com/ggml-org/whisper.cpp#memory-usage) supports WebAssembly. The tiny model alone requires 75 MiB of storage and about 273 MB of memory according to the upstream table. Keep browser speech for now. Benchmark latency, mobile memory and Colombian Spanish on real examples before offering any optional download. Neither tool measures pronunciation from a text match.

## 1. What to automate

**Start with a list of real situations.** For the café pilot, the research list was agua, café, tinto, leche, azúcar, hielo, vaso, taza, jugo, cuenta, mesa, propina, baño, carta, efectivo, tarjeta, cambio, precio, desayuno, arepa, pan, fruta, pollo, arroz, sal. This is a deliberately small diagnostic set, not a general vocabulary benchmark.

Six of those 25 words already occur as standalone Spanish labels in the 224-card local prototype after dropping a leading article and lowercasing. Others occur inside sentences. That distinction matters. Encountering *agua* once in a sentence doesn't make it searchable as a standalone learning goal. All 25 have a noun gloss in the French dictionary snapshot. The first gloss of *carta* is a letter, and the entry for *tinto* also includes a non-coffee adjective. Import by sense. Preserve the learner's Colombian café meanings.

### Source decisions

| Source and terms | Checked result | Decision |
|---|---|---|
| [French Wiktionary via Kaikki](https://kaikki.org/frwiktionary/Espagnol/index.html) · [source terms](https://fr.wiktionary.org/wiki/Wiktionnaire:Licence) | 24,883 distinct word and part-of-speech combinations in a conservative initial filter. 16,020 noun, 4,683 adjective, 3,678 verb, 502 adverb. All 67 existing infinitives matched. 111 distinct labels had a raw sense tag containing *Colombie*. | First choice for generating French gloss candidates. Preserve CC BY-SA 4.0 attribution, page and revision links, extraction source and modification history for reused text. Review quoted examples and third-party material separately. |
| [MorphyNet Spanish](https://github.com/kbatsuren/MorphyNet/tree/378144f64df58c78db5245af19d16a511ccecf3a/spa) · [CC BY-SA 3.0](https://github.com/kbatsuren/MorphyNet#license) | 3,393 distinct verb → noun suffix triples from 2,568 base verbs. 919 distinct pairs matched the filtered French dictionary on both ends, including pairs for 24 of the existing verbs. | Best lead for word-family discovery. Preserve the source version. Keep source layers separate and check share-alike compatibility before distributing adaptations. |
| [Tatoeba downloads](https://tatoeba.org/en/downloads) · [terms](https://tatoeba.org/en/terms_of_use) | 61,782 Spanish–French link rows. 45,903 short attributed candidate pairs, covering 42,186 distinct Spanish strings. Exactly one link had both sentence IDs in the separate CC0 lists. | Use directly linked examples with both authors, IDs, permalinks and appropriate licenses. Default text license CC BY 2.0 FR. The linked pair does not guarantee equivalent register, dialect or meaning. Never assume the audio inherits the text license. |
| [UniMorph Spanish](https://github.com/unimorph/spa) · CC BY-SA 3.0 | Repository reports 6,812 verb lemmas plus noun and adjective forms. Its source is English Wiktionary. | Cross-check inflections offline. Compare discrepancies with trusted references. No need to replace Ruleta's conjugator. |
| [wordfreq](https://github.com/rspeer/wordfreq#license) | Apache-licensed software and separate data terms including CC BY-SA 4.0. | A general frequency signal. Don't republish bare scores or use a global rank as a Colombian syllabus. |
| [LibreLingo Community](https://github.com/LibreLingoCommunity/LibreLingo), [Spanish course metadata](https://github.com/LibreLingo/LibreLingo-ES-from-EN/blob/main/course/course.yaml), [course license](https://github.com/LibreLingo/LibreLingo-ES-from-EN/blob/main/LICENSE) | Software AGPLv3. Course audit found 13 skills across three modules, English prompts and some *vosotros*. Metadata says CC BY-SA 4.0, license file says CC BY-NC-SA 4.0. | Borrow the idea of structured skills and acceptable alternatives. Avoid transplanting the framework or copying this course while terms conflict. |

**Reproducibility.** The Kaikki snapshot was the [postprocessed Spanish JSONL](https://kaikki.org/frwiktionary/Espagnol/kaikki.org-dictionary-Espagnol.jsonl), which the publisher marks as deprecated. A future importer should target the [maintained French export](https://kaikki.org/dictionary/rawdata.html) and retest schema and coverage. Filter for Spanish lowercase single tokens using Spanish letters, a noun, verb, adjective or adverb tag, and a gloss. Skip senses with form-of or alternative pointers or form-of, obsolete, archaic, alternative, abbreviation or no-gloss tags. For the existing-verb test require an infinitive ending. These filters deliberately miss phrases and proper names. Keep a separate phrase list.

For MorphyNet, use **spa.derivational.v1.tsv**, source V, target N, type suffix. Deduplicate by source, target and morpheme, then by source and target for the dictionary join. Useful matches include *alojar → alojamiento*, *llegar → llegada* and *grabar → grabación*. Do not infer meaning from spelling alone. For instance *tener → tenedor* appears in the results. Teaching “a person who has” as the normal restaurant meaning would be a serious error. The practical meaning is a fork. Existing reviewed pairs must survive even if absent from the source. See [word formation notes](WORD-BUILDING.md).

For Tatoeba, join [Spanish](https://downloads.tatoeba.org/exports/per_language/spa/) spa-fra_links against Spanish and [French](https://downloads.tatoeba.org/exports/per_language/fra/) detailed sentence files. Exclude missing-author markers on either side. Keep Spanish lengths of 3 to 8 whitespace tokens and French lengths up to 12. Among the distinct Spanish strings, 768 contained a broad café seed, 439 transport or hotel, 51 dance and just one explicitly named Colombia, Cartagena, Medellín, Bogotá or Cali. These are overlapping word matches, not topic labels. The café seeds were café, cuenta, té, desayuno, almuerzo, restaurante, menú, tinto, agua, comer and comida. Regional examples need human review or original writing.

**Future batch procedure.** Freeze a version, checksum, provenance and terms for each source before use. Keep each source and its credits independently removable. Stream line by line, then join by stable IDs and normalised lookup keys while preserving display accents and ñ. Never merge homographs automatically. Generate a small exception report and one candidate per intended sense. Check for Colombian usage, mismatched translations, obscenities, false friends, missing articles, ambiguous quiz answers and unlicensed content. Validate all learner-facing examples in the first pack. Only publish reviewed subsets with credits. Don't send dictionaries through chat or bundle them on the phone.

### Script checks for the rule sheets

One offline pass over the filtered Kaikki senses found **696 candidate pairs** across three spelling patterns. The rules were specified before scanning. The script tests whether each one can supply practice words. Counts alone cannot show how often a rule works on an unfamiliar word.

| French ending | Spanish ending | Part of speech | Distinct pairs |
|---|---|---|---|
| -tion | -ción | noun | 406 |
| -ité | -idad | noun | 234 |
| -eux | -oso | adjective | 56 |

To reproduce, use the single-token filter above. Lowercase each French gloss, trim whitespace and outer periods, require matching endings and at least two French stem letters, then compare stems after removing combining marks from NFD text. Deduplicate original French and Spanish spellings per pattern. Keep accents and ñ for display and correction. Review meanings, accents, gender, false friends and practical relevance. The feminine adjective forms need separate validation. The frozen Kaikki file had SHA-256 `cd23cac0784b03b4424b73b410bfae37e0b16d0fdaa42b4e59a957836c86b4bc`.

The 919 matched MorphyNet links point to 919 distinct nouns in this snapshot. Generate both directions from one reviewed link and store separate practice results. A one-to-one match in this subset does not exclude another valid verb. Accept alternatives or make the prompt more precise. For each rule, set aside an unseen example for transfer and include an exception where helpful.

**Themes.** Reuse the topic labels in [the current Lexique](../js/lexicon-data.js), including questions and *Would, could et should*. A secondary filter can join those labels to sense IDs and functions, independently of word class. For affectionate names, a scan of sense tags and raw tags for affection, endearment, vocative and nickname markers returned only eight distinct single-word entries. Searching all headwords for the twelve exact expressions in the learner's example found five, none with those markers. A literal gloss for *sol* cannot establish an affectionate use. Skip automatic tagging for this collection.

### Speech and timer check

A search of [LibreLingo Community at cf55736](https://github.com/LibreLingoCommunity/LibreLingo/tree/cf55736fd38c72346de52917d66d8ff783db09ea/apps/web/src/components/challenges) found no ready-to-integrate exercise countdown or microphone recognizer. Checked Svelte, JavaScript, TypeScript and Python for browser recognition, capture APIs, time limits and timers. The challenge timeouts located handled UI behavior. Keep [Ruleta's mic](../js/mic.js) and [transcript comparison](../js/spoken.js). Revisit only if a tested replacement improves actual Spanish recognition without adding a required service. A timed review remains low priority.

## 2. Audio that can respond to progress

The practical choice is a small original arrangement with reusable individual notes and percussion. There is no verified ready-made multi-stem salsa or bachata track in this audit.

| Resource | Terms and verification | Proposed use |
|---|---|---|
| [FreePats World Percussion](https://freepats.zenvoid.org/Percussion/world-and-rare-percussion.html#WorldPercussion) · [30-second demo](https://freepats.zenvoid.org/Percussion/WorldPercussion/video.mp4) | CC0 bank, version 2020-09-05. Verified the downloadable archive contains 231 WAV or FLAC samples, including four claves, multiple conga and bongó articulations, maracas and claps. The demo is a listening reference. | First choice. Select a few hits, vary dynamics and timing slightly and schedule them against a shared clock. Credit the FreePats team and Versilian even where optional. |
| [FreePats Bass Guitar YR](https://freepats.zenvoid.org/ElectricGuitar/clean-electric-bass.html#BassYR), [Upright Piano KW](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html#UprightKW) | Both named banks list CC0. Other instruments on those pages may differ. | Short bass and piano responses. Export only the necessary notes. |
| [FreePats Clean Electric Guitar](https://freepats.zenvoid.org/ElectricGuitar/clean-electric-guitar.html#FSBS_Clean), [Spanish Classical Guitar](https://freepats.zenvoid.org/Guitar/acoustic-guitar.html#SpanishClassicalGuitar) | CC0 listed for these banks. | Audition for bachata. A suitable bright lead guitar, rhythm part and metal güira still need a fit check. |
| [Clave recording by Freddythehat](https://commons.wikimedia.org/wiki/File:Clave_pattern.ogg) | Wikimedia file description indicates a public-domain dedication. | Rhythm reference only. Check the actual pattern before choosing an arrangement. |
| [Leticia parrots by dixavs](https://freesound.org/people/dixavs/sounds/723900/), [Pereira dawn by jaime_enrique](https://freesound.org/people/jaime_enrique/sounds/742219/), [Minca night by Jojo1298](https://freesound.org/people/Jojo1298/sounds/689908/) | Freesound listings marked CC0. Verified a seven-second Leticia preview. Longer previews were only partially retrieved. | Optional place-specific sound, with Minca reserved for a future Sierra Nevada scene. No assumption that a place recording is interchangeable with Cartagena. |

**Expressive Spanish calls.** No reusable pack of local solo and group performances has been cleared. Prefer short opt-in recordings by Colombian speakers with explicit permission for public game distribution and editing. Keep the speaker's chosen credit, usage rights, accent or region if volunteered, transcript, French gloss, situation and intensity with each clip. Check local meaning with the performer. Record natural alternatives, including a group finale. Keep social video audio and voice imitations out of the library. Test that a new question, a lesson pronunciation or the mic takes priority over every celebration.

Before shipping, verify each original download and its license, listen for speech, background music, harsh peaks and loop seams, and compare the mix through a phone speaker and headphones. Do not hotlink previews. A finished song may contain separate composition, performance and recording rights. Prefer CC0 samples and original sequences. Check that speech remains intelligible and tapping mute immediately stops scheduled sound. The existing Web Audio scheduler is sufficient to test the concept. Avoid a new audio framework until a measured need emerges.

## 3. Art and animation feasibility

- [Kenney City Builder](https://github.com/KenneyNL/Starter-Kit-City-Builder/tree/4535092b740b378b700efd9df9e27a631815b84a) provides four selected CC0 building meshes with a shared palette. [Source details](../scripts/kit/README.md). The small, compatible models can be recolored directly, so we deferred adding a second asset pack.
- [Three.js](https://github.com/mrdoob/three.js/blob/dev/LICENSE) uses MIT terms. Keep notices. Use an orthographic camera, glTF, shared meshes and a single canvas isolated from text and input. Load on demand. Preserve the existing gameplay on devices that can't render the scene.
- Quaternius lists CC0 on [Universal Base Characters](https://quaternius.com/packs/universalbasecharacters.html), [Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html), [Stylized Nature](https://quaternius.com/packs/ultimatestylizednature.html), [Ultimate Buildings](https://quaternius.com/packs/ultimatetexturedbuildings.html) and [Ultimate Food](https://quaternius.com/packs/ultimatefood.html). The modular building pack uses interchangeable palettes. Food props could double as vocabulary prompts. Check free-tier file availability, mobile mesh cost, materials, proportions and retargeting before adopting. No paid source files assumed.
- Generic movement can cover walking and idle behaviour. No partner salsa or bachata clip was verified. Prototype one original synchronised basic step on a shared skeleton before producing a full dance. Reuse the same clip with fitted clothing. Keep an instant reduced-motion pose and a static map fallback.
- [Cartagena's historic center](https://colombia.travel/en/cartagena/tour-historic-center) provides real architectural references. [Cali](https://colombia.travel/en/cali) is the salsa anchor. [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) supplies public-domain geographic shapes. Local prototype geometry covers mainland Colombia. Include island representation or clearly label the scope in later maps.

## 4. Teaching evidence and boundaries

- [Instituto Cervantes, A1–A2 functions](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/05_funciones_inventario_a1-a2.htm) and [specific notions](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/09_nociones_especificas_inventario_a1-a2.htm) support planning around communication goals such as asking for information, making requests, food and transport. Use them as reference frameworks, with local vocabulary review.
- [Kim and Webb, spaced practice meta-analysis](https://doi.org/10.1111/lang.12479) covered 48 experiments and 3,411 learners. Spacing benefited second-language learning. Longer gaps were particularly useful on delayed tests. This does not establish one optimal scheduler.
- [Karpicke and Roediger, retrieval practice](https://doi.org/10.1126/science.1152408) found that repeated retrieval benefited delayed foreign-language vocabulary recall. Include delayed production after a successful choice.
- [Spada and Tomita, explicit instruction](https://doi.org/10.1111/j.1467-9922.2010.00562.x) found support for explicit instruction across 41 studies of English grammar. Applying the principle to brief French explanations of Spanish is a design hypothesis. Test it with new examples.
- Music intensity, session length, number of new words and thresholds are product hypotheses. Measure independent recall and enjoyment separately. Avoid equating a longer session with better learning.
