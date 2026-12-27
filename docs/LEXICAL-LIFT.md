# From familiar phrases to usable words · 1.72.0

See the [1.73 follow-up](LEXICAL-REUSE.md) for the 35 residual spellings and the separate B1 queue.

Search **contar** in **Raconter une histoire**. Practise *raconter*, recall *contar* twice, then use it in a sentence. The related phrase *contar una historia* keeps its own history. For another contrast, look for *sentar* (faire asseoir) and *sentarse* (s’asseoir). *Echar* here means *verser*. The idiom *echar de menos* has its own meaning.

## What the learner gets

The [reviewed batch](../data/lexical-lift.json) adds 104 standalone targets in 22 existing books, each with a French and English cue, word class, and a Spanish sentence with a French translation. The 68 verbs have two further bilingual frames per conjugation. The remaining targets include 17 nouns, 18 adjectives and one adverb. All 104 have a path through introduction, choices, unaided recall and contextual practice.

| Distinct item counted | 1.71 | 1.72 |
|---|---:|---:|
| Catalogue study cards | 2,411 | 2,515 |
| Placement entries in Mes acquis, fresh profile | 2,353 | 2,454 |
| Catalogue verbs with tables | 150 | 218 |

Placement grew by 101 because *el paso*, *seguro* and *disfrutar* already had matching support entries. They keep their original bilingual keys. No prior study card changed ID, target, French label or part of speech. Declaring a verb known does not certify its conjugations.

## Benchmarks

The [reference samples, filters and limitations](CONVERSATION-BRIDGE.md#coverage-measured-on-the-same-sample) are unchanged. A hit means a standalone Spanish spelling. These overlapping benchmarks cannot be added together and do not certify CEFR proficiency or all senses of a word.

| Sample | Inventory | 1.71 hits | 1.72 hits | Remaining |
|---|---:|---:|---:|---:|
| Cervantes A1 | 249 | 249 | 249 | 0 |
| Cervantes A2 | 308 | 308 | 308 | 0 |
| ELELex A1–A2, ≥20 document hits under one tag | 708 | 569 | 673 | 35 |
| Cervantes B1 | 503 | 189 | 201 | 302 |
| B1 subset meeting the same frequency threshold across A1–B1 | 98 | 57 | 69 | 29 |

The 547 distinct A1–A2 Cervantes spellings and existing 110 A1 and 176 A2 linked uses remain covered. Among the 35 remaining ELELex spellings, 24 occur inside other targets, one appears only in a main example and ten are absent from those two checks. Of 71 initial main-verb gaps, 68 now have standalone lessons. Teach *soler* as a construction because a full six-tense table would invite unnatural usage. Defer *culpabilizar* for relevance and *miar* for source review. The other 32 include articles, pronouns, conjunctions, names, fragments, variants and expressions such as *un rato*. The [grammar pass](GRAMMAR-PRACTICE.md#coverage-accounting) makes 24 of the remaining spellings the exact target of a sentence gap. Keep that evidence separate from the standalone spelling count. The next vocabulary queue is the 29 remaining frequent B1 gaps.

## Editorial decisions

Each number refers to an existing theme. These are the goals used for the before and after subject checks.

- 15, 32, 34–38 cover travel, health, countries, weather, moving objects at home, errands and devices.
- 41, 43–48 cover care, table service, shopping, clothing, holidays, culture and social institutions.
- 52–59 cover sports, time and position, opinions, storytelling, projects, places, describing people and clarification.

All 22 books retain their existing tiles, audio, rewards and practice paths. Transit, pharmacy and project conversations retain their reviewed role filters. A word that suits a topic may be unsuitable in a particular dialogue slot. Keep the other additions in sentence practice until there is a compatible exchange. The pre-existing pronominal or weather entries flagged in 35, 41 and 45 remain outside this verb expansion.

The local dictionary supplied reviewed links for 94 targets. Ten use editorial cues where a safe exact join was unavailable. Examples were written for this course. The external inventories supply reference counts and candidates only. The [candidate script](../scripts/lexical-candidates.py) found dictionary entries for 67 of the 71 verb gaps and matching initial words in existing expressions for 52. For 31 verbs a French dictionary sense also matched the start of the French phrase. All 31 agreed with a selected source key after review. This was an assisted selection on the same data. It gives no independent accuracy or cost estimate. Reviewing the remaining candidates recovered 37 additional verbs. Keep this shortcut as a lookup aid and retain competing senses.

## Repeat the checks

Export metadata on 1.71 at `081776b` and the current checkout into separate directories outside the repository. Use the same private source files as the previous comparison. The optional queue must be a new file outside Git.

```sh
node scripts/metadata.mjs --check --out "$OUTPUT"
# Once both exports are ready
python3 -B scripts/bridge-audit.py "$BEFORE" "$AFTER" "$A_HTML" "$B_HTML" "$ELELEX_TSV"
python3 -B scripts/lexical-candidates.py "$BEFORE" "$ELELEX_TSV" --after "$AFTER" --queue "$LOCAL/leads.jsonl"
node scripts/import-trace.mjs --lookup rumbo-172-lexical
node scripts/foundations.mjs --check
node scripts/content-review.mjs --check
node scripts/audit-gloss.mjs
python3 -B tests/lexical_candidates_test.py
node --test tests/lexical-lift.test.mjs
```

Checks cover all 104 targets, four distinct choices per word, both unaided recalls, sentence links, noun gender, withdrawal of the batch in an isolated index, all six tenses across subjects and separation of related meanings after backup and restore. The source checks reject accidental substring matches. New dialogue slots and learner retention require separate evidence.
