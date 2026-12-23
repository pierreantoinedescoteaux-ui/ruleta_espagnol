# What can we automate for 5,000 Spanish words?

**23 December 2026 · R98 and R122 · Offline research on Ritmo 1.51.0.** Start with dictionaries for individual words. Translate whole examples when a suitable human pair is missing. Use a better translator selectively, especially for ambiguous phrases. Preserve the meaning as a separate decision. **No generated card, learner data or model was added to the app.**

**Follow-up** · [Visual map and second pass on these same words](WORD-PIPELINE.md). The figures below are the original baseline.

## How much did we get?

We froze 5,000 distinct spellings before inspecting coverage, using [the same selection as the earlier trial](BULK-TRIAL.md). Each gets one attempted reading. This is a coverage test for common words outside the course, not a complete inventory of Spanish senses or CEFR levels.

| Cumulative method | First 1,000 | Full 5,000 including the first 1,000 |
|---|---:|---:|
| Previous dictionary and directly linked example workflow | 204 | 610 |
| Also match inflected French words | 214 | 626 |
| Also translate Spanish examples locally when earlier steps fail | 271 | 1,137 |

The original 204 compiled to the same hash. Of the 443 previously missing exact French cues on the first thousand, the two additions recovered 24. On the full list, the largest gain came from providing examples where we had no exact bilingual pair. The local model returned a suggestion for every heading. Only 3,382 agreed with at least one lexical suggestion of the selected word class. Agreement alone cannot validate a sense.

The [disposable notebook test](../scripts/scale-trial.mjs) restored 5,000 records together. It exercised choice, due recall and restoration on 1,137 structurally complete drafts. It kept 3,863 unfinished records out of exercises. The [course compiler](../scripts/bulk-trial.mjs) loaded all 1,137 in one temporary unit and retained all 2,040 existing identities. A duplicate, an incomplete final row and a damaged notebook were rejected. Clean retries matched. Five drafts lacked an unambiguous sentence slot and 46 French prompts overlapped existing cards. The experiment never simulated phone storage limits or assigned real learner progress.

**Separate editorial check on those 1,137 drafts.** Each row goes to one next action. The rough categories used to exercise the compiler do not count as lesson links.

| Next action | Drafts |
|---|---:|
| Inspect an existing category match and supported word alignment | 109 |
| Verify a dictionary category before linking it | 68 |
| Find a suitable topic | 475 |
| Verify the proposed meaning or alignment | 456 |
| Split conflicting dictionary readings | 15 |
| Clarify the prompt or target span | 8 |
| Repair flagged examples | 6 |

The 109 include 57 original pairs and 52 machine-translated examples. They still require reading, source clearance and a lesson decision. No automatic approval. The earlier 96 on the first thousand were only prioritized by dictionary support. The current queue also checks the category, context, ambiguity and exercise.

## Where translation pays off

For a retrospective comparison we provided the Spanish side of 573 existing cards, holding back French answers until scoring. Look up two dictionary candidates in each method, then optionally allow a third suggestion from the translator. Ignore case, terminal punctuation and noun articles. Correct alternatives may miss. Existing content may overlap model training. This measures the ability to reproduce the chosen wording.

| Historical French prompt | Local dictionary alone | Previous combined dictionaries | Local translator alone | Dictionaries plus translator |
|---|---:|---:|---:|---:|
| 199 single words | 90 | 129 | 114 | 134 |
| 374 phrases | 4 | 12 | 178 | 182 |

The previous source pairs reproduced one of the 573 exact example translations when given the existing Spanish line. Local translation reproduced 189. Across the 1,146 French fields, the number lacking an exact suggestion fell from 1,004 to 641, a **36% reduction in unmatched fields**. There is still review work on every suggestion. This is a proxy for drafting effort. There is no historical time or token bill to convert it to savings per approved card.

### Does a stronger model understand the intended sense?

We wrote [two contexts for each of 12 ambiguous words](../scripts/sense_trial.py). We held the Spanish opening fixed and changed the rest. Exact opening matches are automated and deliberately strict.

