# Keeping the thread · 1.87.0

The learner can use *todavía no* to make a friend wait, catch an incorrect time or keep two people’s belongings straight. This [sprint](NEXT-SPRINT.md) also checked [delayed recall](REPAIR-187.md) and [returning to the right activity](JOURNEYS-187.md). All practice data used for testing was synthetic.

## What the partner does with the answer

Open **Parler → Toutes les situations** and search for either topic. Each medal offers two choices. The original meeting in *Se présenter* sets a time or place. Here the learner must resolve a change or a misunderstanding.

| Medal | Quand et où ? | Parler des autres |
|---|---|---|
| Bronze | Decide whether to wait after a run, or find each other in a crowd. | Find a witness, or identify whose bag this is. |
| Argent | Find another entrance, or decide what to do while waiting. | Get help searching for a lost bag, or ask someone to put a parcel aside. |
| Or | Correct the time of the next outing, or guide a friend when an entrance closes. | Trace the bag’s movements, or return two objects to the right people. |

Both topics reuse the same books, dialogue preparation, choice and typed practice, lookups, feedback and saved turn engine. The [new dialogue definitions](../js/decisions.js) keep the time, object and owner together when a location or a decision changes. Each first-level topic adds four meanings that can lead from a recall directly into conversation. No vocabulary cards were added.

## What counts

- A partner guesses eight. If we agreed on six, *No, quedamos a las seis* corrects them. *No quedamos a las seis* can deny the very agreement, so the learner gets a comparison. Switch the original agreement to eight and replay. A memorised six must fail.
- *Ya casi llego* says the speaker is still on the way. It cannot earn the independent *ya* meaning “already”. *Es de Laura* identifies the right owner without claiming that the learner produced *es suyo*.
- French speakers can miss the extra negative. A note pairs *Nadie pasó* with *No pasó nadie*. For the same recipient, *la mochila* gives *se la llevo* and *el morral* gives *se lo llevo*. Recheck the recipient and the day as well as gender.
- Earlier exchanges reconstruct model lines from choices. No transcript is needed. Reviewing those lines to recover a fact counts as help. An assisted answer can advance the conversation without claiming unaided recall.

## Evidence and limits

An independent reviewer proposed 14 usable answers from the French cues. The first draft accepted 13. After revision all 14 passed directly and all seven original incompatible replies stayed out. The same reviewer confirmed eight additional phrasings and both paths for the parcel after a wording correction. The 14 are replays of the review set. A [separate fixed set](../tests/decision-replies.test.mjs) covers 12 valid replies and 12 conflicting facts, with additional checks for pronouns, punctuation, reversed times and changed landmarks. Open-ended speech still has valid phrasings outside the reviewed alternatives. The comparison route stays available.

| Count | Before | 1.87.0 |
|---|---:|---:|
| Main topics with dialogue, of 63 | 48 | 50 |
| Narrow collections with dialogue, of 217 | 55 | 58 |
| Dialogue entries at Bronze / Argent / Or | 111 / 106 / 103 | 115 / 110 / 107 |
| All entries, including fixed scenes | 320 | 332 |
| Generated recipes | 278 | 290 |
| Reviewed decision paths in the recipe check | 5,032 | 5,208 |
| First-level placements leading directly to dialogue | 305 | 313 |
| First-level placements leading to sentences | 921 | 913 |
| First-level placements lacking both routes | 0 | 0 |

The 1,226 placements represent 1,130 distinct meanings. A placement counts once for each place it appears in the curriculum. A path counts a possible sequence of choices. Neither measures how many different things a learner can say.

Run from the project root.

```sh
node --test tests/decision-replies.test.mjs
node scripts/check-pilots.mjs
node scripts/audit-replay.mjs
node scripts/audit-gloss.mjs
```

Tests check the actual follow-up planner, both role orders, wording variants, resolved facts, answer matching and explicit save and restore. The replay sample grew from 28,890 to 29,850 turns. All 1,353 tokens in the new sample resolved locally. The broader lookup audit found zero gaps in 7,620 tokens. A resolved lookup still needs a sense check in context.

## Where to stop

Keep *Décrire une personne* in reserve. *Vivre ensemble* needs a precise civic situation. The other eleven gaps lean heavily on grammar. Keep them in context until there is a real conversation to have. Existing options remain thin for *Faire connaissance à Cali* (1/1/1), *Émotions* (2/1/1) and *À la salle de sport* (1/2/1). The next expansion should test a distinct choice before adding more text.

The earlier public rollback point is `36eee88`. The isolated backup work ends at `1b00724`. The learning candidate is `a6e38e0`. Keep the original hosting origin and local profiles if rolling back. Private cloud recovery remains a [separate activation](CLOUD-BACKUP.md).
