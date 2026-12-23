# Ruleta · everyday Spanish trial

**1.50.4 follow-up.** See the [everyday vocabulary audit](A1-A2.md), [112 practice situations](COMPETENCIES.md) and [two playable Bronze conversations](BRONZE-GOALS.md). The counts and editor-only rehearsals below describe the earlier build.

**Plan.** The learner approved independent CEFR guidance, local awards and evidence of proficiency. Use three usefulness bands. Reserve Platinum for optional specialisation only. Keep the public release on 1.45.0. Preserve the 1.48 ordering sample while awaiting phone feedback.

1. Expand the shared verb engine first. Add the imperfect for every supported person, contrast past events and habits, and teach constructions with paired Spanish and French in useful situations. Exercise combinations, exceptions and restoration before trusting the results.
2. Activate the small C03 and C08 draft. Separate meanings, source paths, approved uses and scores. Compare the original and expanded noun experiment against one fixed dictionary and measure exact overlap with playable cards. Check where automation is unsafe.
3. Test broad A1 and A2 abilities using original tasks and include B1 transfer work. Keep tasks distinguishable from proof of proficiency. Run small dialogue samples alongside vocabulary work. Defer mass-producing narrative branches until the learner tests the current generator.
4. Review each step for reuse and gaps. Run regression checks on source, ambiguous meanings, saved evidence, phone-sized interfaces, lookup and offline routes. Publish the feature-branch work and evidence only. No public app deployment.

## What is available in the 1.49 feature build

[What the counts mean](MEANING-COUNTS.md) · [CEFR tasks and sources](COMPETENCIES.md) · [24 new cards](FOUNDATION-PILOT.md) · [Test evidence](TEST-STATUS.md)

On the home screen open **Objectifs · A1 → B1**. The gold button opens the next task directly. Choose a band or one of the five skills for a specific goal. On the verb wall, open **Verbes en contexte**. The same lessons are available at the bottom of Objectifs.

Three independent properties answer different questions. **CEFR guidance** describes a task. **A medal** marks a milestone inside a unit. **Evidence** records what the learner actually did. For these short objectives, the count includes successful model matches and explicitly self-assessed responses without help. The list distinguishes self-assessment. Opening a model, transcript or translation records assisted work. An assisted attempt or another miss puts a prompt back into review. Raw answers are discarded. These counters never award a CEFR level or a grammar medal.

## Round 1 · verbs

The imperfect adds 515 form positions across 103 catalog verbs and five person groups. Several positions share a spelling. The regular families have separate progress even when the table combines identical endings. The full engine now has six tracks. The 12 uses below include those six and six shorter contextual lessons. Together the short lessons have 52 prompts. These usefulness groups are independent of CEFR placement and earned medals.

| Priority | French name | Spanish name | Example |
|---|---|---|---|
| Bronze | Présent | Presente | Entiendo la pregunta. → Je comprends la question. |
| Bronze | Action en cours | Estar + gerundio | Estoy enviando un mensaje. → Je suis en train d’envoyer un message. |
| Bronze | Futur proche | Ir a + infinitivo | Voy a salir. → Je vais sortir. |
| Bronze | Passé terminé | Pretérito indefinido | Ayer corrí. → Hier, j’ai couru. |
| Argent | Imparfait | Pretérito imperfecto | Antes corría los domingos. → Avant, je courais le dimanche. |
| Argent | Passé composé | Pretérito perfecto compuesto | Nunca he corrido una maratón. → Je n’ai jamais couru de marathon. |
| Argent | Impératif | Imperativo | Gira a la derecha. → Tourne à droite. |
| Or | Futur simple | Futuro simple | Te llamaré mañana. → Je t’appellerai demain. |
| Or | Conditionnel | Condicional simple | Me gustaría volver. → J’aimerais revenir. |
| Or | Présent du subjonctif | Presente de subjuntivo | Quiero que vengas. → Je veux que tu viennes. |
| Or | Plus-que-parfait | Pretérito pluscuamperfecto | Ya había salido. → J’étais déjà parti. |
| Or | Imparfait du subjonctif | Imperfecto de subjuntivo | Si tuviera tiempo, iría. → Si j’avais le temps, j’irais. |

**Why the formats differ.** An event and a background habit can use the same five-person drill. With a command there is no *yo* cell. With *estoy estudiando*, only *estoy* changes with the subject. *Estudiando* is the Spanish gérondif. In *Llevo dos horas estudiando*, the natural French is *J’étudie depuis deux heures*. *Entiendo* means *je comprends* and is present tense. Teaching the whole construction prevents practising a misleading literal translation. Before making a short lesson a full track, test the triggers, valid alternatives, irregular forms, mixed review, regional use and retention on another day.

**Technical review.** Existing checks assumed five tenses, five different irregular verbs per tense, and no search result for *tener imparfait*. Updated them to check actual tense support, including three basic irregulars for the imperfect. A five-question mix still exposes five distinct tenses. A family assessment still covers 15 person/family pairs for one tense.

## Round 2 · vocabulary

C03 and C08 now have 20 playable meanings each. The 24 dictionary additions include two words already tracked inside sentences. Sentence lookup now deduplicates by learning key. A wrist (*la muñeca*) must never earn credit for a doll. New launches and previous profiles use the same keys. See [the editorial checks](FOUNDATION-PILOT.md).

The [new inventory comparison](MEANING-COUNTS.md) revealed that filtering the expanded WordNet queue alone would find just six matches in the sample of 547 Spanish spellings. Start from the communicative goal and query all available sources. The 26 priority leads include four already present in cards or examples. Compare regional alternatives and words such as *foto* and *fotografía* before scheduling practice. Keep dictionary classifications and permission to fill a dialogue slot separate. Imported appearances alone do not award proficiency.

