# Answer checker, Stage 1A, frozen version 1a.3

Reads a free Spanish reply to one turn and says whether the message came through and what it shows about each tested skill. Plain ES modules, offline, no storage, no learner state.

## Put it in

Copy `checker/` to the repository root, beside `js/` (it imports `../js/`). It replaces the draft folder as is. Nothing in `js/` changes.

```js
import { read, boxes, readBoxes } from './checker/read.js';
const r = read(turn, text, { help: ['object'] });   // turn = one turn of situations.json, or a variant merged over it
```

- Add `checker/read.js`, `parse.js`, `words.js`, `senses.js` to `FILES` in `sw.js`. The app files it imports are already there. `checker/test/` stays out.
- The first call builds the word tables: 0.3 s on a desktop, about 1.2 s with the processor slowed four times. Call `read(turn, turn.model)` once when the screen is idle. Later calls take about 22 ms at that slow speed, 45 at most, with up to 43 alternatives on a turn.
- Merge a variant as `{ ...turn, ...variant, alternatives: [], mistakes: [], notes: [], uncertain: [], changed: [], target: [], verbs: [], focus: '', modelAvoids: [] }` plus whichever of these the variant has. The base turn's lists do not fit it.

## What comes back

`{ status, message, skills, help, errors, facts, notes }`

- `status`: `read`, `unsure`, `empty`.
- `message`: `met`, `changed`, `unknown`.
- `skills`: every tested key as `ok`, `miss`, `other` (valid, avoids the skill), `check`. All `check` unless the message is `met`. Record only `ok` and `miss`.
- `help`: tested skills that were helped: what you pass, the turn's `supplied`, and answers already visible in the partner's line.
- `errors`: `{ skill, said, right, why, start, end }`. `skill` is null outside the tested skills. `said` is empty for a missing word. Offsets are UTF-16, end excluded, and absent when there is nothing to underline.
- `facts`: `{ said, right }`, what differs in the message. A good reply that leaves something out gives `changed` with `partial: true` and `said: ''`: ask for the missing part, never show it as a mistake.
- `notes`: `{ said, right, why }`, optional remarks such as a missing accent. Not mistakes.
- `fault`: only after an internal failure. The reply then reads as `unknown`, so nothing is recorded.

When the message is `unknown`, `boxes(turn)` returns `[{ text } | { skills, answer }]` to rebuild the sentence. `readBoxes(turn, ['…', '…'], { help })` takes one string per box and returns the same result as `read`.

## Choices to know

- Wrong person or tense with a clear intent stays `met`, with a correction. So does the wrong look-alike word a trap turn tests.
- Tú and usted are both accepted, with a note when the turn uses the other one. *Le* for one man as object is accepted with a note.
- The listed alternatives, mistakes, `changed` and `uncertain` entries are matched first. General rules read everything else. No rule names a turn.

- A correction needs proof: the reply itself is wrong Spanish, or it contradicts the French line. A valid sentence that only differs from the model is accepted or `unknown`.
- `partial` needs the same: « a part is missing » is said only when the French line names that part.
- `modelAvoids` on a variant is read as the `avoids` of its own model. `react` is ignored.

## New in 1a.3

Same files, call and result format.

- Far fewer false corrections (figures below). Seen and fixed: *lo bastante fría*, *me dejo crecer las uñas*, *hiciste el envío*, *había una fila muy larga*, *larguísima*, *usted prepara* for « tu prépares ».
- Closest listed answer first: the reply is compared in full with the nearest alternatives, so long lists stay fast, and a correction comes from the nearest one.
- Now caught: *se puso amarillas las hojas*, *busco informaciones*, *demasiado fila*, *la bueno calidad*, *por la trabajo*, *de el carrera* (now only *el > la*).
- No longer accepted: *mi tatuaje* for *tu*, *desde qué dirección* for *a qué*, *guardar la motivación*, *buscar la casa* for « la chercher » (the address), *me gustan X y Y* for *X pero no Y*.
- Several replies that were corrected or called changed are now `unknown`. That is the price of the rule above.

## Tests

`node checker/test/situations.mjs`, `node checker/test/run.mjs`, `node checker/test/fuzz.mjs`.

**False corrections.** 3,561 valid sentences written by people (Tatoeba, two Spanish translations of the same French line, one used as the model). Half guided the fixes. The other half was opened once, after freezing:

| 1,878 unseen valid replies | 1a.2 | 1a.3, first run |
|---|---|---|
| accepted | 842 | 947 |
| unsure | 664 | 825 |
| called changed or incomplete | 204 | 88 |
| **corrected** | **168** | **18** |

The causes of those 18 were then repaired: 4 remain, 2 of them a plural « you » against a French « tu ». That second figure is no longer a blind one.

**Situations version 3.** All 4,064 listed lines read as listed. With each listed answer hidden in turn: of 2,708 accepted answers 2,277 are still accepted, 413 unsure, 18 called changed or incomplete, 0 corrected. Of 121 listed mistakes, 118 caught, 3 unsure.

**One slip put into a listed answer** (wrong article, adjective ending, swapped letters): 744 unseen replies, first run: 725 got the exact correction, 14 unsure, 5 accepted, 0 got a wrong correction.

**Outside replies by ChatGPT**, already seen, so a check and not a proof. Only the French line and the model given:

| | First set, 1a.3 | Second set, 1a.2 first run | Second set, 1a.3 |
|---|---|---|---|
| 48 correct: accepted | 41 | 21 | 24 |
| unsure | 7 | 22 | 24 |
| called changed | 0 | 2 | 0 |
| wrongly corrected | 0 | 3 | 0 |
| 48 with mistakes: corrected | 45, 2 accent notes | 38, 4 notes | 41, 3 accent notes |
| unsure, changed or accepted | 1 | 6 | 4 unsure |
| 24 other meanings: recognised | 22 | 14 | 15 |
| unsure, accepted | 2, 0 | 8, 2 | 9, 0 |

**Older sets**: 1,062 of 1,127 as expected, 51 unread, 14 read differently, none with an unexpected correction. Some of those expectations predate the rule above.

No learner has used it yet.

## What it still cannot read well

- A correct reply that rebuilds the sentence (*La calidad es muy diferente* for *Hay una gran diferencia de calidad*): usually `unknown`. Listing it as an alternative fixes it.
- Another meaning carried by a different verb (*pintando* for *arreglando*): `unknown` rather than `changed`, unless the two are known opposites.
- Vocabulary outside the app's dictionary and synonyms outside `senses.js`: `unknown`.
- Several misspelt words in a row, a French ending on a Spanish verb (*comons*), or a misspelling that is another Spanish word (*cuneta* for *cuenta*): often `unknown`.
- Two replies in one, long side remarks, jokes, or answers in French.
- A missing accent alone is a note, not a mistake, as agreed. *Mí mamá* gets no note.
- *Tú prepara* can be a correct order: it is left alone unless the French line has « tu » and no listed answer allows it.
- *La descanso*, *no las viajes*: a wrong article before a word that is also a verb form can slip through.
- Subtle tense choices (*estaba* or *estuvo*) are accepted, not judged.
