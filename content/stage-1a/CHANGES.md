# Version 3 · many more accepted answers, and reactions

Every ID, question, cue, model answer, tested skill, mistake, note and version 2 answer is unchanged, in the same order. New answers come after the old ones.

| | Version 2 | Version 3 |
|---|---|---|
| Accepted answers on turns (of which partial) | 262 (42) | 1,612 (251) |
| Replies that say something else, on turns | 12 | 272 |
| Accepted answers on variants (of which partial) | 0 | 1,606 (233) |
| Replies that say something else, on variants | 0 | 340 |
| Reactions | 0 | 164 |

- Full answers, counting the model: 17 to 38 on each of the 51 turns with free replies, 9 to 21 on each of the 100 free variants. Six recognition turns have none, because the learner taps a choice.
- `avoids` is filled for each new line. It is read from the words by `shown.mjs`, with corrections by hand beside the line.
- New: `variants[].modelAvoids`. In 19 variants the model does not show a tested skill (*entrenamos* against the yo ending). Checker 1a.2 still credits it there.
- New: `react` on every turn and variant.
- Removed before delivery: 154 lines that only added *yo*, *sí*, *claro* or *por favor* to a line the checker already read.

## Checked with checker 1a.2

Each of the 3,556 new lines was read with the version 2 lists, then with these. With these, all were read as intended, which is expected since listed lines are matched first. With the old lists, 2,514 new full answers went: 1,632 accepted, 738 not sure, 82 called another message, 62 called incomplete. This measures the lines written here, not what learners type.

## Still thin

- Fewest full answers: `mkt-endings-1`, `run-subir-1`, `run-endings-2`, `run-idad-2` among turns; `run-subir-1-v2`, `mkt-endings-1-v1`, `run-object-2-v2` among variants.
- Variants have no listed mistakes of their own.
- Colombian usage is from Claude's knowledge. Check first: *¿a cómo están…?*, *me toca*, *sin dulce*, *¿te provoca…?*, *más que todo*, *de ñapa*, *¡qué juicio!*.

# Version 2 · after ChatGPT's language review

Situation, turn, variant, skill and principle IDs are unchanged, and so is every `tests` list. One new field: `changed`, for good Spanish that says something else (`message: changed`, no credit, no mistake). `partial` now covers more answers.

## No longer mistakes

- To `notes`: `run-idad-2` *la calor* · `tra-probar-1` *gustar la trucha*, *degustar de la trucha* · `tra-cion-2` *una cuestión*
- To `uncertain`: `run-placement-1` *correrlo*
- To `changed`: `mkt-entender-1` *te entiendo, pero no comprendo…* · `mkt-idad-2` *¿Qué es la especialidad…?* · also `mkt-actual-1` *en realidad vivo aquí* and `mkt-vaso-1` *falta un florero*, by the same rule

## Alternatives

- To `changed`: `run-idad-1` *entrenar menos*, *descansar más* · `run-object-2` *corre en el parque* · `tra-placement-1` *otro pasaje* · `tra-entender-1` *No sé* · `tra-endings-2` *Fui a la tienda* · `mkt-idad-2` *¿Qué nos recomienda?*, *¿Cuál es el mejor plato?*
- Now `partial`: `run-cion-2` *La motivación* · `run-agreement-2` *Quieren descansar…* · `tra-agreement-2` *prefiero los viajes cortos* · `tra-endings-2` *Una empanada y agua* · `tra-cion-3` *Sí, ya está* · `tra-probar-1` *comer trucha*, *comerme una trucha* · `mkt-object-1` *Sí, por favor* · `mkt-endings-1` *La cebolla para mí…*, *Yo me encargo…* · `mkt-object-2` *Ya están listos* · `mkt-placement-2` *No como picante* · `mkt-idad-1` *Que hay muchas frutas* · `mkt-cion-1` *Yo decoro la mesa*, *Yo pongo las flores* · `mkt-largo-1` *Había mucha gente*
- Added: `tra-idad-1` *¿Tienen cupo para mañana?* · `run-idad-1` *Voy a entrenar con menos intensidad* · `mkt-idad-1` *Que hay mucha variedad de frutas*

## French and feedback

- Content: `tra-actual-1` choice and `-v1` answer are now « Le prix réel » · `tra-placement-2-v2` « la télécharger » · `mkt-placement-2` « de l’ají »
- Corrections reworded: `run-endings-1`, `run-endings-2`, `run-endings-3`, `run-object-1`, `tra-cion-1`, `tra-idad-1`, `tra-endings-2`, `mkt-object-1`, `mkt-probar-1`, `mkt-ente-1`, `mkt-vaso-1`, `mkt-endings-2`

## Shared rules reworded

- Skills: `plural`, `agreement`, `object`, `infinitive`, `pronoun-before`, `idad`, `cion`, `trap-fr-prouver`, `en-ant-ante`, `en-ent-ente`
- Principles: `agreement`, `object`, `placement`, `idad`, `cion`, `false-friends`, `english`
- README: `ending-…` keys are recorded in `st.items` and need no registration

## Declined

Kept as full answers, because the difference is trivial in that exchange:

- `run-mente-1` *Prefiero empezar lentamente*: a normal answer to *¿Cómo quieres empezar?*
- `run-agreement-1` *Son bonitos…*, *Están bonitos…*: normal answers to *¿Qué te parecen?*
- `run-object-1` *Se me quedó en la casa*: how one says it in Colombia, and the French allows forgetting.
- `run-ante-1` *Tienes que*, *Hay que*, *Debes descansar*: all give the same advice.
- `tra-placement-2` *voy a buscar la dirección* and `tra-mente-2` *casi siempre*: same practical message.
- `mkt-endings-2` *Almuerzan juntos*: the Sunday family meal is normally *el almuerzo*.
- `mkt-actual-1` *por ahora vivo aquí*: true and to the point.

Other declines:

- `mkt-ente-1`: the listed error *suficient* already has one f, so the correction only names the ending. The spelling change is in the `english` rule.
- Already `partial` in version 1, kept that way: `run-mente-2` *Desde enero* · `run-idad-2` · `run-object-1` *Está en la casa* · `run-agreement-2` *Están bien* · `run-subir-1` · `run-vaso-1` · `tra-placement-2` *todavía no* · `tra-agreement-1` · `mkt-agreement-1` · `mkt-agreement-2` · `mkt-mente-1` · `mkt-vaso-1` · `mkt-agreement-3` *Prefiero las arepas* · `mkt-placement-2` *No, gracias* · `mkt-idad-1` *Las frutas* · `mkt-entender-1` *la receta es difícil*

A wrong person, tense, gender or number stays a mistake even when the form exists (*entrenas* for « je m’entraîne »), because the French prompt fixes it.
