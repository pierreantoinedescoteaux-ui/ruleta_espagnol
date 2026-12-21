# Mémoire · 1.25

**Play** on the home screen starts a cross-topic Mots round. The book opens the breakdown. Tap a count to practise that group or pick Mots, De mémoire, Phrases or Conjuguer. Search for *mémoire* or *mots vus* to open the same book. The existing mode selector, voice input, Sprint, XP, ten-question checkpoints and dance milestones still apply to free practice.

**Scope.** Include words and short expressions the learner has opened, practised or marked familiar, including private entries. A graded verb makes its infinitive eligible without awarding recall of the meaning. Saving a favorite alone leaves it in Favorites and scheduled review. Whole scripted replies, venue-only form cues and sentence targets stay in their appropriate review views. A card needs a usable example to enter Phrases. Only a supported verb in the selected history can enter Conjuguer. That session respects enabled tenses, gives priority to due forms and keeps the familiar verb selection on replay.

**Discovery.** With no history, play introduces up to ten new words. Afterward the default stays within encountered meanings. The book offers another ten on request. A tiny group can borrow distractors from other themes. Only actual targets can earn progress. A new personal word can be introduced in its own category or by opening the card first.

| Band | What it means |
|---|---|
| À revoir · red | Missed or due. A due word may still qualify for Sprint. |
| Découverts · gold | Encountered or recognized. Independent recall is still pending. |
| Rappelés · turquoise | Recalled without help, awaiting more evidence across days. |
| Ancrés · green | Reached the second or higher spaced interval, with no current miss or due reminder. |

The colors describe today's review state. Repeating a multiple-choice question cannot certify long-term memory. A correct, unassisted recall when due advances the existing 1, 3, 7, 14 and 30 day schedule. An early recall may qualify for Sprint. Selecting a band takes a snapshot for practice. Reopen the book for fresh counts.

## Shared behavior audit

| Consumer | Change and check |
|---|---|
| All four books | Opening a card in the lexicon, venue, topic or free practice calls `studyEntry` for playback and evidence. Simply scrolling past a row adds nothing. Historical opens that a previous release never recorded cannot be reconstructed. |
| Due review and Mes erreurs | Both use `studyCards` to resolve the same sense IDs, including private items, venue cues and authored replies. Due review also includes scheduled successes. |
| Mémoire and topic practice | Use `practicePack`, `createFlow`, `applyTurn`, and `recordWord`. A review session has no independent course level. Priority favors mistakes, due cards, recently introduced vocabulary and words without independent recall. A short cooldown prevents recently answered words from dominating on restart. Each mode rotates without replacement apart from deliberate retries. |
| Verb tools | The open roster derives from the catalog and supported saved verbs. It powers roulette, focused drills and form review. Search indexes the same verbs and private conjugated forms. 97 of the 98 built-in verb entries have tables. *Asistir a* remains a phrase. 88 verbs have fully authored roulette examples. Other supported imports can use a form with a French cue. |
| Venue Sprint | Uses the same personal-card membership as related topics, including the composite bus set. The learner still needs four independently recalled, distinct meanings. |
| Labels | Shared target classification consults grammatical metadata. *La máquina* is a noun with an article. |

## Remaining boundaries

- Fixed introductory courses and location missions deliberately teach specific material. Topic awards remain local. Personal cards enter Libre without moving completed gates.
- The original narrative dialogues and shared role planner still have separate story logic. A role update affects compatible shared scenes. Each custom script still needs a content review.
- Short guided quizzes, timed Sprint and continuous practice use different turn sequences. They share vocabulary evidence and eligibility. Review priority currently applies to Mémoire, while Sprint retains a timed rotation.
- The venue phrase exercise can record a missed contextual cue or queue a repair. It does not consistently award the same form evidence for a correct answer as an assessed conjugation. Before unifying that scoring, separate assisted answers, pronunciation and errors unrelated to the verb.

Run `node --test tests/memory.test.mjs tests/venue-sprint.test.mjs tests/drill.test.mjs` and the Memoria case in `scripts/smoke.py`. Test an old save without last-attempt timestamps and an empty profile. The optional `wordReview.last` timestamp affects ordering only. Never turn a self-rating, an answer option or a conjugation into proof of vocabulary mastery.
