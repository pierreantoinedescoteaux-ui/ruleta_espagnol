# What changes when you replay a conversation?

**Private trial · Ritmo 1.44.0** · [Review log](REVIEW.md)

The [selection guide](MECHANISMS.md) explains why the same learner may now see different prompts. The app favors useful, familiar or weak terms among the compatible options. For supported new expressions, tap the underlined cue for Spanish and audio. Opening help changes how the response is scored. Unmapped phrases can still appear.

Open **Course à pied → Dialogues → Bronze → Prévoir une sortie de course**, finish and tap **Rejouer**. Choosing the first response throughout gave these two actual runs. Both players agreed to the first suggestion.

| Detail | First run | Replay |
|---|---|---|
| Invitation | ¿Tienes tiempo para trotar el lunes a las siete? | ¿Te animas a salir a correr el viernes a las ocho? |
| Meeting point | Nos vemos cerca del estadio. | Quedamos al lado de la fuente. |
| Pace | Prefiero correr un poco más rápido. | Prefiero empezar a un ritmo suave. |
| Confirmation | Perfecto, quedamos cerca del estadio el lunes a las siete. Empezamos un poco más rápido. | ¡Listo! Nos vemos el viernes a las ocho, al lado de la fuente. Empezamos a un ritmo suave. |

Choose a different time on the first turn and check the agreement at the end. **Reprendre** restores a pending named exchange or the conversation offered after recall. **Rejouer** draws new facts and wording. The app keeps the last draw and branch choices as numbers. The pool is finite and an older combination can recur.

| Level | Running example | What to try |
|---|---|---|
| Bronze | Prévoir une sortie de course · 3 replies | Agree on time, meeting point and pace. |
| Silver | Négocier le rendez-vous · 5 replies | Defend the meeting point or accept a counteroffer. Correct a misunderstanding. |
| Gold | Raconter ses débuts · 6 replies | Talk about experience. A setback changes the next question and the closing. |

## Three beginner trials

The preparation uses possible learner replies in the current draw. *Sí, puedo a las seis* calls for **poder** and *Prefiero correr…* for **preferir**. *Nos vemos…* uses **ver**, while *Quedamos…* uses **quedar**. Different draws, branches and previous practice change the list. The highlighted line explains the recommendation. Branch-specific words may appear later.

**Pratiquer les verbes** groups the forms into one short rehearsal. **Passer** keeps the same draw. Tapping a displayed answer shows exposure. Speaking after revealing the choices counts as supported practice. Neither establishes independent recall.

Try **Prévoir une sortie de course**, **Prendre un verre** and **Parler de ses émotions** under **Dialogues → Bronze**. Take the second option on replay. The first two share a plan for meeting up. The third follows an event, a feeling, a request for support and a way to feel better.

Here is the running recipe in plain language.

1. Draw an activity, day and two possible times. Pick a way to invite the learner. Save the actual time they accept or counteroffer.
2. Draw two different meeting points. Each must be a singular noun approved for a meeting place. Within each, choose a spatial relation. The same relation can yield *cerca del puente* or *cerca de la iglesia*. Choose a question structure separately.
3. Ask for a pace in running or a drink at the café. Carry the chosen activity detail, day, time and place into the closing. In the harder version, challenge the meeting place and let the learner accept or defend it.

The trial checks eight generated scenarios across 168 decision paths. Their 22 distinct word pools contain 78 different Spanish and French pairs, plus 20 place phrases. Reused pairs occur more than once. The inspection file has 223 rows when every use, including nested phrases, is counted. These are different ways of measuring the same content. They do not represent 223 different conversations.

## One template in two places

Open **Signaler une douleur** at level 2 in **Course à pied** and **À la salle de sport**. The two activities use the same three questions and branching logic.

1. For *Me duele ___*, take a **noun** within **Parties du corps**, including its subcategories. Require a **direct link to the activity** and a **singular article**. In this reviewed pool the verb must be *duele*. Plural body parts would need *duelen*.
2. Choose among eligible meanings. Favor a weaker one and vary the leading suggestion on replay. Keep the Spanish article and render the French contraction separately.
3. Ask how it feels. For *Es un dolor ___*, take an adjective from the reviewed intensity list. *Leve* becomes *légère* with French *douleur*. The modifier agrees with the word for pain.
4. Offer a pause or a return home. Use the learner’s choice to close the dialogue.

| Context | Eligible nouns | Possible line |
|---|---|---|
| Running | la rodilla, la pierna, el pie, el tobillo | Me duele la rodilla. · J’ai mal au genou. |
| Gym | la pierna, la espalda, el hombro, el brazo | Me duele el hombro. · J’ai mal à l’épaule. |

*La pierna* has one meaning shared by both activities. *La mano* belongs to the body book and has no direct link to either activity in this trial. A link between running and the gym never adds every gym word to running.

## What the numbers mean

- **82 of 383** measures a specific transition. On a fresh profile, recall one level-one item in isolation and see where the player goes. 82 lead to dialogue, 301 to a sentence. All 383 have French prompts. They represent 374 different card IDs across 31 topic lists.
- **99 of 627** catalog cards have a reviewed social role or an exact link to a generated slot. The other cards can still be studied and scored. 355 cards have at least one direct context link and 29 have several.
- **6,842 of 29,887** dictionary meanings currently have a category path, across 240 paths. Each dictionary meaning has a French gloss and word class. 612 cases need disambiguation and 22,433 have no mapped path. Only 116 dictionary meanings currently inherit a reviewed context through an exact catalog match.
- **En dialogue** in the result screen measures the current topic and level over new attempts. It separates answers with help, answers without help and identified terms still unused. Older sessions have no per-turn record. A word in a partner's question never counts as the learner producing it.
- **Verb progress** is separate. *Probé* can use the regular -AR past-tense pattern for *yo*. *Pruebo* needs a present-tense stem change. A shared grammar score cannot establish that someone knows the meaning of *probar*.

## How to extend it

Keep meanings, their written forms, category membership, context links, compatible sentence slots and learner evidence separate. Match the Spanish, French meaning and word class together. Keep ambiguous candidates in review. For each activity, pick a goal, name the required facts, check agreement and permit only compatible actions. Test every branch and at least two contexts before widening the pool. If the pool is too small, keep word and sentence practice available.

The scripts classify and audit the dictionary and the app generates exchanges from reviewed patterns. Someone still needs to define the goal and check what a person would naturally say. For example, *pollo* can describe a bird or food. Even a correct category alone cannot determine the right activity or verb.

## Research behind the design

- [W3C SKOS](https://www.w3.org/TR/skos-reference/#semantic-relations) distinguishes broader and narrower categories from symmetric associations. Associations do not propagate automatically.
- [OntoLex-Lemon community report](https://www.w3.org/2016/05/ontolex/) separates an entry, its forms and its senses. [Universal Dependencies for Spanish](https://universaldependencies.org/es/pos/ADJ.html) describes adjective agreement.
- [Open Multilingual Wordnet](https://github.com/omwn/omw-data) supplies candidates for review. In a local test, 13,566 of 17,868 noun entries matched a Spanish noun. Of 244 bird candidates, only 71 had a single matching Spanish–French sense in that branch. This is why the trial keeps a review step.
- [French Wiktionary via Kaikki](https://kaikki.org/frwiktionary/Espagnol/index.html) supplied the existing bilingual dictionary. The new offline index joins 175,783 attested inflected forms to their base entries. The [dictionary credits](DICTIONARY.md) apply.
