# Let the learner steer the conversation

Claves implementation. The [move catalog](../js/intent-data.js) starts with 28 connected moves across Gym, Café, Bus, hiking and getting acquainted. A move is one step in a conversation. The examples below illustrate possible routes. The [selector](../js/intent.js) checks the opening, recent choices, prerequisites, support words, explicit agreements, stage and pending requests. At Découverte, stop after at most two learner replies. Higher levels allow longer branches and more responses. An unfinished café order can be offered again once in structured practice. Libre lets the new subject stand. Refusal ends the proposal. See [replays](../tests/intent.test.mjs).

To extend, reuse a compatible opening from the role in js/social-data.js or add a reviewed bilingual move, response variants, any minimum stage and supported next moves. Test all paths, including endings. No automatic invention of dialogue from new nouns. The design below also covers future cases. Existing [social planner](../js/social.js) and [older exchanges](../js/exchange.js) stay playable while the shared selection logic is tested.

## Why a gym greeting went too far

The current planner chooses an approved role from the available senses. Its opening and recommendations can revolve around a pair of actions. It can already handle some spontaneous encounters, tangents, tone changes and counterproposals. Several paths still expect an outing or an appointment. The vocabulary that happens to be available can steer the conversation before the speakers have a reason to discuss it.

Give the speaker a current purpose. The setting supplies possible topics, people and resources. The active subject follows what the partners actually say. A person at a café can talk about a hike until they say goodbye. The coffee only becomes relevant again if there is a live reason, such as an open order.

## Select the next turn

1. Start with the relationship, register, location, learning focus and an actual purpose. Without a specific cue, start broad. A gym partner asks *¿Qué vas a entrenar hoy?* A person walking up to an occupied bench can start with *¿Ya terminaste?* Each opening has its own conditions.
2. Carry forward the last established intent, speaker, active subject, mentioned people and objects, accepted details, pending request and recent moves. A proposal stays separate from an agreement. Count only a confirmed answer. Preserve existing privacy limits and avoid storing transcripts.
3. Filter possible moves by their requirements. A resource must be shareable before proposing turns. An exercise has to be mentioned before asking about its sets. A date needs mutual interest. An explicit refusal closes the proposal. An exit wins immediately.
4. Among valid moves, answer outstanding questions first. Then prefer the learner's latest contribution, an enabling cue and an underused practice goal. Penalize repeated openings, follow-ups and forced appointments. Vary among the remaining moves using the existing replayable sequence. Never infer that standing in a gym means wanting to count reps.
5. Offer a natural ending as well as a continuation. A tangent can become the main subject. Resume an earlier question only if still relevant and accepted. If the system cannot interpret free speech, offer to compare, rephrase, choose or leave without recording an invented error.
6. Use existing bilingual examples, checked alternatives and speaker agreement. If a move lacks these, choose another safe move, a sentence or a word activity. Record the editorial gap. A new topic should supply reviewed language and applicability conditions. A new planner is unnecessary.

## Branch library and learning order

| Stage | Reusable moves | Typical opportunity | Evidence this should stop |
|---|---|---|---|
| 1 · Découverte | Greet, name an activity, answer briefly, ask back, accept, decline, say goodbye | An encounter with someone doing the same activity | A satisfactory answer or explicit exit |
| 2 · Pratique | Ask about routine, express a preference, give a reason, ask permission, ask about availability, offer to share, ask for help, clarify a detail | A shared interest, occupied resource, unclear word or open question | A refusal, confusion requiring help, or no interest in details |
| 3 · Maîtrise | Tell a short past story, compare, disagree politely, negotiate, correct a misunderstanding, offer an alternative, follow a tangent, resume or change topics | A conflict, a new interest or an attempted repair | An agreement, goodbye or preferred new topic |
| Libre | Combine compatible moves with varied register and speaker initiative | Any supported situation | Stop early even if the exercise has turns left |

Start with one or two learner replies. Later offer three to five and an optional longer exchange. A richer level gives more choices, including short paths. Keep a visible exit and reviewed phrases such as *Me tengo que ir, ¡nos vemos!* at every level. Separate a completed learning target from the number of turns.

### Two valid routes from the same room

- *¿Qué vas a entrenar hoy?* → *Hoy me toca pierna. ¿Y tú?* → *Yo voy a hacer espalda.* → *¡Que te vaya bien!* The partners exchanged plans. End without an equipment question.
- *¿Estás usando este banco?* → *Sí, me faltan dos series.* → *¿Podemos alternar?* → *Claro, dale.* If the answer is *Ya terminé*, the bench is free. Drop the request to alternate.

These are original design examples. Check the register and vocabulary with the topic review before publishing.

| Shared purpose | Gym | Café | Bus | Hiking |
|---|---|---|---|---|
| Ask about plans | Today's workout | Weekend plans with a friend | Destination when relevant | Trail choice |
| Check availability | Bench | Empty chair | Seat | Space in a walking group |
| Ask permission | Alternate | Borrow a chair | Sit here | Join the group |
| Adjust a plan | Lighter workout | Different table | Another route | Shorter trail |
| Social follow-up | Training habit | Interest the learner mentioned | Ask about the neighborhood | Ask about a previous hike |

Do not alternate a bus seat like a weight bench. The broad purpose transfers, the permission and reply must fit the resource.

## Discovery trials already run

| Editor query | Useful match | False or weak match | Next test |
|---|---|---|---|
| `node scripts/subject.mjs Randonnée sendero caminata` | Six catalog matches including *el sendero* and *el mirador* | Three existing aims were tied to coffee. The lookup also returned a political sense of *senderismo*. | Keep the [sport sense](https://dle.rae.es/senderismo) and test a hike independent of the café |
| `node scripts/subject.mjs "Faire connaissance" conocer cita` | Twelve matches including *desde hace poco* | *Conocer el mercado* misses the social intent. [Cita](https://dle.rae.es/cita) also means quotation. | Distinguish meeting people from romantic interest. Refusing an invitation must leave a natural exit. |

Repeat with S02 and X03/X08 independently. Test unseen combinations with fixed seeds. Compare opening intent, active topic, final agreement and next response across several runs. Reject dangling questions, contradictory recaps, repeats after refusal, forced returns and a register switch without a cue. Sample the Spanish and French aloud. Distinct strings alone do not demonstrate conversational variety.

## Research basis

The Instituto Cervantes [A1–A2 functions](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/05_funciones_inventario_a1-a2.htm) include asking about plans and expressing them (§§3.9–3.10), asking permission (§4.8), suggesting (§4.13) and saying goodbye (§5.21). Its [B1–B2 inventory](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/05_funciones_inventario_b1-b2.htm) distinguishes reformulation (§6.14), opening and closing a digression (§§6.18–6.19), declining a topic (§6.20), and moving to a new topic or closing (§§6.27–6.31). Use these functions to identify gaps. The proposed stages are local teaching decisions, without CEFR certification or imported course text.
