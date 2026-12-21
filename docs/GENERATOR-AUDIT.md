# Where continuous practice can grow

Audit of Flujo 1.15.0 at `51453eb`. The tables below preserve the Flujo baseline. Current comparison below. [Practice decisions](TOPIC-PRACTICE.md#generator-decisions) · [Roadmap](ROADMAP.md)

## Rituales

The seven shared roles cover 43 exact senses. All have reviewed follow-ups, eleven in total. Try a longer conversation in *Au café à Cartagena* or *Au café* to choose sugar for a hot drink or ice for a cold one. Try *Animaux de Colombie* to talk about a camera after choosing to photograph an animal, or binoculars after choosing to observe one. An unfamiliar animal takes an indefinite article in both languages. Introductions distinguish meeting a friend from seeing family. Durations lead to pace, sets lead to repetitions. Exercise and dance keep their existing branches. A scene that renegotiates the action skips premature details. Starter rounds stay short.

**Adding a role.** Run `node tests/social.test.mjs`. Use a shared action pair only when every object works in both languages. Review one friendly and one polite scene, a counterproposal, and the full sentence behind each gap. A follow-up question can be a neutral bilingual pair or two pairs in familiar then polite register. Restrict it by term and, when needed, by `afterActions`. For a change of perspective, `sentenceFrames` can override the default questions and replies in alternating pairs. For example, *¿Te puedo presentar a mi hermana?* keeps the learner as the person making the introduction. Keep the original headword for grading.

Checks cover all approved roles, bilingual option collisions, unreachable links, scope, counterproposals, partner register and lookup coverage for Spanish dialogue tokens. The checks cannot judge whether a phrase sounds natural. A human review of each new scenario is still needed. This pass changes the shared social planner. Dedicated scripted conversations have their own content.

Older exchanges in exchange.js have their own replies for pauses on a run, checking in with a friend and café orders. Separately, the translated-example test compares cues across the catalog. The theme-4 check exposed the same French prompt asking for both *dinero* and *plata*. The informal example now asks to borrow bus fare. A passing check cannot tell whether a native speaker would use a phrase in that setting.

## Pistas

**Trial.** Search *conversation gym* for a session with a partner, *pec deck* or *bench press* for the smaller *Musculation* collection, or *Choisir ses exercices* for the five-word mission. The Gym brief grew from 20 cards and 56 practice prompts to 25 cards and 86 prompts. The app now has 571 meanings and 155 overlapping search lists. All have sentence targets, 42 have one prompt per target and 14 have dialogue. Run `node scripts/audit-generator.mjs` to check.

**Delivered.** The five original bilingual cards cover *el press de banca*, *las aperturas en máquina*, *las sentadillas*, *el peso muerto* and *las flexiones*. All five have English cues, examples, word types, articles, translated vocabulary practice and two venue prompts. *Pec deck* is a lookup cue for the fly exercise on the machine. Fresh Gym foundations include all five. Earlier goal IDs and started foundations stay intact. Choose Libre to reach the new material immediately on an older profile.

**Shared planner.** A role can supply one bilingual action list if every combination works. Otherwise give each exact headword its own actions in `js/social-data.js`. An optional third field adjusts the French object after a quantity, as in *des squats* → *dix squats*. The same choice appears in prompts, complete action gaps, corrections, the recap and the next encounter. For example, *¿Con qué ejercicio quieres empezar?* can lead to *hacer remo con la mancuerna* or *hacer press de banca*. In longer exchanges a treadmill invites a duration, while strength exercises invite a number of sets. Salsa now pairs *el ritmo* with *marcar* or *aprender a seguir*, and asks about music. The café asks what the partner feels like drinking. Keep judgments about register and meaning human. Verify a proposed role with `node scripts/preview-subject.mjs Gym --summary` and `node tests/social.test.mjs`.

A follow-up may use `afterActions` to restrict which openers it follows. Asking for sets after agreeing to three sets repeats known information. Rotate actions independently of preference and recommendation turns. Test quantity variants as well as the first option.

**Reused.** The Gym tile, venue, lift, translated rewards, speech and band already apply to this material. The new child list inherits the same art and exercise selection. Independent recall remains necessary for timed practice. Knee, shoulder and back are supporting details, separate from the exercise grade. No new asset or model is needed. The related-sense check matched 25 of 25 cards with zero editorial flags. Additional equipment and personal training advice are outside this trial.

## Palabras

The [daily expansion](DAILY.md) brings the catalog to 566 senses and 154 overlapping search lists. Every target has a translated example, 42 lists have one prompt per target and 13 have reviewed dialogue roles.

**Introductions.** Open *Mon quartier et mes proches* or search *Famille et amis* and choose *Dialogue*. Both use the same seven reviewed relationships and 28 additional sentence prompts. The first turn uses only relationships in the current level. Try *Te quiero presentar a mi hermana*. The partner replies with *tu hermana* or *su hermana* according to the register. Longer scenes ask what you do together, introduce local places and let you rearrange a coffee meeting. Only the selected relationship earns target credit. The neighborhood detour, early goodbye and unchosen options award none. The shared planner handles scheduling, corrections and the closing recap. Each additional relationship needs a verified bilingual learner form and both partner forms.

## Rotación 1.24.0

Run `node scripts/audit-generator.mjs`. All 151 overlapping search lists have sentence targets. 42 have just one prompt per target. 12 have a reviewed dialogue role, up from 9 of 142. These are overlapping views, not separate courses. The three original packs still have 918 prompts.

Previously the shared planner could ask for a reason and a follow-up. Now it can propose a different choice. In Libre or above the first level, every third shared scene starting with the second includes a counteroffer. The learner may stay or switch. Check the final choice in the recap and in-session memory. Try proposing four sets and accepting three in *conversation nombres*. Tests replay both paths for every shared role. Older authored stories keep their own steps.

The introductions goal proposed in this round shipped for the Palabras trial. Add verified compatible senses, then test the same role in two lists. A personal expression with its own bilingual example already works in sentence practice. Its conversational register and valid responses still need evidence.

## Matices 1.21.0

Run `node scripts/audit-generator.mjs --details` to see the target and search-list breakdown. These are distinct Spanish prompts available for practice. Several can share a pattern. Conversation paths are measured separately.

| Free practice | Prompts before → now | Single-prompt targets | Single-pattern verb and tense filters |
|---|---:|---:|---:|
| Course à pied | 380 → 476 | 0 → 0 | 15 → 0 |
| Émotions | 118 → 166 | 8 → 0 | 4 → 0 |
| Café entre amis | 196 → 276 | 12 → 0 | 7 → 0 |

The 918 prompts cover 128 distinct meanings across the three sets. Each target now has two or more patterns in its own set. All 35 filters have at least two patterns. When a learner succeeds, prefer another structure the next time the same target appears, subject to unseen prompts and grammar help. First encounters still favor short phrases. Test actual consecutive turns in addition to counting available examples.

The wider catalog has 417 cards. All 142 overlapping search lists have prompts for every target. Lists with exactly one prompt per target fell from 48 to 42. Nine have reviewed dialogue roles. These counts describe overlapping views, so adding the counts across views would double-count cards.

## Compás comparison

Run the same audit on Compás 1.16. Its replay now includes the dedicated before, during and after running conversations and advanced clarification turns. Coverage now reaches 694 prompts across 128 distinct topic meanings. Course à pied increased from 308 to 380 lines. Its 23 single-prompt targets now have a second use. The other two topics still have 20 single-prompt targets in total. Dialogue focus coverage grew from 22 to 38 meanings. The 26 verb and tense filters with only one pattern remain a useful next target.

Compás accepts the two equivalent examples below and separates supporting words from target outcomes. The [editor workflow](UNIT-DRAFTS.md) now sees named slots and proposes related groups automatically. Gym and Salsa are development drafts only. Compare [current behavior](TOPIC-PRACTICE.md#progressive-practice-and-local-spanish) with the original recommendations below.

## How much actually changes?

Run `node scripts/audit-generator.mjs --details` from the project root. It reads built-in data only. It measures what the selector can target, including every compatible combination, and replays dialogue choices in both roles at five fixed draws. This is a content and code audit. It does not measure human learning or session frequency.

| Topic | Cards | Different Spanish prompts | Cards with a single target prompt | Cards with only one sentence pattern | Eligible dialogue targets | Observed sequences of goals | Verb and tense filters with only one pattern |
|---|---:|---:|---:|---:|---:|---:|---:|
| Course à pied | 59 | 308 | 23 | 30 | 6 | 2 | 15 of 18 |
| Émotions | 36 | 118 | 8 | 8 | 8 | 3 | 4 of 7 |
| Au café | 39 | 196 | 12 | 15 | 8 | 1 | 7 of 10 |

Across all three topics, 128 distinct senses out of 391 catalog cards have a target prompt. Overlapping cards count once. **43 of those 128 senses have only one target prompt.** A word can also appear incidentally. For instance, *¿Cómo te encuentro en Strava?* targets *en Strava*, while *Ayer te busqué en Strava* targets *buscar*. A retry for the first expression can repeat the same question. A different place, person or day can yield many prompts with the same pattern.

**22 senses can steer a dialogue directly.** Other words appear in turns without driving the choice of scene. [Mix](../js/flow.js) can switch to a different focus when a target lacks dialogue support. [Conversation](../js/exchange.js) stores real decisions about orders, dates and meeting points. However, the café always moves from seating to ordering to sharing food to making plans. The second running sequence adds a rescheduling step. Goal sequence counts ignore who starts, wording, different answers and different final plans.

## Confirmed grading problem

In Phrase entière, submit *¿Regresamos el sábado?* for *On revient samedi ?* when the target is *el sábado*. The authored model is *¿Volvemos el sábado?*. Reproduced with the actual [assessment and scoring functions](../js/flow-feedback.js) and an empty synthetic save. A single substituted verb bypasses comparison, records a miss and queues *Volvemos* for repair. The same happens with *¿Cómo te busco en Strava?* in place of *¿Cómo te encuentro en Strava?*.

**Proposed fix.** Accept reviewed equivalents when practicing meaning. Keep the required verb strict in a conjugation exercise. For unrecognized substitutions outside the target, offer comparison before updating scores or scheduling a repair. Preserve a real omission, typo or wrong agreement as a specific correction. Self-validation never awards independent recall. This requires knowing which span is being tested and which supporting alternatives are allowed. Accepting any sentence containing the target would miss changes of meaning, including negation.

## Recommended next increment

1. **Protect the learning signal.** Add both grading cases above as regression tests. After a mistake in a known slot, retry the same sense with a new purpose or speaker. An error in a supporting word should not automatically lower the target's score. Preserve the existing hint, mic, self-validation and Sprint rules.
2. **Give each practice session a different reason to talk.** Begin with running before, during and after a run. For example, negotiate distance, revise it after knee pain, then compare the result and exchange Strava details. Keep the agreed time and place across changes. Allow learners to initiate questions, ask for clarification, decline and suggest alternatives. A learner can stop at each normal milestone.
3. **Reuse those conversations across sections.** Move reusable moves such as invitations, declining, rescheduling, expressing a preference and asking back into reviewed bilingual blocks. Each declares the facts it needs and the facts an accepted answer changes. Keep situation-specific constraints in the content. Use the current selector and controls. Avoid a new home tile for each move.

| Suggested rollout | Material already in the app | What the next experience could do |
|---|---|---|
| Running × Gym × body | 20 gym cards, 8 body cards, existing gym introduction and run invitation | Talk about habits, agree on a workout, adapt a plan when a knee hurts, follow up after the run. |
| Café × Salsa × opinions | 10 dance cards, a branching dance invitation, café music and plans | Ask about a song, explain a preference, suggest a night out, decline or change dances. |
| Émotions × everyday conversation | 8 emotion aims, questions, connectors and modal expressions | Tell a friend what happened, ask how they feel, respond to good news or offer support. |
| Transport × trails | 10 transport and 8 landscape cards, bus dialogue | Ask directions, miss a connection, renegotiate a meeting point and describe the hike. |
| Introductions × family × Montréal | Existing small talk and the [earlier bilingual source audit](CONTEXT-SOURCES.md) | Practise where you live, your relatives and comparing cities. Review local details separately. The earlier search found 1,492 family leads and no Montréal matches. |

The venue scenes live in [dialogue.js](../js/dialogue.js), separate from continuous dialogue. Reuse their bilingual content and preserve the short venue lessons. Existing cards and source hits still require compatibility checks. For a new topic, [subject discovery](../scripts/subject.mjs) currently indexes only the original single-slot examples when reporting sentence aims. Include named-slot variations before using its output to estimate coverage.

## Proposed acceptance checks

- Reach three different conversation goals in running without changing menus. Changing a location must leave an agreed distance intact. Reject a conflicting transcript without changing the plan.
- Give each of the 23 single-prompt running targets a second meaningfully different use. Verify a retry changes purpose or speaker, not just the day.
- Reuse an invitation and a counterproposal in Gym and Salsa without adding mode-specific UI. Expose them through the current venue and topic entries.
- Re-run the audit, inspect actual French and Spanish pairs, and test one new learner and one returning learner. Leave unsupported categories in word practice until their example pairs and conversational roles have been checked.