| System | Expected French opening out of 24 | Jack in a car repair |
|---|---:|---|
| [OPUS-MT es–fr](https://huggingface.co/Helsinki-NLP/opus-mt-es-fr) locally, quantized | 16 | chat |
| [NLLB-200 600M](https://huggingface.co/facebook/nllb-200-distilled-600M) locally, quantized | 15 | chat |
| [MyMemory](https://mymemory.translated.net/doc/spec.php), public API | 20 | cric |

All 24 MyMemory responses conveyed the intended broad distinction on a qualitative reading. The four differently worded openings included *J’ai mal au poignet* and *Ma saison préférée*. This is a small diagnostic, not a service-wide accuracy estimate. Explicitly adding *hidráulico* still produced *chat hydraulique* locally. Changing the Spanish context did rescue *poignet*, *étage* and *verre* in a follow-up. Preserve the difficult pairs as regressions and use fresh cases to evaluate improvements.

The [MyMemory anonymous allowance](https://mymemory.translated.net/doc/usagelimits.php) is 5,000 characters per day. Our test used 1,048 characters of author-written probes. The bulk headings alone totaled 38,045 characters. Avoid sending personal data, licensed examples or the full database to a public endpoint. For larger volumes, [Google Cloud Translation pricing](https://cloud.google.com/translate/pricing) lists a monthly credit covering the first 500,000 standard text characters, subject to account, billing and API conditions. [DeepL requires authentication](https://developers.deepl.com/docs/getting-started/auth). Neither paid service was tested. Never distribute a service key in the app.

### What model internals can tell us

- **Word alignment.** [Score the French span](../scripts/align_trial.py) with the complete Spanish sentence, then remove the target or one competing word while keeping the French prefix fixed. Flag support only when removing the target drops the score by more than 0.5 log units relative to both the full sentence and removal of the control word. The model favored the intended word on 16 of 16 hand-built alignment probes. Of 24 previously flagged word collisions in the batch, it favored the competing word 20 times and abstained four times. For *azul oscuro*, deleting *azul* greatly reduced support for *bleu*. This does not identify which meaning of *livre* the lesson should teach. [Awesome-align](https://github.com/neulab/awesome-align) and [fast_align](https://github.com/clab/fast_align) are alternatives for finding word links. Neither was used in the reported results.
- **Sense contrast.** Compare two French alternatives under each Spanish context against the neutral opening. The intended alternative gained a factor over three in relative odds in 14 of 24 cases. Nine were inconclusive and one favored the wrong alternative. The neutral prior can already favor the correct reading. Treat this as a diagnostic.
- **Independent definitions.** [Match surrounding words to WordNet definitions](../scripts/definition_trial.py) via Spanish concepts. Ten intended readings had more supporting clues, ten tied and four lacked competing entries. In the batch, 901 of 1,137 were inconclusive. *Unidad* even supported the wrong monetary reading of *libra* in a weight example. Preserve full source glosses and block merging when two distinct definitions share an abbreviated French cue.
- **Teaching value.** Three simulated A1, A2 and B1 readers tried the same 18 text examples in three short groups. All flagged *usine* for a living plant and *inaccessible* for *intachable*. None explicitly flagged the cat in the jack example. One endorsed it. A second review of 12 direct and 12 translated category matches found figurative animal uses and unrelated supporting-word mistakes. The [new warnings](../scripts/align_trial.py) flag six examples, including *un lince con los números* in Mammals. These checks were designed after seeing the examples. Simulations are useful for finding problems and cannot certify retention or replace learner tests.

## Which component owns each decision?

| Operation | Prefer | Hard cases and gaps |
|---|---|---|
| Select useful material and rank it | ELELex frequency plus PCIC objectives, then existing map dependencies | Treat order as approximate. Never infer mastery or an official level from rank. |
| Identify spelling, class, gender and forms | Kaikki, Apertium, existing verb importer and inflection tables | Keep accents, separate grammatical roles, flag conflicting gender and exceptions. |
| Choose meanings and related terms | Exact dictionary readings plus MCR/WOLF and Princeton concept links | Retain source sense IDs. A common spelling or synonym link cannot transfer progress. |
| Assign topic, hierarchy and contexts | Reuse an existing compatible category path, then inspect dictionary paths | Separate ranking from membership. Broad labels like “object” lack a lesson goal. Suggest alternatives from nearby approved examples before authoring new categories. |
| Write French labels and examples | Direct pairs first, local translation for missing phrases, stronger API for unresolved permitted text | Retain provenance and authors. Prefer standard Spanish. Regional wording is a later refinement unless meaning changes. |
| Check the example | Target span, competing words, supporting nouns, confusing alternative, second context | Require a diagnostic clue such as *rueda* and *levantar*. Replace an ambiguous example even when fluent. Ask for judgment on disagreements. |
| Turn a word into practice | Production compiler, stable bilingual identity, prompt checks, notebook, due recall and round trip | The app creates learner evidence. Imported words start with none. Keep incomplete drafts out of practice. |
| Add dialogue and release | Existing role constraints, agreement, scenario tests and [topic workflow](TOPIC-WORKFLOW.md) | Dialogue fit, rights, assets, device checks and publication remain separate. |

**Next experiment.** Take a new set of unresolved senses. Require two independent contexts for each ambiguous sense and a near-miss for the competing sense. Hide French cues and test whether the examples identify the same intended meaning. Compare the cheapest working method with stronger translation only on unresolved cases. Track approval, false acceptance, missed valid answers and review effort separately. Keep personal data local.

[Replay the experiment](SCALE-REPLAY.md)
