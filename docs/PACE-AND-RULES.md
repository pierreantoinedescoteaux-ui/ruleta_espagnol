# Learning speed, placement and rule practice

Agreed design for the [four-round delivery](NEXT-CYCLE.md). The audit is available to editors. Claves implements [five rule lessons](RULE-LESSONS.md). In a topic open **Tester mes acquis**, also available from the mode list. Up to the selected round length is checked directly, with up to four follow-ups for uncertain areas of larger decks. Answered items persist, an interrupted queue resets. Practise the rest or enter Libre. Awards stay independent. In Mix, adjust the fresh-word target from 1 to 10 per ten prompts. Supply and necessary repairs can reduce the actual count. Existing pace 6 remains valid. The sections below preserve the original baseline and proposals.

## Learner decisions

- **1–3 · Tester mes acquis.** Start with untimed spoken or typed recall. Offer help and then recognition, with separate evidence. Cover every item in small groups. In larger ones sample across subgroups and extend uncertain areas. Retesting stays available. Surface known, fragile and untouched items. Fast-forward past demonstrated skills even on partial success, keep weak words active and allow advanced practice. Keep higher retention awards tied to later evidence. A failed attempt never erases earlier progress. No mandatory Dialogue for a words-only check.
- **4–6 · Intake.** Offer one compact speed icon inside the round, with a speed-style picker and custom targets in settings. Start with 2, 4 or 7 new targets per ten prompts when supply allows. Review uses the balance. Apply at the next available prompt without losing the current answer. Remember the topic preference. When a stage runs out, draw from later stages of the same topic without silently awarding a level. Suggest both faster and slower pacing and wait for consent. A timer or a faster transition alone does not count.
- **7–9 · Rules.** Show a short visual explanation first. Use the two [practice groups](RULE-LESSONS.md) by default and the book for a focused lesson. Connect it to compatible modes and lookup. Moderate proficiency in both a word and its pattern can introduce related words in any reviewed direction within the intake budget. No blanket unlock or automatic credit.
- **10 · Distinctions.** Prefer three or four plausible alternatives. Use context and explain the distinction in French. Similar verbs, words with different connotations and grammar contrasts all use the same mechanism. See [examples](CONTRASTS.md).

## Rumbo controls

Use the chart next to Mémoire or a Sprint checkpoint to add five or ten words, limited by the available pool. A batch sets the size of this study break. The gauge below controls the ongoing rate of new material.

Use ＋ to combine compatible formats. The checkmark reopens the selection, and Mix complet restores the default schedule. Mots + rappel in Mémoire starts with both formats selected. Sprint stays separate. The gauge appears with fresh targets in Mix, Mots, De mémoire and combinations that include word practice. The gear allows 1–10. Dedicated modes respect the current level. Mix may preview later words. A smaller pool or due repairs can reduce intake. Reaching ten new targets leaves no reserved review slots. Pure review, dialogue, sentence-only formats and Sprint omit the gauge.

## Before Claves

- **Already familiar.** Mes mots → Tri express records familiarity. A learner who knows colors or time wants to demonstrate what they know and move past it quickly. The original skip-test idea is in [early notes](CONTEXT.md).
- **Learning something new.** In practice, ⚙ → Mix · rythme selects groups of 2, 4 or 6 meanings for the next series. Review cards occupy these slots too. Sprint relies on successful recall and does not introduce fresh material. A faster answer timer cannot deliver more new words.
- **Learning a rule.** Du français à l’espagnol contains nine examples with different tips. De l’adjectif à l’adverbe has ten examples and a useful explanation. Ordinary card questions can reward remembering one translation without demonstrating transfer.

## First priority • reusable transformations

Teach a pattern in French, model it with the changed letters visible, invite the learner to produce a form and check transfer on another base without the rule visible. Keep the rule in the book. Preserve speech, typing, explanations, French examples, review and the option to retry. Keep independent evidence for the pattern, word meaning and spelling. Speech alone cannot demonstrate a written accent.

| Pattern | Model | Transfer | Boundary to teach |
|---|---|---|---|
| French -ité → Spanish -idad | activité → actividad | université → universidad | A clue for cognates. Teach liberté → libertad separately. |
| French -tion → Spanish -ción | information → información | invitation → invitación | For asking a question use hacer una pregunta. |
| Adjective → adverb | lento → lenta → lentamente | rápida + mente → rápidamente | Keep written accents. Suave has one form for both genders. |
| Verb ↔ noun | grabar → la grabación | Use the recording as a cue for grabar | The recording and the recorder, la grabadora, are different targets. Specify the intended meaning. |

Reuse [reviewed families](WORD-BUILDING.md) and identifiers. Propose explicit connections between source and target senses, rule, direction, restrictions, common exceptions and reviewed bilingual examples. A new adjective can surface an attested adverb candidate. Confirm meaning and natural usage before admitting a new pair to exercises. A correct transformation should not silently certify every word in its family.

**Repeatable inventory.** Run `node scripts/audit-word-building.mjs --patterns` or add `--json` for pairs. The bundled [dictionary](DICTIONARY.md) yielded 271 -tion, 165 -ité, 73 -iser, 15 -age and 319 adjective/adverb pairs. The bridge scan requires a single-word French gloss and matching Spanish part of speech and spelling. The adverb scan requires an attested Spanish adjective and adverb. No inferred form enters the catalog. Check common usage, accents, gender, regional fit and meaning before adoption. Keep the original nominalization scan available with `--dictionary`.

## Same planning round • two different shortcuts

**Placement.** Current [stage rules](TOPIC-PRACTICE.md#progressive-practice-and-local-spanish) require coverage and mastery. Getting 95% in each of four modes can waive the three-day wait at higher stages. This cannot work in groups without all four modes. Offer a direct, untimed French-to-Spanish check with spoken or typed answers. Test all four colors in a small group. Sample across time and duration for the larger group. Save evidence only on tested items. Separate early access, word proficiency and earned stage awards. Preserve permanent awards and record only demonstrated evidence.

**New word pace.** Propose a compact control in the round for the desired number of fresh targets per ten prompts. Show remaining supply if a group is small. Protect introductions and weak-word retrieval, keep changes local and offer a slowdown after repeated misses. Draw from the next stage when needed. Never enlarge a selected category or mark an unseen item learned. Preserve existing speed choices, saved records and earned levels.

**Acceptance.** Check four colors, 22 time cards, a larger situation, a mixed review and a private addition. Verify interruption, skipped and unrecognized answers, retry, stage boundaries, short decks, existing learner history and an exhausted supply. New speed must change actual introductions. A partial test cannot certify untested words. Probe transfer on an unseen base, including a stem that stays unchanged and a tempting false analogy.

## Contextual choice

Use the same rule references and feedback with a different answer task. A contrast set needs alternatives, a context that distinguishes them, accepted answers and a short reason. For example, *Gracias ___ venir* uses *por* to give the reason for thanks. *Este regalo es ___ ti* uses *para* for the recipient. A demonstrative question needs clear spatial cues. Link new items only to compatible, reviewed frames. Reject ambiguous prompts or accept every valid answer. No separate generator per contrast.
