# From recall to a conversation · 1.89.0

## Try it

Open **Parler → Toutes les situations**. Start with a fresh situation. An unfinished exchange takes priority over a new search.

| Search | First answer | What changes |
| --- | --- | --- |
| manzana | Busco una manzana. | The seller mentions a red and a green apple. Go back and search for naranja. The unfinished exchange should still be about the apple. |
| bicicleta | Prefiero ir en bicicleta. | The partner brings up a helmet. Try the car next time and listen for the keys. |
| lápiz | El lápiz, por favor. | The next line mentions sharpening the pencil. Try asking for a pen with « Un esfero ». The partner can understand it without recording a recall of « bolígrafo ». |

The French prompt gives a reason to respond. A choice changes the next Spanish line. Both replies in the follow-up have their own outcome. Some openings and follow-up questions recur. Typed alternatives use reviewed language. Unexpected or ambiguous answers can still require comparison.

## What changed

We replayed the same Bronze word in the same subject in 1.88.0 (`d282dc4`) and 1.89.0 (`e64f137`). The 63 Bronze inventories matched. One meaning may appear in several subjects.

| Route after a single recall | Before | Now |
| --- | ---: | ---: |
| Conversation | 343 | 685 |
| Sentence | 883 | 541 |
| No follow-up | 0 | 0 |
| Total placements across 1,130 meanings | 1,226 | 1,226 |
| Narrow selections with a dialogue, all medals | 77 / 217 | 85 / 217 |

The 342 new placements represent 327 distinct bilingual meanings. Some already had a conversation elsewhere. This measures available practice, not long-term learning or what a particular learner will see next. New work focused on Bronze. All 63 subjects still offer dialogue at each medal. No new vocabulary cards or online generation are required.

| Reviewed groups | New decisions | New placements |
| --- | ---: | ---: |
| Daily life | 33 | 111 |
| Outings | 32 | 116 |
| City | 30 | 115 |
| **37 subjects** | **95** | **342** |

<details>
<summary>Gains by subject</summary>

| Subject | New direct routes | Still a sentence |
| --- | ---: | ---: |
| Faire les courses | 22 | 7 |
| Chez moi | 19 | 6 |
| En classe | 19 | 4 |
| Écrans et messages | 15 | 10 |
| Arts et sorties | 12 | 8 |
| Choisir son plat | 12 | 5 |
| Les services en ville | 12 | 5 |
| Vacances et loisirs | 12 | 15 |
| Animaux de Colombie | 10 | 3 |
| Au café à Cartagena | 10 | 2 |
| Au marché | 10 | 4 |
| Au restaurant | 10 | 2 |
| Au travail | 10 | 6 |
| Mon quartier et mes proches | 10 | 21 |
| Nombres et quantités | 10 | 5 |
| Vêtements et boutiques | 10 | 9 |
| Dans les transports | 9 | 6 |
| Pays et langues | 9 | 7 |
| Sports et jeux | 9 | 6 |
| Un sentier fermé | 9 | 6 |
| Visite guidée | 9 | 3 |
| Du jardin à la mer | 8 | 5 |
| Monter un projet | 8 | 7 |
| Paysages et sentiers | 8 | 1 |
| La toilette et les soins | 7 | 8 |
| Objets perdus | 7 | 8 |
| À la carte | 7 | 6 |
| Course à pied | 6 | 6 |
| Heure et durée | 6 | 8 |
| Le corps en mouvement | 6 | 5 |
| Randonnée en groupe | 6 | 6 |
| Dépannage Internet | 5 | 7 |
| La météo | 5 | 5 |
| Au café | 4 | 2 |
| Décrire un lieu | 4 | 10 |
| Raconter une histoire | 4 | 11 |
| À la salle de sport | 3 | 8 |

</details>

## Reusing the structure

1. Run `node scripts/audit-replay.mjs --queue` in both revisions. Compare the rows by topic and bilingual meaning. Use `node scripts/topic-brief.mjs` to check the subject inventory. Start with a situation in which the partner needs to react differently to at least two answers.
2. Add a group to the relevant `js/transfer-*.js` file. Bind the exact card, French cue, realized Spanish form, accepted variants, partner reaction and follow-up. Use both languages to resolve ambiguity. Check articles, prepositions, inflections and pronouns. Keep the learner’s choice aligned with the next turn when options rotate.
3. The shared compiler in `js/transfer-dialogue.js` produces existing dialogue steps. The same engine handles search, practice, scoring, bookmarks and offline use. Preserve previous drills and authored tasks when valid. Test a narrow selection, the larger subject, an unseen paraphrase and a change of fact. Keep the sentence route when a word alone does not define a natural decision.
4. Run `node --test tests/transfer-dialogue.test.mjs`, `node scripts/check-pilots.mjs`, `node scripts/audit-dialogues.mjs` and the full acceptance run. Compare prior route identities as well as counts. An early version displaced existing pairs. After the priority fix, a separate replay retained all 2,607 prior single and adjacent routes and all 31,368 prior unordered pairs with a dialogue across medals. The latter grew to 35,344. A pair means a dialogue is reachable from that pool. It need not demand both words in one utterance.

## Evidence and limits

An independent reviewer wrote 48 replies and 24 changes of fact from the cues for 24 scenes. The first pass accepted 35 of 48 intended replies. After editing, all 48 passed and none of the 24 changed facts were accepted. These are now regression cases. Future checks should use fresh replies. Punctuation can change meaning, so « No, necesito ayuda » goes to comparison. Sampled glossary coverage reached 38,217 turns without missing lookups. A lookup alone does not establish the correct sense. The device handoff remains in [the backlog](BACKLOG.md).
