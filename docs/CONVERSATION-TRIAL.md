# R231 · Asking for a detail and acting on it

Plan for the local build

1. Check topic briefs, vocabulary ranks and existing dialogue availability for La météo, Se présenter, Poser des questions and Donner son avis. Use the existing engine and exact bilingual senses. Preserve all old recipes and bookmarks.
2. Add practical roles where the learner has a reason to ask, react and make a decision. Increase the demand across medals. Check a reply and an incompatible near miss in each domain.
3. Compare the same inventory after the change. Exercise the decision paths, short answers, re-entry, category filters, grading, lookup and delayed transfer on a second example. Keep evidence of what still needs a human ear.

## Decision and evidence · 28 December 2026

Keep these four additions in the local build. All four subject books had vocabulary and no selectable dialogue in the baseline. The shared role preview proposed no compatible frame for these items. A generic invitation cannot tell a learner the time when they ask for it or distinguish their friend's personality from their own. The new [paired turns](../js/conversation-goals.js) use the existing scenario player, choice matching, preparation, speech, lookup, reward, progress, scoped categories and restore machinery. The same request for a time or place works after changing an outing, meeting someone and discussing a project. A setting supplies the facts and the learner's question selects which fact the partner reveals.

| Subject | Existing practice rows | Distinct opening targets | Bronze · two replies | Argent · three or four replies | Or · five to seven replies |
| --- | ---: | ---: | --- | --- | --- |
| La météo | 46 | 10 | Give a forecast or identify a risk | Handle a delay or move an outing | Recall an earlier outing and arrange a fallback |
| Se présenter | 58 | 4 | Introduce yourself or a friend | Find common ground or say how you met | Arrange a meeting or pass on a message |
| Poser des questions | 56 | 7 | Ask for and confirm one missing fact | Invite someone or weigh the price and duration of a trip | Correct a conflicting message and respond to sold-out tickets |
| Donner son avis | 79 | 5 | React to a show or idea | Recommend it or decide whether to join | Set a condition for returning or explain why you missed the last outing |

Each cell in the last three columns represents two named exercises. Opening targets are existing Spanish–French meanings. The two kinds of question reuse *cuándo* and *con quién*. No new study cards, medal requirements, personal profile fields, graphics or recordings were added. Character names are fictional.

### What a response shows

- Weather. French *il fait froid* maps to *hace frío*, while *le temps est couvert* needs *está nublado*. Saying *Hace frío* makes the visitor bring a jacket. *No hace frío* cannot make that decision. In another scene, worry about rain prompts a proposal to wait.
- Introductions. *Je m’appelle* and *je suis* have different jobs. A learner playing Camila must supply the right name and a trait. Asking *¿De dónde eres?* gets the speaker's origin. Asking *¿Dónde vives?* gets the current city. Describing Mateo instead uses third person.
- Questions. *À quelle heure* requires the whole phrase *a qué hora*. An early version also credited *qué*. Target evidence is now limited to the scene’s reviewed pool. *¿Qué día nos vemos?* can get the right day without claiming that the learner produced *cuándo*. In a Gold draw the first answer is six, the written announcement says eight, and repeating eight fails. Another draw starts at eight. The same saved choice must restore the original fact.
- Opinions. French *j’ai trouvé ça bizarre* invites a literal translation. The model gives *Me pareció raro* and accepts *Fue raro*. The current proposal uses *Me parece*. The partner responds to the chosen opinion before asking for a detail.

These are bounded decisions. A choice demonstrates recognition. The accepted utterances include reviewed short and full alternatives. A correct improvised sentence outside these patterns may still need comparison. No result here measures spontaneous speaking or delayed human retention.

## Reproduce the comparison

Compare the same commands on `bd14242` and the local R231 changes.

| Measure | Before | After | Command |
| --- | ---: | ---: | --- |
| Subjects with dialogue | 44/63 | 48/63 | `node scripts/audit-dialogues.mjs` |
| Narrow books with dialogue | 50/217 | 55/217 | Same inventory |
| Subject entries, Bronze / Argent / Or | 103 / 98 / 95 | 111 / 106 / 103 | Same inventory |
| Scenario recipes | 254 | 278 | `node scripts/check-pilots.mjs` |
| Binary decision paths exercised across recipes | 4,464 | 5,032 | Same pilot check |
| First-level placements leading directly to dialogue | 279/1,226 | 305/1,226 | `node scripts/audit-replay.mjs` |

Paths count combinations of decisions. Wording draws are sampled separately. The remaining 921 placements have sentence practice. The replay sample covered 28,890 turns and 1,263 distinct Spanish tokens with zero missing lookups after adding support for forms such as *presentártelo* and *repetirlo*. Availability alone cannot verify nuance. Run `node scripts/metadata.mjs --check` for the generated connections.

For each subject, use `node scripts/topic-brief.mjs "La météo" --kind subject --goal "Adapter une sortie au temps"` and `node scripts/preview-subject.mjs "La météo" --summary` with the matching title and goal. The preview reports candidates for shared roles. The production brief separately lists the generated scenarios. Existing gaps in standalone conjugation tables remain for *llover*, *nevar*, *llamarse*, *apellidarse*, *casarse*, *divorciarse* and *separarse*.

### Independent check and replay

The second review found rejected everyday phrases, gender agreement and a partner who sounded as if they shared a memory. The revised scenes accept *¿A dónde vamos?*, *Te espero afuera*, *Nos conocimos en el trabajo* and other tested alternatives. The partner now recognizes that the two friends were colleagues. A wrong friend's name still fails.

Run `node --test tests/{conversation-goals,dialogue-tasks,dialogue-availability,metadata,scenario-engine,topic-brief,verb-prep}.test.mjs`. The [focused tests](../tests/conversation-goals.test.mjs) include exact recall handoff through the existing player, a single-meaning subset, conflicting voice options, two different facts and export / restore.

On local touch Chromium at 360 × 760 with reduced motion, open each subject, then **Dialogues**. Check two choices in each medal, launch a scene, reply and read the consequence. In **Poser des questions → Or → Corriger une annonce avant la sortie**, refresh after the third reply. **Reprendre** returned to the same conflicting detail and the exercise finished. All four launches and the choice flows passed. Real microphone behavior, native-speaker review and the effect on retention remain unverified.
