# A second conversation · 1.74

Try *Comment dire « on » ?* in the grammar shelf. Compare *Se vende una bicicleta* with *Se venden libros usados*. In *Aquí se ayuda a los niños*, the people introduced by *a* do not trigger a plural verb. A conversation asks about paying by card. The later encounter asks whether a neighbourhood is quiet. Both require the learner to produce Spanish in a new situation.

## Six additions

Each [lesson](../js/grammar-patterns.js) has a French explanation, a model and eight sentence decisions. Square brackets identify the narrow choice and braces mark a longer phrase. A limit case tests when the simple shortcut stops working.

| ID | Where to look | Decision | Useful contrast |
|---|---|---|---|
| impersonnel | Se faire comprendre | Express a general *on* or describe what is for sale. | *Se vive bien*, *se venden libros*, *se ayuda a los niños*. |
| negation | Relier les idées | Place *no* when the negative word follows the verb. | *Nadie responde* and *no responde nadie* are both valid. *Ya no* and *todavía no* differ. |
| questions | Poser des questions | Define, identify, select or ask who. | Accept *qué bus* and Colombian *cuál bus* in the bus question. |
| articles | Les adjectifs et les accords | Recognize gender independently of the ending. | *El agua fría*, *esta agua* and *las aguas*. The noun stays feminine. |
| comparer | Donner son avis | Compare a quality, quantity or action. | *Tan bueno*, *tantas preguntas*, *duermo mejor*, *mejores opciones*. |
| futur | Quel temps choisir ? | Build *ir a* + infinitive. | *Te voy a llamar* and *voy a llamarte* both work. A destination such as *voy a Cali* is a different use. |

## What the numbers mean

- 89 existing sentence prompts plus 48 additions give 137 French-led usage prompts. The nine *por/para* decisions bring the adaptive shelf to **146 across 18 lessons**.
- Every lesson has [two distinct exchanges](../js/grammar-use.js), for **36 conversations** separate from the sentence prompts. The first keeps the original `-dialogo` ID. Only `exchangeFor(lesson, 'later')` selects the `-rappel` ID. The engine decides when to offer it.
- The data contain 151 authored reply forms including the 36 canonical responses. These are local alternatives, not a general translation rule. Each exchange also has a narrow help prompt. Its missing word alone cannot stand in for the whole reply.
- Context changes a word’s meaning. In *no quiero nada* a tap on *nada* should show *rien*. In *Ana nada en el río* it remains a form of *nadar*. The same distinction applies to *como* in comparisons and *se* in the reviewed impersonal constructions.

## Verification

Run `node --test tests/grammar-practice.test.mjs tests/gloss.test.mjs`, `python3 -B tests/lexical_reuse_test.py` and `node scripts/audit-gloss.mjs`. The gloss audit includes both exchanges and accepted forms. A dictionary lookup confirms availability only. The regression checks also inspect the actual first French reading in context.

The content pass checked that each exchange differs from the lesson examples, that the help gap reconstructs its reply, that all authored replies work and that isolated choices fail in full-reply mode. Device speech recognition and retention across real days need separate learner evidence.
