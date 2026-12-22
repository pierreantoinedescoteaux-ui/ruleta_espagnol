# Ruleta feature checklist

**Installed · Ritmo 1.45.0** · [Review log and test routes](REVIEW.md) · [Worked dialogue examples](CONNECTIONS.md)

This is the short product requirements document for the phone review. Each line describes what a learner should be able to do. **Live** means available on the installed release, and **Partial** means at least one stated condition is missing. A **Phone check** needs the device. Only the learner can approve an item.

## First phone review · 44 checks

| Area | Live | Partial | Phone check |
|---|---:|---:|---:|
| Fixes and interface | 6/10 | 2 | 2 |
| Verb progression | 12/13 | 1 | 0 |
| Practice and conversations | 13/16 | 3 | 0 |
| Data and generation | 4/5 | 1 | 0 |

The [original log](REVIEW.md) groups related requests under 21 IDs. This list separates behavior that can pass or fail independently and includes later clarifications. Counts from the two lists should never be added. Full dictionary classification and the three later ideas are outside it.

## Fixes and interface

| ID | Success check | State |
|---|---|---|
| R05 | New word vanishes before the French → Spanish choice | Live |
| R07 | Standard Sprint respects round length and rotates eligible words | Live |
| R08 | Two rules groups with a book for individual rules | Live |
| R09 | Later map rounds open without awarding skipped lessons | Live |
| R10 | Filter Mes mots and review across subjects | Live |
| R15 | Accept minor accents, articles and supporting errors consistently | Partial |
| R16 | Tap Spanish in every exercise for the right French meaning | Partial |
| R17 | Open a subject or location on one common practice screen | Live |
| R19 | Sprint music survives Android dictation and Continue | Phone check |
| R21 | Hear the other speaker before capture and automatic advance | Phone check |

## Verbs · answers 1–3

| ID | Feature | Success check | State |
|---|---|---|---|
| V01 · R01 | Recommendations | Three next practices distinguish learning from review | Live |
| V02 · R01 | Trophy wall | Regular families have one ring each, segmented by supported tenses | Live |
| V03 · R01 | Pronoun progress | Open a tense, see each person and revisit weak forms until all are retained | Live |
| V04 · R02 | Irregular verbs | Open a separate card for a broad irregular pattern, including unseen verbs | Live |
| V05 · R02 | Exceptions | A small exception stays under its family and links to its own forms | Live |
| V06 · R03 | Mixed drills | Combine families and tenses, or practise one skill | Live |
| V07 · R03 | Table first | Preview a new or weak tense and compare regular endings | Live |
| V08 · R03 | Spanish cues | A new infinitive appears in Spanish and enters Mes mots as seen | Live |
| V09 · R03 | French → Spanish | After practice, French cues require recalling both meaning and conjugation | Live |
| V10 · R04 | Skill transfer | A new regular verb can borrow a familiar family pattern without earning word recall | Live |
| V11 · R04 | Prerequisites | One optional preparation gathers gaps by tense and leads into the same draw | Live |
| V12 · R18 | Return to dialogue | Resume the same turn after a verb lesson in named and automatic topic dialogues | Live |
| V13 · R03 | Sentence examples | All 103 built-in verbs have translated examples. Of 4,635 prompts, 30 rare forms use an everyday example with a usage note. Private verbs can lack examples | Partial |

The French cue is automatic in eligible Roulette practice. It requires prior exposure, sufficient practice of the verb and a ready grammar pattern. Only independent French-cued success earns lexical recall. The ring design is the current request. Illustrated trophies are a later visual idea.

## Practice and dialogue · answers 4–8