## Round 3 · A1 and A2, with B1 transfer

The 61 prompts exercise 15 band/skill combinations. Every band touches all eight broad areas. An activity with one response can test a request or refusal. It does not demonstrate that the learner can sustain a conversation. All 51 A1/A2 prompts are cross-referenced against the five Council of Europe activities in [the coverage guide](COMPETENCIES.md). The ten B1 prompts are a sample.

**Completion is still open.** The grid has examples in every activity. Full everyday coverage requires alternate situations and speakers, interaction after an unexpected answer, meaningful assessment of open production and delayed recall. Add unfamiliar tasks that use the same concepts without the model visible. Track evidence by skill and review blind spots in transport, public services, technology and other underrepresented subjects. The inventory is a comparison tool, not a fixed list of words every learner must know. Use the [broader progression](INTERMEDIATE.md) for the next levels.

## Round 4 · what can wait in dialogue

**Do now.** While selecting a word, store its sense, article, gender, number, subject links, permitted use, French rendering and one bilingual example. Validate agreement and cross-topic credit. **Can wait.** Draft the full branch library, longer conversations and scenario art once a small trial reveals whether the turn structure feels useful. The learner’s phone review matters before scaling the writing effort. Independent source checks and vocabulary additions can proceed.

The [editor-only rehearsal](../scripts/transfer-probe.mjs) reuses two playable A2 prompts. Run `node scripts/transfer-probe.mjs --examples`. The pharmacy draw has six approved body meanings. The detour draw has five eligible route meanings. Each has two times, a repetition option and a changed condition at the second level. Deduplication leaves 48 and 40 distinct exchanges. These are variations of **two** drafts, outside the playable scenarios.

| Moment | Pharmacy | Detour |
|---|---|---|
| Explain | Me duele la muñeca. → J’ai mal au poignet. | ¿Puedo pasar por el puente? → Je peux passer par le pont ? |
| Clarify | ¿Desde cuándo? → Depuis quand ? | ¿A qué hora piensa salir? → À quelle heure comptez-vous partir ? |
| New constraint | ¿Y si el centro está cerrado? → Et si le centre est fermé ? | Pero solo tengo una hora. ¿Me alcanza el tiempo? → Mais je n’ai qu’une heure. Est-ce suffisant ? |

The role check rejects a changed French sense, missing path, wrong word class, an unsuitable number, missing gender or wrong article. The route distinguishes *la subida está cerrada* from *el puente está cerrado*. A category match alone would let a doll describe a pain. The two topic briefs remain drafts. Shared artwork and feedback are the starting point. Dedicated sound, rewards, published topic IDs, progress, search and new branches are deferred until the interaction is reviewed.

## Verification and next iteration

- `node scripts/audit-gloss.mjs` now includes every new objective. The separate trial initially found 45 uncovered forms among 665 distinct spellings. After adding lookups, every token found a local or dictionary result. That checks availability. Review contextual quality separately.
- `python3 -B scripts/check-objectives.py` walks the 61 tasks and 52 contextual forms using their exact model answers at 320 and 412 pixels, checks for answer leaks in listening, horizontal overflow and progress after reload. Both widths passed all 113. The offline test in `scripts/smoke.py` separately checks assisted input, French typing, opening a verb table and cross-screen navigation.
- `python3 -B scripts/measure-learning.py PATH_TO_148 .` alternates five clean 360-pixel Chromium profiles per build, with service workers blocked. Home requested 141 JavaScript modules in both builds. Their raw size went from 2,326,995 to 2,340,862 bytes. The new 62,219-byte activity bank and UI loaded on first use, and the full dictionary stayed unloaded. Median local home times were 3,644 and 3,098 ms, verb wall opening times 908 and 728 ms, and first contextual lesson list 588 ms. Concurrent tests and local delivery make the timing differences inconclusive. Offline installation still caches the files. Measure real Android startup separately.
- For each new wave, run the bilingual and category audits, compare exact keys before and after, inspect two role draws with a changed constraint, replay the prior learner profile and repeat the mobile checks. Hold each ambiguous meaning for review individually. Keep public deployment on hold.

### 22 December 2026 · integrated verification

[Full run](test-runs/2026-12-22T232842Z-full.md) · 185/187 passed. Two search paths still expected eight body-part cards. Both displayed 20. The shared assertion now compares the complete displayed bilingual pairs to the catalog and verifies uniqueness and the correct sense of *muñeca*. [Follow-up audit](test-runs/2026-12-22T232958Z-audit.md) · 20/20 passed, including both failing routes and the offline case. Both runs used the same app fingerprint. [Latest status](TEST-STATUS.md) keeps device checks and learner sign-off separate.

## Short learner review

Use the feature build. No phone test is required before the next vocabulary audit.

1. **Verbes → Verbes en contexte → Action en cours.** Listen to *Estoy enviando un mensaje*. Open *Imparfait*, then the table. Check the difference between *corría* and *corrí*. Tell us if the French explanation alone would let you make a new sentence.
2. **Objectifs → A1 → Écouter.** Answer once by ear. Try a different task with the transcript. Only the first should add to “Sans aide” on a correct response.
3. **Objectifs → A2 → Échanger.** Choose the pharmacy or detour prompt. Give a natural answer different from the model, then judge it using the goal. Report any phrasing that felt forced.
4. **Objectifs → B1 → Parler.** Try to tell the story in your own words without looking. Record whether the prompt leaves room for a connected answer.
5. **Search → poignet** or **puente**. Open the topic book. Check the French meaning, listen, close, then return to the same word through a sentence.

Feedback can be as short as “2 OK, 3 too easy, 5 wrong sense”. A release decision is separate.
