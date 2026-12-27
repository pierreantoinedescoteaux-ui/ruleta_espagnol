# Conversation expansion and vocabulary links

## Plan

Start at 1.77.1. Count playable topics, purposes per tier and actual dialogues separately from potential matches. Retain the [move catalog](DIALOGUE-DESIGN.md), outing planner, shared social roles and specialized stories. Use the existing scenario renderer, preparation, saved draw and grading for additional purposes.

1. Rebuild the bilingual neighbourhood of all course cards offline. Separate discovery links from reviewed answers. Check agreement, contrast pairs, precise instructions and ambiguous French prompts.
2. Start with compatible tasks across topics. Bind reviewed Spanish and French senses to grammatical roles. Vary who acts, what they choose, where and why. Add specialist situations where those frames fail. Give the learner multiple purposes within each tier.
3. Exercise every new branch and every allowed value. Challenge scopes, inappropriate substitutions, saved progress and partial topics. Check actual conversations independently. Compare the book, practice and map entry points.
4. Verify regression and offline upgrade before releasing. Leave unreviewed combinations out.

## What changed in 1.78.0

In a topic open **Dialogues**. A medal controls difficulty. Each row within it names a purpose. For example, **Heure et durée** keeps the existing duration conversation and adds two choices per medal. Starting an Argent exchange during a Bronze pass leaves the path on Bronze. Return through **Dialogues → Reprendre** to restore the exact decision.

| Measure on the same course | 1.77.1 | 1.78.0 |
|---|---:|---:|
| Main topics with a dialogue, out of 63 | 21 | 44 |
| Main topics with dialogues in all three medals | 15 | 44 |
| Selectable rows in those 63 topics, including different medals | 62 | 296 |
| Other lists with dialogue, out of 217 category and family lists | 17 | 50 |
| First-level word placements with a direct speaking role, out of 1,226 | 118 | 279 |
| Bilingual cards allowing an alternative, out of 2,520 | 161 | 426 |
| Distinct Spanish example lines with an alternative | 271 | 383 |

The earlier [move catalogue](DIALOGUE-DESIGN.md), 11 social roles, outing planner, chapters and authored scenarios are still in use. A move such as asking for clarification only becomes playable when a conversation supplies facts, allowed responses and consequences. The [old inventory](FEEDBACK-177.md) counted what could be launched then.

The 234 additions are **six reusable patterns across 39 topics**. Their wordings and draws can vary. The 296 rows include 103 Bronze, 98 Argent and 95 Or. Derived category lists reuse the corresponding patterns and do not inflate these totals. No standalone word, XP target, tier requirement or map stop was added.

| Medal | Decision and transfer | What the answer can demonstrate |
|---|---|---|
| Bronze | Choose, then answer a practical follow-up. At a café decide between eating there and taking food away. At a shop choose how to pay. | Recognize both actions. Try *prefiero* or *quiero* followed by an infinitive. A short answer can communicate a choice without proving a verb form. |
| Bronze | Speak for Ana, then say whether your plan matches hers. | Move from *ella quiere* or *va a* to *yo voy a*. The learner invents her original plan in a role-play. |
| Argent | Negotiate a scheduling constraint or a different preference, clear up a misunderstanding and decide who will notify Ana. | Preserve or change an earlier choice, then distinguish *puedo* from *puedes*. |
| Argent | Correct a relayed message, give the source, then state your plan. | Distinguish another person’s wishes from your own. Keep her revised plan for the last turn. |
| Or | Tell what changed, explain the outcome, reconsider it and advise someone. | Contrast intention, event and hypothetical alternative, including *quería*, *pude* and *preferiría*. |
| Or | Arrange a time, check the plan, choose a fallback and tell the group. | Reuse the selected backup, or defer the decision. |

### Practical boundaries

The 39 domains bind 204 action complements representing 194 distinct Spanish/French pairs. The starter pool is intentionally small. For example, *pedir dos arepas*, *descansar quince minutos* and *llamar al jefe* each have different constraints. The shopping frame changes *el bolso rojo* to *la gorra roja* while keeping the card *rojo*. Forty placements also allow reviewed alternate complements. A French speaker can say *Quiero tomar el autobús* for a choice involving *el bus*. The trip is resolved without claiming literal recall of *el bus*. A tapped hint cannot become independent evidence. Offering *el tren* when only bus and metro were proposed does not silently choose either.