| ID | Feature | Success check | State |
|---|---|---|---|
| D01 · R11 | Choices → recall | Carry the actual batch, including weak or assisted words, into memory practice | Live |
| D02 · R06 | Automatic transition | Count down at a supported checkpoint, allow staying, pausing or ending | Live |
| D03 · R11 | Recall → dialogue | Keep the recalled batch through dialogue. Compatible words can move to another exchange. Other words use sentences, so direct conversation coverage remains incomplete | Partial |
| D04 · R11 | Return to words | Stop at the dialogue result and offer another dialogue, new vocabulary when available, another topic or exit | Live |
| D05 · R33 | Adaptive pace | Raise new-word intake above 80% when words remain. Below 60%, retry before slowing. Offer undo. Short dialogues share a window within the same level | Live |
| D06 · R33 | Level progression | Keep the current level through the end of a pass. Recommend unfinished scenarios, then vocabulary at the earned level. Two misses on a harder scenario put an easier option first. Replay stays available | Live |
| D07 · R13 | Three levels | In running, arrange a run, negotiate a change, then discuss experience | Live |
| D08 · R13 | Replay variety | Replaying the pilot changes facts, wording and replies while preserving the goal | Live |
| D09 · R13 | Branching | A counteroffer or setback changes later questions and the closing | Live |
| D10 · R28 | Weak vocabulary | Favor weaker eligible meanings when drawing a fresh scenario | Live |
| D11 · R27 | Scenario progress | Suggest unfinished scenarios and track unaided success separately from word mastery | Live |
| D12 · R32 | Reusable templates | Use the same activity in two subjects with different relevant word pools | Live |
| D13 · R13 | Free replies | Recognize valid alternatives across scenarios. The script still needs reviewed variants | Partial |
| D14 · R14 | Sentence credit | Recognize individual meanings across phrases and separate guided use from recall. Some words remain unidentified | Partial |
| D15 · R25–26 | Resume and browse | Resume in one tap or browse verbs, words and scenarios by Bronze, Argent and Or | Live |
| D16 · R20 | Coverage | At a topic dialogue result, distinguish independent, guided and unused vocabulary from new attempts | Live |

## Data and generation

| ID | Check on this build | State |
|---|---|---|
| M01 · R31 | Follow a parent, child, related category or context from a subject. Return to the original list. A link alone adds no practice requirement | Live |
| M02 · R32 | Require a compatible meaning, word class, category or subcategory, grammatical form and direct context where relevant. A missing required field disqualifies that option | Live |
| M03 · R34 | Rebuild the linked catalog, template and slot data from the same sources as the app. Each of the eight generated scenarios must have two compatible choices per slot, Spanish and French and supported verb forms | Live |
| M04 · R29 | Give each active study card a meaning, class, path and example. Keep unknown dictionary classifications in an explicit review queue | Live |
| M05 · R16 | Use the same sense for a tap and sentence credit. Distinguish *a paso suave* from *paso* as a verb and *llevo dos horas* from carrying an object. Ambiguous readings remain possible | Partial |

## Second phone review · 20 requests

