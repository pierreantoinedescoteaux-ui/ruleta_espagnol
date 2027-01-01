# Stage 1A · bilingual situations

57 turns in 31 situations, across Course à pied, Dans les transports and Au marché. Written by Claude, checked by script against Ruleta's conjugator and dictionary, reread by Claude, and version 2 was reviewed by ChatGPT. The answers and reactions added in version 3 were reread by Claude only. **No native speaker and no learner has checked any of it.** Not in the app. Version 3: see `CHANGES.md`. Version 2 is kept in `v2/`.

- `situations.json` is the content in exchange format v1. Start here.
- `answers-*.mjs` hold the extra answers, one per line (syntax in `answers.mjs`), `reactions.mjs` the partner's replies.
- `*.mjs` are the authored sources. They import Ruleta's own modules, so to regenerate put this folder at `content/stage-1a/` in the repo, then run `node content/stage-1a/index.mjs > situations.json` and `node content/stage-1a/check.mjs`.

## How it is organised

Six connected scenes (32 turns) teach and apply. 25 single turns have `held: true`: show them days later, never during teaching. Each one returns to a principle first met in a different topic. For -mente, -dad, -ción and verb endings, the target form itself has not appeared in the explanations or earlier turns. One deliberate exception is `mkt-idad-3` (santé → salud).

`principles` holds, for each of the nine principles: a one-question `probe` that lets a learner skip ahead, the short explanation, its limit, and a `repair` contrast with new words to try before returning to the scene.

## Fields beyond format v1

| Field | Meaning |
|---|---|
| `task` | reply, ask, complete, choose or understand. The last three offer `choices`. |
| `verbs` | A list, because one reply can test two verbs (*corto… preparas*). Format v1 has a single `verb`. `skill: null` marks an irregular form, which gives no ending credit. |
| `alternatives[].partial` | Fine Spanish that leaves out a `required` fact. Ask for the rest, correct nothing. |
| `alternatives[].also`, `also` | Other registered skills visible in the reply. Optional extra evidence. |
| `mistakes` | Likely error, skill, short French correction. `skill: null` means show the correction, change no progress. A mistake may name a skill outside `tests` (for example `article`). |
| `changed` | Good Spanish that says something else. Report `message: changed`, give no credit, record no mistake. `why` is an optional short explanation. |
| `notes` | Valid, regional or understood, with a usage tip. Never a miss, and no credit for a tested skill. |
| `uncertain` | Could be right under another reading. Ask, do not mark. |
| `variants` | Changed versions with their own IDs, model answer, `alternatives` and `changed`. No listed mistakes. Recognition variants have no lists. |
| `variants[].modelAvoids` | Tested skills that the variant's own model does not show, because it uses another ending or an irregular word. Give no credit for them. Present on every free variant, usually empty. |
| `react` | `{ es, fr }`, on turns and variants. What the partner says after an understood reply, before the next question. Use it only when the reply is understood in full, and show the variant's own line with a variant. |
| `held`, `stage`, `principle`, `limit`, `known`, `fresh`, `target`, `goal`, `focus` | Selection and authoring help. `limit` marks a word where the shortcut stops: a miss there says nothing about the rule. |

## For the integrator

- `noteUse` in `js/grammar-memory.js` ignores any key missing from `grammar-context.js` labels. `mente`, `idad`, `cion`, `pronoun-before`, `trap-…` and `en-…` need registering or their evidence is silently lost. `ending-…` keys do not: endings are recorded per form in `st.items` (`inf|tense|person`), using the `verbs` list.
- `understand`, `choose` and `complete` turns list their tests in `supplied`, so a right answer is guided evidence only. Hide `askFr` on `understand` turns until after the answer.
- Most `transfer` targets have no card with that exact [es, fr] pair. The check prints the list. They need cards or an explicit mapping.
- `cue` is the sentence to express in French. `goal` is the intention, if you prefer a cue such as « Dis que… ».

## Worth a native speaker's look

- *Corro seguido* for « souvent », *la música está muy dura* for « forte », *un río café*, *tienen cupo*: intended as Colombian usage. The ChatGPT review supports all four.
- *Como solamente pescado*: correct, but *solo* is far more common. Many learners will rightly avoid -mente there. The same holds for *directo* against *directamente*.
- *Voy a correrla* depends on *la media maratón*. Some speakers say *el maratón*, so *correrlo* is listed as uncertain.
- *Yo corto la cebolla y tú prepara la ensalada* can be a correct command, so it is listed as uncertain.