[Domain rows](../js/dialogue-domains.js) own the situation, action and permitted bilingual pairs. [Tasks](../js/dialogue-tasks.js) own reusable turns, roles, grammar and decisions. The [renderer](../js/scenario-engine.js) selects legal pairs, remembers the draw and applies branch facts. A narrow category needs two matching senses in scope. A stored or forced index cannot admit an outside word. Authored turns keep their earlier positions. The guided planner can select an eligible unused goal for a practised word. Manual Mix, specialist chapters, outings and grammar practice retain their own formats.

The remaining 947 Bronze placements have a sentence route in the audit. A sentence does not imply a dedicated dialogue role. Nineteen main topics lack a named exchange, including introductions, opinions, weather and grammar topics. Four broad collections have no direct entries. Several unrelated domains can still share an overall plot. These templates interpret a bounded set of choices and do not grade arbitrary conversation.

## Finding alternatives

[Offline bilingual search](../scripts/nearby.py) used the [pinned multilingual E5-small model](CONCEPT-PILOT.md) on all 2,520 public cards. No vector index, learner records or translation service are needed on the phone. The process compares Spanish and French meaning labels together. Editorial review checks the precise sense, direction, region, register, grammatical role, agreement and example before accepting an answer. Close neighbours can be opposites. *Antes del almuerzo* and *después del almuerzo* must stay separate.

Of the 265 additional prompts, 31 have an approved response among the current five nearest course cards. Including earlier course and dictionary rankings and normalizing articles brings that overlap to 78. Adding exact dictionary leads brings it to 144. The other 121 were editorial additions, including related expressions and inflections. These are overlapping sources of evidence. The model alone cannot be credited with the gain. The 771 accepted card/response pairs include article variants, up from 304 with no removals. Collapsing article-only copies yields 532 versus 208.

Discovery has a different standard. [Reviewed connections](../js/nearby-data.js) contain 566 two-way links touching 954 public cards. Of those links, 558 appeared in a top-eight search in at least one direction, either inside a word class or across classes. The other eight include *pagar* with *la cuenta*. The first review retained 270 same-class and 204 cross-class mutual first choices. A later pass added 37 from broader inspection, 38 from empty lists and 17 from missing support words. Similarity and mutuality alone were insufficient, including *el gato* with *el chat*.

With the same current answers, a fresh learner sees a new first-page option on 928 cards. Most already had generic suggestions. The number of nonempty lists grew from 2,444 to 2,485 of 2,488 eligible cards. *La libertad*, *rápidamente* and *jubilado* remain unlinked. Earlier theme options stay reachable. Due and weak words can change the order. Browsing earns no recall.

## Trial and repeatable checks

- The [topic brief](TOPIC-WORKFLOW.md) ran for each of the 63 topics before and after this pass. Existing vocabulary, examples, artwork, speech, feedback, lesson flow, map and unlocks are reused. The new situations use the parent topic’s assets. No new rewards or specialist audio were needed. The updated [metadata export](../scripts/metadata.mjs) keeps dialogue-only contexts separate from new vocabulary.
- Independent simulated review found that a second valid preference could fail against a random model, a feminine colour could miss credit, and a fallback needed to affect the next turn. The fixes use accepted frames, exact surface bindings and a stored choice. The mobile trial exposed the missing resume cue on an elective higher tier. These cases are now regressions.
- Run `node scripts/check-pilots.mjs` for all binary decisions in the 254 authored and generated recipes. The 4,464 paths are branch tests. They do not represent separate stories. Run `node scripts/audit-dialogues.mjs` for per-topic inventory and `node scripts/audit-replay.mjs` for placements and lookup coverage. The latter found no missing lookup for 1,108 sampled tokens across 26,730 turns. A lookup does not prove the correct sense every time.
- Run `node --test tests/{dialogue-tasks,dialogue-availability,accepted-answers,nearby}.test.mjs` for reusable slots, alternatives, exclusions and restored progress. Use `python3 -B scripts/smoke.py --only task_dialogues enlaces` for mobile flow. See [dated results](TEST-STATUS.md) for R216–218.
- To repeat discovery in an environment with NumPy and the [model dependencies](CONCEPT-PILOT.md), run `OPENBLAS_NUM_THREADS=1 python3 -B scripts/nearby.py "$E5_MODEL" "$EXTERNAL_DIRECTORY"`. Keep raw rankings and vectors outside the repository. Review exact bilingual keys in both directions, then check [answers](../js/accepted-answers.js) and discovery separately. Never promote an answer from a score alone.
- In isolated Chromium, the first page for *el tren* showed *el tren directo*, *la estación de tren* and *tomar el tren*. Other checks covered *pedir*, *el pez*, *el paso* and *la espalda*, paging, saving, a 320-pixel screen and offline reload. Naturalness, useful variety over time and voice recognition on the learner’s phone still need real use.