The [review log](REVIEW.md#second-phone-review--ritmo-1420) has a phone test for each ID. The [selection guide](MECHANISMS.md) explains the settings, thresholds and exceptions. These counts describe this batch only.

| Area | Live | Partial | Acceptance |
|---|---:|---:|---|
| Sound and navigation · R36–41 | 5 | 1 | Start from search, a related link or Home. Reach one subject and a level-filtered book. Change settings without losing the current exercise. Verify audio focus on Android. |
| Verbs · R42–46 | 5 | 0 | Start all regular families in one tense. Test each person, contrast exceptional forms and review previously practised verbs. Advance without erasing weak forms. |
| Practice and feedback · R47–55 | 7 | 2 | Teach new meanings before choices. Carry the set into recall. Prefer familiar dialogue material. Attribute supported errors individually and recommend repair after low scores. Unmapped language remains a gap. |

The original first-review checks still apply. A guided pass may use a sentence fallback when the recalled meanings lack a matching conversation. A placement test can advance a learner before full retention.

## Practice follow-up · 5 live checks

[Phone routes R56–60](REVIEW.md#practice-follow-up--ritmo-1430) cover multi-select across practice filters, shared regular endings without merged progress, a collapsed menu, saving interrupted verb practice with assistance intact, and a shorter first lesson. Check that a specific verb and a whole family each respond to their own history. Reopening a round must preserve the remaining forms and cannot award the same answer twice. A 15-form placement test stays complete.

## Third phone review · 14 live checks

| Area | What the learner should be able to verify |
|---|---|
| R61–64 · Verbs | Continue after a missing accent, compare ending families, receive a targeted explanation after repeated misses and finish familiar skills efficiently. |
| R65–67 · Conversation | Preview the actual forms in possible answers, practise several in one lesson, skip preparation and distinguish assisted from independent answers. |
| R68–70 · Navigation | Explore another tier without losing the guided batch. Return one layer at a time. Find study, adaptive review, available conversations and level filters in one unit. |
| R71–74 · Memory | Review by word history, add new words before mastery, retry one identifiable missed part and see the intake rate. |

[Check each feature](REVIEW.md#third-phone-review--ritmo-1440). R75–77 are future work. Phone recognition and gestures still need device feedback.

## Feedback and content quality · R78–82

- Capture a positive or negative rating from help or the practice menu. Keep the original cue, version, time and an optional note across an offline restart. Preserve the current exercise and its draft on return. A Sprint remains paused.
- Review, edit, delete, download or copy the log in **Réglages → Mes retours**. A report must exclude typed answers, audio and learner progress. Show a warning and copy fallback if saving fails. Never send reports automatically.
- Identify the original screen and available activity details automatically. Searching by a report ID should find that entry. Searching by a scenario and turn should separate two reports from the same dialogue. Include the same identifiers in the file and export only the search results when filtered.
- Apply the [recurring checks](CONTENT-CHECKS.md) to a single new meaning and to a complete subject. Use volunteered reports to improve relevant tests. Keep raw feedback private.
- Deliver to the same installed app, retain earlier progress and check the offline cache after updating.

## Onboarding ideas

Both ideas are saved for later. Neither is part of this release.

**R75 · Verb catch-up could come first.** An existing learner could mark familiar regular families and tenses, select some or all irregular verbs, or say “unsure”. Preview the proposed changes and keep measured strengths, weak points and real recall history. This can stand alone.

**R77 · Before a friends-and-family trial, give new learner onboarding its own design session.** Preserve these examples for that discussion.

1. Describe each broad level in a few everyday sentences. A learner might choose “I know some basics, but I’m still a beginner.”
2. Let people select subjects they feel comfortable speaking about. Ask concrete questions such as “Can you introduce yourself?” and “Can you say where you’re from?” Offer **Yes / No / Unsure** for each, so someone can know one skill without the other.
3. For an intermediate learner, suggest editable answers. For example, ask whether they already know the regular present, past and future. Let them confirm together or change just the exceptions.
4. Use confirmed answers to estimate a starting point for related words and potentially dialogues and verb tenses. Keep estimates distinct from demonstrated recall. Decide later how much to infer, how to handle uncertainty and when practice should replace an estimate.

## What the tests protect

- **Verb decisions 1–3.** Track each person within a tense. One weak person comes back even if the other forms are strong. Regular forms share the family pattern. A broad irregular pattern gets its own card. An independent answer based on the French cue can also advance the infinitive. A single missing form offers a short detour. Several gaps offer relevant units with a way to continue.
- **Practice decisions 4–5.** Keep the chosen batch through the 3–5 second transition. A learner can pause, stay for fresh words or stop. After dialogue, wait for a choice. A small list ends at its real size. Recognition establishes exposure. A correctly produced sentence adds supporting evidence once per identified meaning, capped at three observations. Later independent recall is still required.
- **Dialogue decisions 6–8.** The three Bronze pilots must vary facts and wording on replay. Keep the negotiated time and place through the closing. Opening the choices prevents independent credit. A fresh draw favors weaker eligible meanings. Resuming a pending turn must preserve the earlier branch. The level book keeps scenario scores separate from words and verbs. After mastering all the scenarios in a tier, return to vocabulary. Only an earned vocabulary level advances that recommendation. A dialogue score alone cannot skip a level.

**Later** · R22 private story outlines, R23 post-mastery Libre, R24 level placement. The manual level selector is for testing. Dictionary classification and the remaining context links are tracked under R29–R32.

## Updating this document

Use the learner’s numbered answer or the review ID as the source. Keep one observable result per line. Update an existing line when its interpretation changes, record the reason if it changes the goal, and reopen it when a test fails. Keep private messages and transcripts out of this public file. A saved decision stays open until the behavior is present, and the original review ID keeps its own release and approval history.
