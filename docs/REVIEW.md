# Ruleta review log

**R257–260 · Review follow-up, 2027-01-01.** [Audit, interactions and remaining gaps](UI-BOARD.md#non-home-walkthrough--1951-local--2027-01-01). A prior review conflated fixing individual symptoms with delivering the original ten proposals. Review both the actual destination and the state on return. A passing screenshot check cannot close a proposal.

**[Open Ruleta](https://pierreantoinedescoteaux-ui.github.io/ruleta_espagnol/)** · [Product checks](FEATURES.md) · [Latest results](TEST-STATUS.md) · [Replay examples and data](CONNECTIONS.md) · [Roadmap](ROADMAP.md) · [Areas A–G](areas/README.md)

Sections below retain their original trial names. R134–148 are included in the 1.57.0 release. Check the version in **Réglages**. Reply with an ID and a verdict, for example **“R07 works”** or **“R07 repeats the same words.”** Only learner sign-off moves an item to Approved. A regression reopens its ID.

## UI iteration · 1.95.1

Follow-up to R257, R258, R260 and R261. [UI board](UI-BOARD.md#local-ux-pass--1951) tracks the café reload, distinct grammar and unit actions, device checks, and returning from temporary tools. The synthetic walkthrough is evidence of a path failure. It cannot establish how a learner will feel about the revised interface.

## First phone review · 21 requests

| Area | Live | Preview | Partial | Phone check |
|---|---:|---:|---:|---:|
| Bugs and interface | 6 | 0 | 2 | 2 |
| Verb progression | 5 | 0 | 0 | 0 |
| Practice and dialogue | 3 | 0 | 3 | 0 |
| **Total** | **14** | **0** | **5** | **2** |

Each request counts once. Live means available in the installed release. Preview means available in the separate trial. Partial means a known gap remains. Phone checks need real device behavior. New requests below have their own count.

### Bugs and interface

- **R05 · Live · First encounter** — Start **Course à pied → Apprendre**. Check that the Spanish model disappears before you answer from French.
- **R07 · Live · Sprint variety** — Set **Réglages → Questions par série → 15**. With 30 eligible words, play two standard Sprints and compare length and overlap.
- **R08 · Live · Rules** — Try **Autres activités → Règles → Astuces** and **Choisir en contexte**, then revisit one rule in the book.
- **R09 · Live · Skip ahead** — Open **Carte** and start a later round. In the Atlas preview the original rounds are under **24 rondes de grammaire**. Skipped lessons stay unearned.
- **R10 · Live · Review across topics** — Filter **Mes mots** by progress, then try **Mémoire**. A choice alone cannot earn mastery.
- **R15 · Partial · Fair grading** — In **De mémoire**, add the correct article or omit an accent. Try *el castillo*, *al castillo* and *en la castillo* for the noun. The last should show *en el castillo* as a correction. Some older exercises still handle supporting errors differently.
- **R16 · Partial · Tap to translate** — Tap *disfruta*, *llegó* or *esperando*. Compare *paso* in *a paso suave*, *llevo* with a duration and *camino* after an article. Taps and sentence evidence share reviewed readings. Some older displays and ambiguous words still need review.
- **R17 · Live · Shared topic screen** — Compare **Émotions**, **Course à pied** and **À la salle de sport**. All open on progress and one primary practice action. Advanced tools keep their own controls.
- **R19 · Phone check · Sprint music** — Music and characters confirmed in the phone trial. The mic seems better. Check dictation, narration and continuing without a restart before closing this item.
- **R21 · Phone check · Dialogue playback** — In **Ritmo → Dialogues**, check that the partner speaks, the mic waits and the dialogue advances. Browser simulation cannot verify Android audio focus.

### Verb progression

- **R01 · Live · Verb wall** — In **Verbes**, check the three recommendations. Open a family → tense and compare the pronoun scores. Progress rings stand in for optional illustrated trophies.
- **R02 · Live · Exceptions** — Try **Verbes → -ER → Exceptions → conocer**, then find *tener* on its own card. Miss one person and check the next practice suggestions.
- **R03 · Live · Roulette** — Start a weak tense. Check the table, then practise a new infinitive. Spanish cues count as exposure. Later independent answers from French count toward recall.
- **R04 · Live · Preparation** — Use **Préparer mes réponses** to see highlighted forms in possible answers. Practise them together or skip ahead. The topic book retains full conjugation lessons.
- **R18 · Live · Return from a lesson** — In **Prévoir une sortie de course**, complete the optional verb preparation and continue into the same encounter. Leave after a reply and reopen the scenario. Repeat via guided learning.

### Practice and dialogue

- **R06 · Live · Pace** — In **Mots → Parcours guidé**, get five right and watch for faster introductions when words remain. Below 60%, try a retry and undo the slowdown after a second miss.
- **R11 · Partial · Keep the same words** — Try **Course à pied → Mots → De mémoire**. At level one, 82 of 383 individual entries lead directly to dialogue and 301 to a sentence. Choose **Suite** after a different branch. Unused meanings can reappear in another exchange or a final sentence.
- **R12 · Live · Related vocabulary** — Open the book in running or the gym, then **Parties du corps → Pratiquer · 4 mots**. Check the different subsets and close practice to return.
- **R13 · Partial · Replayable conversations** — Try **Prévoir une sortie de course → Rejouer**, then **Négocier le rendez-vous**. Named templates vary facts and wording. Open replies and older conversations still have limits.
- **R14 · Partial · Word credit** — Say two sentences using *cerca de* with different landmarks, then check **Mes mots**. Only identified meanings receive credit. Check for missed words or inflated scores.
- **R20 · Live · Coverage by level** — Finish a topic dialogue and expand **En dialogue**. Compare terms used alone, with help and still unused across new attempts. Older sessions have no reliable per-turn record.

## Follow-up requests · separate from the original 21

- **R22 · Requested · Personal stories** — Save private outlines and practise explaining the same idea in different words.
- **R23 · Requested · Libre after mastery** — Prioritize a weaker scenario, then weaker vocabulary within it. Deferred until the guided levels work well.
- **R24 · Requested · Placement** — Eventually unlock harder dialogue through a test. Manual level switching is available during the trial.
- **R25 · Live · Progress overview** — In any topic, compare **Vus** with **Maîtrisés** and try resuming in one tap.
- **R26 · Live · Level book** — Tap the book and filter by level, verbs, other words or dialogues. Look for Bronze, Argent and Or.
- **R27 · Live · Scenario progress** — Look for **Conseillé**. Independently complete a named scenario on three days or twice perfectly with different facts. Showing answers blocks independent credit.
- **R28 · Live · Reuse** — Compare the three [running levels](CONNECTIONS.md) and repeat an outing in **Au café**. The goal and valid branches still need authorship.
- **R29 · Partial · Dictionary classification** — Look up *loro* and compare meanings. 6,842 of 29,887 meanings have category paths. A repeatable audit separates missing and conflicting matches.
- **R30 · Live · Form lookup** — Look up *jirafas* and *repetíamos*. The index uses attested forms and preserves the source entry.
- **R31 · Live · Related topics** — Follow **Course à pied → À la salle de sport → Parties du corps**, open a subgroup and go back. Links do not add unrelated level requirements.
- **R32 · Live · Filtered slots** — Compare **Argent → Signaler une douleur** in running and the gym. The same template filters by word class, category, context and singular form.
- **R33 · Partial · Adaptive progression** — Set **Réglages → Rythme adaptatif**. Practice adjusts the new-word budget after recall, sentences and short dialogues. A mastered Bronze set and an earned word level bring **Mots · Niveau 2** to the top. After two misses on a harder scenario, try the easier suggestion or replay. Music tempo stays unchanged.
- **R34 · Live · Data checks** — Compare [the slot example](CONNECTIONS.md) and the three Bronze pilots. Each batch checks the Spanish and French surfaces, associated meanings and supported forms. The inspection export separates template links from general category membership.
- **R35 · Live · Small rounds** — In a narrow vocabulary list, practise the words and move to the same set in **De mémoire**. A list with two eligible cards can end after two questions even when the normal size is 15.

## Second phone review · Ritmo 1.42.0

**17 live · 3 partial · 20 tracked**. [How selection and scoring work](MECHANISMS.md) · [Product checks](FEATURES.md)

### Sound and navigation

- **R36 · Partial · Sprint volume** — The backing track is a little louder. On Android compare narration, the in-app mic, keyboard dictation and **Continuer**. Device interruptions still need checking.
- **R37 · Live · One route** — Search for *running*, start **Course à pied**, then use **Reprendre** on Home. Tap the title instead for the overview. The older mini-course remains separate.
- **R38 · Live · Book** — Open **Parties du corps**. Tap **Mots** or **Verbes** for the filtered list. The unit-wide verb list stays out of the question.
- **R39 · Live · Levels** — In **Course à pied**, compare **Tous** with each medal. Check the counts and scroll to related topics.
- **R40 · Live · Navigation** — In a round, try back, dictionary, menu and the bottom-right **?**. Open help midway through typing and return to your draft.
- **R41 · Live · Controls** — Open **Réglages → Pratique** for the shared length. During a topic round, open **☰ → Exercices**, combine choices and recall, then resume. Sprint stays separate.

### Verb progression

- **R42 · Live · All regulars** — Open **Verbes**, keep or change the tense and tap **Voir le tableau**. Compare the three endings. Try the same shortcut inside a family.
- **R43 · Live · Skip ahead** — **Tester mes acquis** covers 15 forms. Get 14 independently and check the next recommendation. Long-term mastery still takes later recall.
- **R44 · Live · Exceptions** — Try *hacer* in the present. Contrast *hago* and *haces*. A regular answer cannot earn the exception. Adjust the default one-in-three contrast under **Pratique**.
- **R45 · Live · Round length** — Set 15 and try an ordinary drill. Check coverage across persons, followed by French cues when eligible. A short lesson, a test or a completed set can end differently.
- **R46 · Live · Review and next** — After starting several verbs, tap **Réviser mes verbes**. Check the mixture of weak and retained forms. A strong practice result suggests another tense or verb.

### Learning and correction

- **R47 · Live · Distractors** — Compare choices for a new and a familiar word in ordinary practice and Sprint. Look for plausible peers. Some questions have fewer safe options.
- **R48 · Live · Introductions** — Start **Apprendre**. Read up to four bilingual cards at a time. The Spanish models disappear for the quiz. The same meaning in another topic shares the history.
- **R49 · Live · One pass** — At 15, try up to eight meanings twice, first as choices and then from memory. Reopen partway through. Familiarity and recent misses adjust the next mix. Where no exchange fits, a sentence can follow.
- **R50 · Partial · Unfamiliar replies** — In a dialogue, try an underlined French cue, listen and finish the same turn. Supported terms and verb lessons are available. Unmapped expressions can still lack help.
- **R51 · Live · Measures** — Compare *dos kilómetros* and *cinco kilómetros*. Practised number and unit combinations are reused without a new introduction. Variation is limited to reviewed distances and durations.
- **R52 · Live · Sunday** — Translate *tous les dimanches* as *los domingos*. A single *el domingo* has a different prompt. Earlier progress is preserved.
- **R53 · Partial · Sentence credit** — Try *yo siempre correr los domingos y tú*. Check the verb correction and keep credit for *los domingos*. Edit identified parts when needed. Open wording can remain ambiguous.
- **R54 · Live · Slips** — Compare one slip on a retained item with repeated misses. Check that the first schedules another look and the later ones have more impact.
- **R55 · Live · Low score** — At 5/14, look for review first. A guided pass offers one focused retry below target. A second weak result waits for a choice.

## Practice follow-up · Ritmo 1.43.0

- **R56 · Live · Mix targets** — In Verbes, tick Présent and Passé terminé and tap **Pratiquer les 3 familles**. Try two filters in Mes mots or several verbs in a subject. Items can match either choice within each filter.
- **R57 · Live · Shared endings** — Compare the grouped -ER / -IR column in Passé terminé with *comemos* and *vivimos* in Présent. Each family keeps its own evidence.
- **R58 · Live · Quick settings** — Open the menu mid-question. Pratique comes first and all sections start closed. Return to the same draft.
- **R59 · Live · Save and assistance** — In a verb drill, open Tableau, leave and resume from Home. A correct assisted answer gives a little practice credit. Leave before Continuer and check the next count. Manual Roulette waits for a rating.
- **R60 · Live · Short first lesson** — At a usual length of 15, try an unseen tense, then a familiar one. Expect caps of 10 and 15. Toggle Nouveau temps in Pratique to use your full limit from the start.

## Third phone review · Ritmo 1.44.0

### Corrections and verb practice

- **R61 · Live · Accents** — Say or type *hablo* for *habló* in ordinary practice. Look for the corrected spelling in yellow and automatic continuation when enabled. Test a real letter change separately.
- **R62 · Live · Endings** — In **Tous les réguliers → Passé terminé**, open **Tableau** and expand the family comparison. Compare *-amos* with *-imos*, then switch to Présent.
- **R63 · Live · Recurring errors** — Miss the same person in the same pattern twice in a drill. Check the rule and reopened table, then try a stem-changing verb.
- **R64 · Live · Finish a skill** — Return to a partly known tense. Check for missing, weak or due forms and a contrast. A familiar skill can take fewer than the usual number of questions.

### Conversations and navigation

- **R65 · Live · Preparation** — Open a new running dialogue. **Préparer mes réponses → Pratiquer les verbes** collects the selected forms across tenses. **Passer** goes straight to the exchange.
- **R66 · Live · Dialogue help** — Tap a choice, then try opening choices and speaking one. Neither should give independent recall. Try again after reloading.
- **R67 · Live · Running title** — Find **Prévoir une sortie de course** under **Course à pied → Dialogues**.
- **R68 · Live · Resume** — Answer in **Apprendre**, explore a higher dialogue, leave and reload. **Reprendre** should return to the guided batch. Selecting **Apprendre** deliberately starts a new one.
- **R69 · Live · Subject actions** — Use the main action, **Réviser** and the level-grouped dialogue list. Unprepared scenarios remain selectable. Open **Séance sur mesure** for exercise choices and **Recommencer la leçon**.
- **R70 · Live · Navigation** — From search, start a unit. Back should reach the unit before search. In its book, swipe across levels or right from Bronze to the subject. Try on Android near the edge and away from controls.

### Adaptive review

- **R71 · Live · Review difficulty** — In **Mémoire** or a unit’s **Réviser**, try a fragile and a familiar word. Compare the next exercise after one and two genuine errors. Adjust **Pratique → Révision adaptative**.
- **R72 · Live · New words** — In unfiltered **Mémoire**, check that a new word gets a bilingual introduction while older words are still improving. A filtered list stays within its selection.
- **R73 · Live · One missing word** — In *en el grupo de corredores*, substitute only the last word twice. Listen to and practise *corredores* alone. Multiple changes, unclear meanings and verb errors use their own feedback instead.
- **R74 · Live · Pace** — Tap the multiplier when new words remain. Watch for a change after five independent successes. Try **Annuler**. The multiplier describes the target rate of new words.

### Verb catch-up · 1.68.0

- **R75 · Live · Verb catch-up** — In Verbes → Mes acquis et options → Indiquer mes acquis, select the three present families and tener in one tense. Preview, save and undo, then save again and reload. Continue should bypass familiar lessons, preserve unfinished rounds and keep missed forms available without granting points.

### Later

- **R76 · Requested · Sprint** — Explore timed production while retaining the option to play with choices.

## Ritmo 1.45.0

- **R78 · Live · Quick feedback** — Tap **? → 👎** or **☰ → 👍**. Add a note or tap **Terminé** immediately. Check that the exercise stays in place and a partially typed note survives closing the app offline.
- **R79 · Live · Mes retours** — Open **Réglages → Mes retours** at the bottom. Tap a row to edit or remove it. **Télécharger** exports the log as text for sharing in chat. Nothing sends automatically.
- **R80 · Live · Recurring content bugs** — See [recurring checks](CONTENT-CHECKS.md). A topic brief, pending catalog review and metadata patch now point the next author to the relevant cases.
- **R81 · Live · Installed app** — Open the existing installed app online. Check the published version in **Réglages**, then reopen offline with your previous progress. Private previews have separate storage.
- **R82 · Live · Searchable references** — Each report has a unique ID and a separate page reference. In **Mes retours**, search for a word, the report ID or a reference such as `run-plan turn=1`. Expand **Repères** for details. Download exports only matching reports while a filter is active.

## Future dialogue

- **R83 · Requested · Audio-only dialogue** — [Later, above Level 3 within a unit](ROADMAP.md#advanced-dialogue-beyond-level-3). Check that replay repeats the same Spanish line without advancing the turn or showing text. The learner answers before the conversation moves on.

## Project workflow

- **R84 · Documented · Living requirements** — Track what the learner wants across the app and associate it with observable checks. Use the [A–G area guides](areas/README.md) to find principles, owners, earlier failures and dependencies from an ID or Goal. Check a shared journey across areas and keep one status per outcome.
- **R85 · Documented · Test history** — Show the last test date, result and evidence for each outcome. Keep full and targeted runs separate.
- **R86 · Documented · Regression checks** — Flag missing or stale evidence and preserve the reason when a later decision supersedes a rule.
- **R87 · Documented · Planning habit** — Plan complex projects by default. Ask what the next experiment would change before repeating it. Stop when the evidence is enough to ship a useful lesson.
- **R88 · Documented · Older features** — Use [the decision list](OLDER-FEATURES.md) to find earlier entry points, see which still have a distinct purpose and make a choice by O number. Preserve earned progress before moving anything.
- **R89 · Documented · Selective audit** — Check destinations every run. Reuse only recent passing evidence for unchanged requirements and code. Keep the full run available. Trace multiple flags to the underlying checks and separate interrupted runs from failures.
- **R90 · Documented · Phone checklist** — [Test status](TEST-STATUS.md) lists the checks to do on a real phone. A reported pass moves the item into the archive. Reopen it after a relevant change or failure.

## Atlas and notebook · 1.46.0 under review

- **R91 · Live · Unit map** — Open **Carte**. Select any city, then a topic or verb skill. Check that the usual screen opens and that earned medals survive filtering and changes in order. The old **24 rondes de grammaire** remain accessible below the path.
- **R92 · Live · Personal sheets** — In **Lexique → +**, try *loro*, select the right meaning and inspect the suggested fields. Save an unfamiliar word with no translation and check the draft list. Leave uncertain fields empty.
- **R93 · Live · Practise my words** — Practise a translated entry from **Carte → Mes ajouts** or filter personal additions in **Mes mots**. A matching course card shares progress. Untranslated drafts stay out of exercises.
- **R94 · Live · Complete missing fields** — Open **Réglages → Mes retours → Retours + mes ajouts**. Export incomplete entries or all additions with the reports. Preview suggestions before applying them. Reject stale edits.

## Atlas music · 1.46.1 under review

- **R95 · Live · Background music** — Enable **Musique de fond**. Listen for uninterrupted calm guitar through the map, Lexique, theme picker and practice. Switch off and check silence. Dedicated Sprint and Roulette tracks take priority.

## Camino de montaña · 1.47.0 under review

- **R96 · Live · Guitar theme** — Test **Ambiance** in Audio. Calme is the default. Rythmée keeps a quicker arrangement. Selon la page switches between the selected [Camino de montaña](SOUND.md#camino-de-montaña) arrangements on Home and Carte without restarting.
- **R97 · Live · Sprint guitar** — Enable **Réglages → Audio → Guitare · Sprint** and start a timed round for the quicker Carrera arrangement. Pause and resume mid-phrase, then earn musicians as usual. With the option off, Sprint keeps its original band.

## Content expansion · 1.48.0 local trial

- **R98 · Live · Import safeguards** — Reproduce the dictionary pass, keep ambiguous suggestions separate and test repeatable vocabulary additions against an existing unit.
- **R99 · Live · Units and map** — Add a small new context, connect a subcategory and inspect the map with a returning learner. Keep saved progress and ordering separate.
- **R100 · Live · Conversation templates** — Generate three levels for two different topics from the same pattern and check every decision path before wider use.
- **R101 · Live · Visual workflow** — Include a suitable visual and reward check for a new context. Reuse art for categories and keep separate buildings optional.

## Toward intermediate Spanish · 1.49.0 preview

- **R102 · Documented · Intermediate curriculum** — [Plan](INTERMEDIATE.md) a small number of broad units with speaking goals from A1 through B1, then B2. Show checks for real communication and keep map size manageable.
- **R103 · Live · Category foundations** — Check [the 13 priority categories](A1-A2.md). Each should lead to at least 20 distinct playable meanings. A smaller specialist filter can keep its natural size.
- **R104 · Live · Word difficulty evidence** — Run the [reading evidence scan](DATA-ENRICHMENT.md) over the dictionary without assigning mastery, inserting cards or confusing homonyms.
- **R105 · Partial · Stable meaning IDs** — [1.97.0 candidate](WORD-SENSES.md) groups meanings under one word in Lexique and Mes mots. Open banco and practise the bench, then check the bank remains unchanged. Stable references coexist with the original progress keys, so a future rewrite of a keyed gloss still needs an explicit legacy key.
- **R106 · Requested · Growing foundations** — Distinguish the original medal and current coverage as vocabulary changes. Decide how to treat new core requirements before changing earned results.
- **R107 · Requested · Load on demand** — Measure startup and offline use before splitting content. Search must keep finding unopened units.
- **R108 · Live · Bilingual verb explanations** — In Verbes → Verbes en contexte, read the French purpose, Spanish name and a translation. Compare *estoy estudiando*, *llevo dos horas estudiando* and *entiendo*.
- **R109 · Partial · Verb coverage** — Practise the [imperfect](INDEPENDENT.md) in the shared engine. Three usefulness groups include sentence practice for 12 constructions. Six have full tables. Other constructions still need broader examples, delayed transfer tests and appropriate grading.
- **R110 · Live · Expansion sequence** — Test [two new contexts](BRONZE-GOALS.md), agreement, branches and ordinary word practice outside a dialogue. Check each [reviewed batch](A1-A2.md) for repeated IDs and missing translations before activating it.
- **R111 · Live · Meaning counts** — Reproduce the [count sheet](MEANING-COUNTS.md). Check category paths, dictionary senses, level clues, candidate senses and active cards separately. Compare six and ten source branches.
- **R112 · Partial · A1 and A2, then B1** — Open Objectifs. Try listening offline, respond without seeing a model, compare and check saved results. [Coverage](COMPETENCIES.md) includes five skills and eight themes per band, with gaps in sustained interaction, authentic listening and transfer to unfamiliar situations.

## Edge cases · 1.49.1 preview

- **R113 · Live · Multiple meanings** — In Lexique add *el mango* as fruit, handle and tree. Save only the handle, reload and check its star and review history. *La muñeca* must offer both doll and wrist. [Reviewed sentences](EDGE-CASES.md) must credit only a matching sense. R105 stays open for identity across dictionary revisions.
- **R114 · Live · Review and assistance** — Keep missing the same few words in Mémoire. Later cards must still appear. In Objectifs, reveal a model and retry immediately. Copying it must stay assisted. Check valid variants and accent near misses.
- **R115 · Live · Failed restore** — With existing progress, try an invalid backup and a storage failure. The screen, export and stored profile must keep the previous progress. Restore capacity and retry the same valid file.
- **R116 · Live · Default edge checks** — Use the [risk matrix](EDGE-CASES.md) for every change. Test counterexamples and recovery across shared features, fix reproducible failures and rerun. Keep phone observations separate.

## Everyday Spanish · 1.50.4 preview

- **R117 · Live · Practical vocabulary** — Search *Chez moi*, *La météo* or *Pays et langues*. Open the book, try a sentence and revisit a familiar word in a second subject. Check a saved first level after updating. [Scope and gaps](A1-A2.md).
- **R118 · Live · Two Bronze exchanges** — From search or the map, try *À la pharmacie* and *Un sentier fermé* offline. Change an answer on replay. The destination should follow the request. [Examples](BRONZE-GOALS.md).
- **R119 · Live · A second situation** — In *Objectifs*, do Situation 1 independently. Return another day for Situation 2. Repetition, help and simply looking at a model must not pass the second check. [Objectives](COMPETENCIES.md).
- **R120 · Live · Putting words together** — Try sentence practice in *Vacances et loisirs* or *Chez moi*. Inspect [the examples](../data/practical-uses.json) for complete French cues, a Spanish target that can be practised and a match to the local meaning. One example covers one use. Synonyms and further combinations need separate judgement.

## Spanish in context · 1.51.0 preview

- **R121 · Live · Everyday words and meanings** — Search *Monter un projet* or *Se faire comprendre*. Check that a new word has a translation, a playable example and a place in the book. Compare [the two vocabulary checks](FOUNDATION-COVERAGE.md) before expanding.
- **R122 · Live · Reusable import checks** — Run `node scripts/foundations.mjs --check --review`. Inspect repeated French prompts and check that malformed rows, duplicated cards and broken references are rejected before publication. The [visual import report](WORD-PIPELINE.md) compares word practice without sentences, example retries, meaning checks and save restoration offline. Verify that the diagram counts balance. No proposals entered the release.
- **R123 · Live · Which meaning did I use?** — Try *a paso suave* for *a un ritmo suave* while running. Change the speed or try *el ritmo básico* for a dance step. Check the results and the separate word histories. Tap *receta* in a soup recipe.
- **R124 · Live · Share a project** — Search *Monter un projet*. Choose a document, agree on a time of day and offer delivery by email or at the meeting. Repeat with different choices offline and check the replies.

## Lost property · 1.52.0 preview

- **R125 · Live · Objets perdus** — Search *Objets perdus*. Try reporting a loss, then a theft. Change the item, place and follow-up. Check what the other person remembers. Use *presentar una denuncia* for *poner una denuncia*. Compare *voler (dérober)* with *voler (dans les airs)* and check what the app credited.

## Linked meanings and two practical lessons · 1.53.0 preview

- **R126 · Live · Using another word** — For *le billet d’entrée*, answer *el boleto*. Check that *le billet de bus* stays untouched in **Mes mots**. For *le mot de passe*, try *la clave*, then *la llave*.
- **R127 · Live · Two new situations** — Search *Visite guidée*. Ask for a museum ticket, choose a time, then bring a friend. In *Dépannage Internet*, choose a device and say whether the connection works. Check that changing your reply changes the plan.

## Offline content research

- **R128 · Documented · Multilingual meaning test** — [Compare lookup, intended meaning and answer grading](CONCEPT-PILOT.md) on the same course snapshot. Try the Pablo and Sara example. Use suggestions for lesson preparation and keep automatic marking separate.

## Using the meaning map · 1.54.0

- **R129 · Live · Spanish synonyms** — Open **Objets perdus → book → el morral**. Compare *la mochila* and the usage note. R159 replaces the original inline quiz.
- **R130 · Live · Dialogue variety** — Replay the lost property report. When a backpack comes up, check *el morral negro* or *la mochila negra* against the follow-up and preparation. In **Dépannage Internet**, check *clave* and *contraseña* for Wi-Fi.
- **R131 · Partial · Automatic categories** — Follow **À la salle de sport → Parties du corps** and compare the link in **Course à pied**. A meaning can have several discovery links with one progress record. [Automatic suggestions](MEANING-MAP.md) still need review, especially when a spelling like *archivo* has several meanings.

## Later · rewards

- **R132 · Live · XP and gamification** — In 1.63.0, a yellow butterfly arrives at 5 XP and Cartagena opens at 200. XP is never spent. Verify previous rank, story access and lesson mastery survive.

## Offline enrichment · 1.54.0 data

- **R133 · Documented · Full discovery index** — [Rebuild or query the private companion database](DISCOVERY.md) for the entire course and dictionary. It stores suggestions separately from accepted metadata, without spawning new cards. Check *archivo*, *la rodilla* and a five-vote disagreement. No switch to automatic grading or public deployment.

## Category practice · 1.55.0

- **R134 · Live · More words in familiar categories** — Search for *Animaux de Colombie*, *Sports et jeux* or *Émotions*, open the book and choose **Pratiquer les ajouts**. Check the subset, then try **Parler de ses émotions**. [Selection and checks](CATEGORY-WAVE.md).

## Faster vocabulary · 1.56.0

- **R135 · Live · Je connais** — Tick a word in the book or on À découvrir. Check that it drops out of the guided list, keeps the same meaning in Mes mots and returns for recall. The default two real misses bring back choices.

- **R136 · Live · Nouveaux mots** — In Mes mots or a unit book open **⚡ Nouveaux mots** and choose **Quiz** or **De mémoire**. Check the introduction, speed, skipped words and the next fresh batch. Standard study stays available.

## Targeted practice · 1.57.0

- **R137 · Live · More ways to ask** — Open *Poser des questions* (33 cards) or *Les pronoms compléments* (24). Try **Pratiquer les ajouts**. A new Bronze has 20 targets and existing goals keep their size.
- **R138 · Live · Help inside a sentence** — Touch *reviens* in the Cali question, listen to *vuelves* and continue typing. A direct hint marks that meaning assisted. Other searchable French words open the dictionary without a guessed translation.
- **R139 · Live · Separate the target from the mistake** — Answer *¿Cuándo vienes a Cali?* for *¿Cuándo vuelves a Cali?*. The question word counts and the correction concerns the meaning of *volver*. With an unrecognized reply, choose **Je ne savais pas**. Check multiword edits, the dialogue comparison and the choice to accept a paraphrase.
- **R140 · Live · Two levels of familiarity** — Use ✓ for **Assez bien** or ✓✓ for **Maîtrisé** in a book or introduction. Check the placement on a second screen, undo it, and try finishing Bronze with the remaining words.
- **R141 · Live · Stop repeating successful words** — Verify the seven-day break after three independent word successes and three sentence successes for the same sense. A lapse brings the word back.
- **R142 · Live · Review before new words** — Finish a weak round. The first action should address the missed material. Check both **⚡ Nouveaux mots** and regular practice.
- **R143 · Live · A chance to retry** — Miss *corredores* twice inside the running expression and answer the single-word retry. Its preview and practice stay outside the round denominator.
- **R144 · Live · Progress on the map** — Try part of a topic and return to **Carte** before earning Bronze. Look for **En cours**, the number seen and the progress bar.
- **R145 · Live · Shoes and tennis** — In the colour exercise try *Llevo los zapatos amarillos*. Read the alternative, then compare a tap on *tenis* in that model and in *Juego al tenis*.
- **R146 · Live · Similar verbs** — Compare *llegar* and *llevar* in a correction. This first contrast covers the infinitives and selected matching verb forms.
- **R147 · Live · A–Z second tap** — Tap the same verb twice to unfold and close its entry. Use the separate conjugation button for a table.
- **R148 · Live · Frequency of use** — Choose **Plus fréquents d’abord** in the verb list, **Mes mots** or **Dico**. Check the retained filters and the **Sans rang** group. [Source and limits](FREQUENCY.md)

## High-confidence answers · 1.58.0

- **R149 · Live · Accept the intended meaning** — Try *el coche* for *la voiture* in recall. Check that the app offers *el carro*, the next button works and credit follows the word you used. A request for the Spain-specific form still expects *el coche*. Try *zapatos* for generic shoes and *zapatos para correr* for running shoes. Keep the sport separate. Verify dialogue alternatives, correct agreement, timing and competing choices.

## Shared proficiency · 1.59.0

- **R150 · Live · One lexicon** — Go to **Mots → Autres options → Voir le lexique**. Compare **Vus**, **Non vus** and **Tous**. Filter verbs by unit and score, then sort. Select multiple results, apply ✓ or ✓✓ and undo. Check that removing a mark keeps earlier attempts.
- **R151 · Live · Faster shared scores** — Produce the same word unaided in three answers. Its percentage should rise, then the word should leave immediate practice. After a reload check it in another unit. A due review can show red while retaining a high score.
- **R152 · Live · Reusable word parts** — Mark *dos* and *el kilómetro* known. Check that *dos kilómetros* leaves new practice. Correct *desde mayo* against *desde enero*. Only the month should be due for repair. Try *¿y tú?* after learning both parts.
- **R153 · Live · Learn by theme** — Open **Mots**, pick **Les couleurs** and open **Autres options** for Quiz seul or De mémoire. Check that each discovery stays on theme. **Parcours guidé** follows the unit. **Réviser mes mots** draws from seen words. Try the 0% and 10% review settings.
- **R154 · Live · Unit and map progress** — In a unit book switch between **À travailler** and **Maîtrisées**. Check the score after a bulk edit. Return to **Carte** and compare the circles, titles and numerals of completed units.
- **R155 · Live · Verb actions** — In **Verbes**, check the next lesson is visible on Continuer. Open alternatives and placement on demand. Practise one or all three regular families beside the endings, then open an irregular verb.
- **R156 · Live · Verb or ending** — On a French cue for *llegar*, compare *llevo*, *llegas* and **J’ai oublié l’infinitif** for *yo*. The first and last need vocabulary review. The wrong ending affects the conjugation. Try leaving and resuming an ambiguous correction.

## Everyday vocabulary · 1.60.0

- **R157 · Live · Reusable times** — Open **Carte**. Find questions and numbers before time. Compare *a la una* and *a las ocho*. After learning the pattern and number, the combination should disappear from new words.
- **R158 · Live · List filters** — In **Mes mots → Tous**, scroll, open filters and tap *Verbe* three times. Expect ✓, a red × and a blank. Try excluding your marked words, then review the selection. Marking a verb known leaves its tense medals alone.
- **R159 · Live · Synonyms and contrasts** — Expand *comprender*. Read *entender* directly. Check that *llegar* and *ir* are listed as comparisons. An accepted alternative must fit the cue.
- **R160 · Live · Lesson pace** — Set automatic advance to three seconds. Compare feedback with a new word, then a four-word page. Open a definition, pause, and try manual mode. An unanswered question must stay put.

## Practice routes · 1.60.0

- **R161 · Live · Home and map** — Start or resume from **Accueil**. Open **Parler** and find a topic outside the four original places. See the [journey review](JOURNEYS.md).
- **R162 · Live · Learning words** — In **Mots**, check the next theme and chapter bars. Search, include Les couleurs and exclude a second theme. Cancel a change. Back from Parcours guidé returns to Mots. Try Sens des verbes separately.
- **R163 · Live · Rules** — Open **Règles** and read the example. Start a round directly or open the explanation first. Reading should leave your score alone.
- **R164 · Live · Next steps** — Try giving the wrong infinitive with the correct ending. Look for an invitation to review meanings. After successful conjugations with examples, try the same forms in sentences.

## Daily goals · 1.61.0

- **R165 · Live · Choose a daily goal** — Tap the bar on **Accueil** or open **Réglages → Pratique → Mon objectif**. Set 20 new words or a custom number of answers. The flame counts consecutive goal days.
- **R166 · Live · Select themes** — In **Mots → Tous les thèmes**, pick Les couleurs and Émotions. Answer a new word correctly, repeat it and check it counted only once. The quota shrinks when a selection has fewer words left.
- **R167 · Live · Choose a level and date** — Select **Niveau → A2** and a date. Compare the proposed daily pace to the remaining challenges. Reopen the bar and choose **Faire un défi**.
- **R168 · Partial · Phone widget** — The in-app widget shows live progress. Try a long press on the installed Android app for **Mon objectif** where supported. A live Android launcher widget would require a native component.

## Mots proches · 1.62.0

- **R169 · Live · Similar words** — Open **Mots → Autres options → Mots proches**. A new profile can try *llegar / llevar*. With vocabulary history, compare a group around a seen word. Learn unfamiliar matches first and try recall after the quiz.
- **R170 · Live · Explain a mix-up** — Pick *llevar* for *arriver*. Compare both meanings. Verify a free spelling slip or an ambiguous word does not get an invented translation.
- **R171 · Live · Fewer repeats** — Produce *rojo* twice by recall and once in a conversation. Review should favour missed *verde*. A real lapse reopens the word. Choices alone cannot earn that break.
- **R172 · Live · Lexique routes** — Try **Apprendre** beside reviews. Find a personal addition in ordinary results and filter Mes mots by theme. Include Gym and exclude Émotions in a single search sheet. Try the optional export in R94.

## Mon voyage · 1.63.0

- **R173 · Live · Places earned through practice** — Open the sign on the village. Get three distinct café words right to visit Salento or five running and gym words to visit Medellín. Check that a hint, a duplicate and a known check alone never win a destination.
- **R174 · Live · Postcard hunts** — Listen to a Spanish clue, try a wrong spot, ask for help and tap the detail. One stamp per scene opens Noche de las Velitas after the first four. Fifteen details bring fireflies to the home screen without changing Spanish scores.
- **R175 · Live · Persistent, replaceable scenery** — Choose a heart, unlock another place, reload and unpin. Restore an old profile, then a new backup. Changing an unlock threshold or a picture must preserve existing awards and learning progress.

## Practice audit · 1.64.0

- **R176 · Live · One answer per meaning** — Complete a Cali phrase and check the target advances once. Mark both parts of a previously missed distance known, reload and check Révision and Mes erreurs. Two direct productions plus one independent dialogue use should pause a meaning until due, unless you miss it again.
- **R177 · Live · Separate a verb from its conjugation** — Compare *llevo* and *llegas* for *llego* in Roulette and a sentence. The first leaves the conjugation score alone. The second tests the ending. Look up the answer and confirm it earns no independent success.
- **R178 · Live · Practise an actual mix-up** — Confuse two close words, reload and open **Mots → Autres options → Mots proches · À revoir**. Check the two translations together. Compare the suggestion after a choice and after three independent productions.

## Word lessons · 1.65.0

- **R179 · Live · Compact Mots** — Open **Mots**. Read the theme once. Expand **Autres options** and find **Quiz seul**, **De mémoire**, **Parcours guidé**, **Mots proches**, **Sens des verbes**, chapter progress and the lexicon. Check the theme picker and Back on a small screen.
- **R180 · Live · Recall after a quiz** — With default settings, choose colours, tap **Apprendre** or **Continuer**. Mark one incoming word ✓ and another ✓✓. Leave two unmarked. Finish the choices and reload. Check the single-mark word once and produce the unmarked ones twice without help. Miss one or skip a word. Verify that only actual answers count.
- **R181 · Live · Verb meanings in context** — Try **Sens des verbes** from Mots and Verbes. Study up to four at a time, then switch from choices to memory. Answer with the infinitive when requested. Check that no conjugation score changes. Try a guided topic and look for a second retrieval before the conversation.

## Simpler routes · 1.66.0

- **R182 · Live · Home and practice menus** — Start the recommended activity without configuring it. Find Mots, Verbes and Parler beside it, then open Autres activités for Règles, Mes mots, Roulette and Sprint. In Verbes check that custom selection, the table and the assessment remain accessible.
- **R183 · Live · Custom practice by unit** — In Course à pied open Séance sur mesure. Pick Quiz and De mémoire, deselect another format and launch. Check the two selected formats, the level and progress menu, and the return to the unit with the guided lesson intact.
- **R184 · Live · Find and refine** — Search for *emotions* in Thèmes and Situations. Check an empty query result, then clear the search. Open Lexique → Mes mots → Filtres and verify advanced filters, sound practice and the same pace settings in and outside a lesson.

## Recall settings · 1.67.0

- **R185 · Live · Rappels par mot** — In Réglages → Apprentissage et rappels → Rappels à la découverte, set Sans coche to 3 and ✓ to 0. Open Mots and mark one new word ✓ and another ✓✓. In the lesson menu change ✓✓ to 2. Confirm the counts on the same preview. After correct answers the unmarked words need three recalls after choices, ✓ skips and ✓✓ needs two. Reopen to verify the settings. Try a guided unit and Sens des verbes, then restore 2 / 1 / 0.

## Verb suggestions · 1.68.0

- **R186 · Live · Exact form after catch-up** — Miss *hablas* and get *cantas* right, then mark the regular present familiar. Confirm that the preview keeps -AR for review and that practice can still start with *hablas*. Repeat with *tenemos* and *comemos* to check the regular person of an irregular verb.

## Vocabulary placement · 1.69.0

- **R187 · Live · Mes acquis by group** — Open Lexique → Indiquer mes acquis. Mark Les couleurs ✓✓, leave morado blank and add Adjectif ✓ under Par type. Check the exception, preview, save and undo. Try the same tool from a unit book. Check that Home can move beyond a completely marked unit.
- **R188 · Live · Optional pause for ✓✓** — Enable the pause in Réglages → Apprentissage et rappels → Espacer les révisions. Mark numbers ✓✓ and a less certain colour ✓. Check only the second returns on schedule. An actual miss should reopen practice even for a paused number.
- **R189 · Live · Keep my place** — In Mes mots filter seen words to scores below 50%, use Voir plus, then check several words. More rows should move into reach at the same height, with earlier pages still loaded.
- **R190 · Live · Lexique tiles** — Scroll to the last four categories in dark mode. Check their labels, tap each, return and try each of the four Thèmes croisés below them.

## Practice and feedback · 1.70.0

- **R191 · Live · Everyday Spanish** — In Lexique search for acabo de, quiero decir or me parece que. Open the unit, listen and try recalling it. Check that the French cue and Spanish example teach the same use.
- **R192 · Live · Make room to move on** — In Mots miss the same remaining word twice with other work available. Try Suite or reopen Mots. Check that new work is available and the missed word can still be reviewed. Check a filtered lesson without leaving your chosen themes.
- **R193 · Live · Meaning or ending** — For ¿Cuándo vuelves a Cali? try Cuando llegas a Cali. Look for the contrast in Mots proches and check that cuándo and the conjugation stay protected. On a missed verb, try choosing Sens du verbe instead of Conjugaison.

## Learning controls · 1.71.0

- **R194 · Live · Choose your pace** — Under Réglages → Apprentissage et rappels choose Découvrir. Change the pause after errors, close and reopen from a lesson. Check Sur mesure and try reset followed by Annuler.
- **R195 · Live · Spacing and credit** — Under Espacer les révisions choose Doubler and 5 scheduled successes. Try ¿Cuándo llegas a Cali? for Quand reviens-tu à Cali ? without help. Check the credit on cuándo and the miss on volver, then check the next due date in Mes mots.
- **R196 · Live · Pause selected words** — In Mes acquis select Les pronoms sujets → Tout ∞, set one to ✓, preview and save. Reopen Mes mots and filter Mes coches. Only the other pronouns should show ∞ and a later real error can reopen one.

## Grammar and supporting words · 1.72.0

- **R197 · Live · Grammar in context** — In Règles → Grammaire en phrase, try A, en ou de ? and Le, la, lui… dans quel ordre ? Compare the worked choice with a second sentence from memory. Check the position of the pronoun, the French explanation and a wider blank after three independent successes in a fresh round.
- **R198 · Live · A1–A2 lexical expansion** — Open Raconter une histoire and look for contar. Check the example, a word quiz, French-to-Spanish recall and a sentence. The separate frequent-word check now has 673 of 708 spellings as standalone targets.
- **R199 · Live · Supporting words** — Try a sentence with a known question word and an uncertain verb or colour. Confirm only the identifiable mistake is marked for review and the other words you actually supplied gain credit. A compatible fresh dialogue can favour weak words without changing a saved conversation.

## One control and grammar transfer · 1.73.0

- **R200 · Live · One control** — Under Lexique → Mes acquis choose Les couleurs and tap Tout three times. Change one exception, preview, save and check it in Mes mots. Cycle the same row through ○, ✓, ✓✓, ∞ and back.
- **R201 · Live · Meaning check** — Contrast *contar* and *contar hasta diez* through search. Mark one meaning, confirm the other is unchanged and try both independently. The [inventory](LEXICAL-REUSE.md) keeps seven early entries on hold and B1 in review.
- **R202 · Live · Prepositions in use** — Open Règles → Grammaire en phrase → A, en ou de ? Get three responses right without hints. In the bonus try *Vengo a Cali* for « Je viens de Cali », compare the two meanings and retry with *Vengo de Cali*. Also try *Penser à, rêver de…* and check that a missed verb does not penalize a correct preposition.

## Grammar on the path · 1.74.0

- **R203 · Live · A second conversation** — Search for *me gusta*. Answer the first full reply independently. On another day, try a good series again and respond to the different question. Check the person and plural with *Me gustan las empanadas*.
- **R204 · Live · Map and resume** — Filter Carte to Grammaire. Choose a question lesson, miss the first item, leave during the second and reopen from Accueil. Finish and check that the first error comes back in the retry.
- **R205 · Live · Personal pace** — In Réglages → Apprentissage et rappels → Rythme et grammaire choose 65–85 and guided practice. Try two turns, switch to memory, then restore your previous preferences.
- **R206 · Live · Find a rule** — Open Parler → Poser une question. Search *por vs para*, *quiz por para*, *de mémoire me gusta* and *dialogue se lo*. Check that the lesson or requested exercise opens directly.

## La chiva · 1.75.0

- **R207 · Live · The first stop** — Enable the chiva in Réglages → Pratique. From Accueil try Mots or a grammar lesson. Earn 15 new XP. Watch the bus on a correct answer, finish at your pace and tap the Cartagena ticket. Verify that nothing interrupts the lesson. Check the same destination on Carte.
- **R208 · Live · Your bus** — Enable the chiva in Réglages → Pratique. Tap the bus at Accueil. Try a colour, open a souvenir, pin it and reload. After six stops check the night sky and revisit Cartagena for a phrase. Hide the bus from Réglages → Pratique and reach it from Mon voyage.

## Curriculum placement · 1.76.0

- **R209 · Live · Word tiers** — Open the book for a topic you have started. Compare Bronze, Argent and Or with your earlier progress. Check that the list and earned medals are intact. Use the [import check](CURRICULUM-PLACEMENT.md) to rehearse a new batch and inspect each tier.
- **R210 · Live · Curriculum order** — In Carte check Se présenter under Premiers pas and Raconter une histoire under Récits. In En ville find object pronouns before the combined pronoun rule and À la carte → Choisir son plat → Au restaurant. Compare the topic sequence in Mots.

## Practice flow · 1.77.0

- **R211 · Live · One result** — Leave the bus off. Miss a colour, recover, then tap the score twice. Hold a flag in the results to read its meaning. Tap to flag a colour. Check the interval and removal after three spaced recalls in Réglages. Remove the flag in Mes mots.
- **R212 · Live · Credit by meaning** — Translate a sentence with a watch. Compare the word after a successful recall with and without a lookup. Try zapatos for clothing and contrast tennis the sport. Change a small slip to À revoir. Wait for comparison in a dialogue.
- **R213 · Live · A real rotation** — Start a guided 15-question unit. Mark familiar words. Mix choices and recall, leave midway, then resume. Verify a second independent retrieval can lead to context. Change the length for the next lesson.
- **R214 · Live · Leave Bronze** — In Carte mark the Bronze numbers familiar. Check the rim, choose Heure et durée, and go back. Return to numbers directly for Argent. Compare the acquired count with the book.
- **R215 · Live · Dialogue preparation** — Open Heure et durée in Carte, then Dialogues. Look up a word and mark a verb form. Start, improvise, compare and finish. Try another conversation or leave for the path. Check that Back avoids the custom builder.

## Conversation choices and related vocabulary · 1.78.0

- **R216 · Live · Other answers** — In Dans les transports, try « Quiero tomar el autobús » when the choice includes el bus. Contrast el tren when it is absent. Check the word in the book after using a hint.
- **R217 · Live · Related words** — In Lexique look up el tren, then el paso. Open Autres mots liés, go to the next page and save one word. Check that neither word becomes an accepted answer for the other.
- **R218 · Live · Conversation choices** — In Heure et durée open Dialogues. Try the compromise under Argent, change plans, leave and return. Check the reply remembers your change. Compare a meal and a purchase in Bronze, then try a backup plan in Or.

## Offline installation · 1.79.0

- **R219 · Live · Ready before a flight** — Install from the browser menu. Open the icon with Internet. In Réglages wait for « Prêt hors ligne ». Enable airplane mode, close the app, reopen, try a new lesson, look up a word and check your answer is still saved after reopening. Test a downloaded Spanish voice separately from dictation.

## Offline recovery · 1.79.1

- **R220 · Live · Verify a download** — Check Hors ligne → Vérifier before a trip. Reject missing, mixed or damaged files, repair them online and confirm a failed upgrade leaves the previous course playable. Let a successful update apply at home after an exercise. Test the separate update link from 1.88.
- **R221 · Live · Protect progress** — If saving fails, export the open session before closing. Retry after freeing space. An older tab must leave a newer save intact, including a backup imported offline.

## Voice readiness · 1.80.0

- **R222 · Live · Listen offline** — In Réglages → Hors ligne, check for an installed Spanish voice. If needed follow the device guidance, return and play the example. Confirm you hear it in airplane mode.
- **R223 · Live · Dictate offline** — Check the language under Dicter mes réponses. Where supported activate the pack and try the microphone. Otherwise try the phone keyboard in airplane mode, then test a dialogue. Voice tests should leave practice scores unchanged.

## One download · 1.81.0

- **R224 · Live · Prepare for a trip** — In Réglages → Hors ligne tap Télécharger pour le mode hors ligne once. Check the course and request a missing dictation pack for the selected language where supported. If permission is denied or the device controls speech, keep the course available and show the next step.

## Trip planning · Tested in 1.82.1 · Released with 1.85.0

- **R225 · Preview · Plan toward a deadline** — [Choose a scope and a date](GOALS.md#trip-planner--r225--discovery). Show the date, remaining study days, daily sessions and minutes, then optional conversation time. Reprendre opens the scheduled activity while work is due and preserves the prior path. Open Plan in the local draft, adjust the date and try a delayed mini-bilan. Keep Speak separate and confirm criteria before release.

## Discover Ruleta · Tested in 1.83.0 · Released with 1.85.0

- **R77 · Preview · New learner onboarding** — Try Découvrir Ruleta on a new profile, choose the bill then the coffee and practise with blocks. In Mon départ change just one suggested answer and check the suggested speaking exercise changes without awarding progress. Reopen via Réglages or ? and check Mots and Verbes lead to independent placement tools. [Design and boundaries](ONBOARDING.md).
- **R226 · Preview · Find tools and resume a phrase** — Search for aide, acquis or objectif, open a result and close it to recover the query. Leave Cali after one answer and check Parler offers phrase two first. On a new guided word lesson look for the instruction above the circles and check recall counts after changing a setting.

## Daily calendar · Tested in 1.84.0 · Released with 1.85.0

- **R227 · Preview · Daily lessons and catch-up** — Tap the Home goal bar with Plan active. Check today’s titles and expand À rattraper to practise an overdue lesson. A delayed check stays protected until eligible.
- **R228 · Preview · Assigned versus practised** — Open Calendrier, tap a date and compare its assignment with actual practice. Check partial fractions, a star for completion and a teal ring for practice. Work ahead, miss a day, catch up, change the deadline after earning a badge and restore a backup.
- **R229 · Preview · Finish the day** — Finish today’s Plan and open Résultats. Check the animated star, Home badge and choices to continue, practise freely or stop. Reopen after finishing early and check the badge without an artificial streak.

## Recovery and practice · R231–233 released with 1.85.0 · R230 pending

- **R230 · Partial · Private backup** — Invite-only Google backup on Cloudflare. Verify the first temporary recovery check, then a dated copy. Disconnect, practise, reconnect and check the update. Restore on a separate installation. Check that an older device cannot overwrite newer progress. Real account and iPhone evidence still needed.
- **R231 · Preview · Four more topics** — Try a new conversation at each medal. Check a different valid phrasing and resume mid-dialogue. See [trial](CONVERSATION-TRIAL.md).
- **R232 · Preview · Verb meanings** — Read a line with a new verb, reopen and find it in Sens des verbes. Compare [six simulated learners](LEARNING-TRIAL.md).
- **R233 · Preview · Back and help** — Return to the words menu and wait five seconds. Verify help stays clear of pause and answer controls after a wrong verb on a 320 px phone.

## Keeping the thread · R234–238 released with 1.87.0 · phone review pending

- **R234 · Preview · Two new conversation topics** — From Parler choose Quand et où ? and contradict a suggested time in Or. In Parler des autres, try returning a mochila and then a morral. Check the pronouns, partner reaction and [first-try alternatives](DECISIONS-187.md).
- **R235 · Preview · Third recall** — Select three under Rappels à la découverte → Sans coche. After a quiz and two recalls on different days, check that the [next unaided production](REPAIR-187.md) completes discovery.
- **R236 · Preview · Difficult words** — Mark violet and orange, select Les couleurs in Mots, open Autres options and recall those two. Open the lexicon and check the selection after a detour.
- **R237 · Preview · Leave and return** — Pause after the first reply. Open Parler, resume, check Échanges précédents and finish. Reopen before viewing the result and check that the last answer has been saved once.
- **R238 · Preview · Small-screen speaking** — At 320 px open the keyboard, type a correction and open the recap. Verify the submit control, topic score, choices and current task remain reachable.

## Conversations for the full path · R239–241 released with 1.88.0 · phone review pending

- **R239 · Preview · Every topic** — Choose Parler → Toutes les situations. Try an arrival mix-up, identifying a friend or a neighbourhood decision. Check all three medals in every topic and the [recall routes](CONVERSATIONS-188.md).
- **R240 · Preview · Find an exchange** — Search for « estacionamiento », « hébergement » or « garder une place ». Start a scene directly, leave after answering and return via the same search. Check the filter, prompt and earlier decision.
- **R241 · Preview · Meaning and uncertainty** — Correct an appointment with « No, estará lista a las dos ». Omitting the comma from this correction should open comparison. Check that an alternate answer can advance without granting a missing target.

## Applying recalled vocabulary · R242–243 released with 1.89.0 · phone review pending

- **R242 · Preview · Word to decision** — After recalling a transport, shopping or school term, try a [two-turn conversation](TRANSFER-189.md). Change the answer on a later visit and compare the partner’s reply. Try a narrow selection with just one eligible term.
- **R243 · Preview · Specific search and flexible replies** — Search for « manzana » in Parler, ask for an apple and back out. Search again for « naranja » in the same scene and check that the merchant remembers the apple. Try « Un esfero » for a pen. Check the outcome and the specific word credited separately.

## Precise practice and speech · R244–246 · 1.90.0 · phone review pending

- **R244 · Preview · One missed article** — Type « Son los tres y cuarto » for 3:15. Check the two highlighted articles. Inspect the saved error and the time components. Try a missing article and a mistaken quarter hour separately.
- **R245 · Preview · Change the example** — Open Erreurs → Phrases à compléter. Try an answer with a hint and return to the same error. Check the French cue and the hour have changed. Answer unaided and compare singular and plural. Try a preposition outside the time unit too.
- **R246 · Preview · Dictate without a connection** — In Réglages → Hors ligne check what the browser supports. Prepare while online. Try the Spanish test in airplane mode, then compare with the Spanish keyboard microphone in Notes. Report the phone, browser, and which test succeeded.

## Google account pilot · R247 · 1.91.0 · phone review pending

- **R247 · Preview · Join or wait** — On a clean device, open [Compte et sauvegarde](https://pierreantoinedescoteaux-ui.github.io/ruleta_espagnol/#compte). Try Google sign-in. Identify the account before choosing whether to back up. With a full cohort use a test server to verify the waiting position and the link to continue locally. No real test registration is needed to open this screen.

## Grammar in context · 1.92.0

- **R248 · Preview · Practise confusable forms** — Règles → Grammaire en phrase offers determiners, prepositions, both or the full mix. Open Mes acquis par usage and pick Al to practise both destinations and contrasting decisions, then resume the interrupted round.
- **R249 · Preview · One score per use** — Check the difference between going to a place, being there and seeing a person. An independent reply anywhere can count for a recognized use. A revealed answer or its immediate copy cannot.
- **R250 · Preview · Grammar inside ordinary practice** — A weak article or preposition can return inside a relevant guided word lesson. Check that dismissing the challenge and answering it each return to the same word count. Settings can change or disable these prompts.
- **R251 · Preview · Adaptive grammar transfer** — Recall an easy form correctly, then supply the larger phrase or a sentence in a new example. Strong rounds can offer a short conversation. Try the override in Réglages → Apprentissage et rappels.

## Visual acceptance

- **R252 · Live · Mobile journey gallery** — Run the [gallery](VISUAL-QA.md) with synthetic learners from first visit through an error, progress and offline recovery. Check the contact sheet, surrounding screens, action count, Back and status clarity. Keep automatic route results separate from independent visual review. Record scope, findings and retests. A passing run cannot approve the design.

## Learner decisions

- **R253 · Live · Explain and retry the changed word** — In an unaided time answer, enter los for las. Explain the article and retry it in another time after a reload. Contrast nosotros and nosotras or ellos and ellas in both directions with a true typo. Check the proposed rating, an override and the saved queue.
- **R254 · Live · Pick the next useful word** — Return to a partially studied theme. Start a fresh batch or resume mixed work. Explain any extra recall after a one-item quiz. With all colours mastered, try the next eligible theme and return with the original filters intact. Honour exclusions.
- **R255 · Live · Read today's plan and optional work** — Open a saved plan from home, see the assigned task and calendar, change the deadline through the editor, and return. Check a late task by name, distinguish bonus work after the badge and ensure an early finish earns no future practice streak.

- **R256 · Live · Focused mobile reviews and persistent UI board** — Preview affected journeys before running them. Separate changed pictures from extra taps and new warnings. Record exercised, untried and disabled controls. Keep unresolved items by page and shared system through partial runs. Check duplicate detections, returned issues and an unchanged rerun. See the [UI board](UI-BOARD.md).

## Connected mobile journeys · 1.94.0

- **R257 · Live · First use and recovery** — Try the café, choose a starting level or skip. Reopen the guide without creating credit. Follow a shared account link offline, use the device and reconnect. Keep Google optional, file recovery available and voice diagnostics separate. Test sign-in and installation on a real phone separately.
- **R258 · Live · Find practice and come back** — Try grammar from activities and through rules. Choose a verb tense and a custom session. From Parler and filtered Situations, close the chooser in one step and preserve the source. Confirm the two exercises for a shared mistake and undo a pace change with an open question.
- **R259 · Live · Consistent word and unit progress** — Check partial, earned and manually selected medals. Practice another level without replacing the guided bookmark. Keep the word, sense, proficiency, scroll position and selected filters consistent across the library and unit.
- **R260 · Live · From the day to the unit** — Reopened after 1.94.3. Only the small companion button opened the unit. In 1.94.4 the unit art, title and situation open the actual unit from the agenda or a selected date. Home separates the unit and Défi. Return to the same date without credit for visiting. See R265 for the replacement in 1.95.1.


## Overnight plans and mobile answers · 1.94.1

- **R261 · Live · Keyboard space** — Keep the Spanish input and submit button visible together when the on-screen keyboard reduces the available height. Verify a corrected article by tapping and a pronoun by pressing Enter. Include the introductory café lesson with its default submit button. Confirm the actual Pixel keyboard separately.
- **R262 · Live · Keep the current day in sync** — Leave the agenda and calendar open across a local date change. Follow today across a month boundary, preserve a deliberately selected other day and keep an unfinished edit. A lesson done early can earn a badge without a second practice day.

## From Home to the right lesson · 1.94.3

- **R263 · Live · Catch up from Home** — Open a named late task in one tap. Back returns to Home without credit. Try it again through the agenda and check the assigned date, the actual practice date and the remaining lesson after a reload. After today's work, compare tomorrow's assignment with the calendar.
- **R264 · Live · Scheduled answers** — Type in the Spanish answer and the French reading task. Keep Vérifier above the keyboard, reach the last optional action by scrolling, and submit by tap or Enter. Also check the café cue above the field. Confirm keyboard behavior on the installed phone.

## Unit destinations and the daily plan · 1.94.4

- **R265 · 1.95.1 · Learn through the units** — Check partial, early and overdue work. A finished series or guided stage counts once for an eligible unit in the calendar. Opening it, skipping or answering one question earns no slot. Compare the date and separate Bilan par niveau after reload.
- **R266 · Live · Test the destination of the obvious tap** — Exercise each visible way to open a scheduled unit. Compare its actual title with an independently specified target, check the selected date on Back, and compare saved assignments, attempts and activity. Test the Défi action separately against its exact task.

## Project workflow

- **R267 · Documented · Learning design for future builds** — Read [the guide](LEARNING-DESIGN.md) from the agent instructions. Verify that a new contributor can trace the research, French explanation, task choice, scoring limit and transfer check without a chat transcript.

## Learning design and practice

- **R268 · Requested · Test the promised distinction** — The named gustar lesson can spend most turns on pronouns. Check that both time choices and meaningful number contrasts are required when promised, including a fresh prompt without the solution visible.
- **R269 · Requested · Continue into varied sentences** — A single qualifying past form can alternate two prompts across two ten-turn rounds. Verify useful variation with eligible forms and a graceful end when exhausted. Keep the invitation to use complete sentences.
- **R270 · Requested · Carry knowledge across exercise types** — Use the same decision in a lesson, correction and later conversation. Keep prompted and independent answers distinct, accept valid alternatives and verify that older profiles gain no invented mastery.
- **R271 · Requested · Preserve focused practice during simplification** — Start a specific verb and tense from Verbes or search, inspect a rule and return. Keep the original scope through Continue and Back, offer a mixed path separately and check the guided bookmark.

- **R272 · Documented · Engine before dependent redesign** — Follow the resume and design links to the [research brief](ENGINE-RESEARCH.md). Preserve the curriculum, focused practice, UI board and separate reliability work. Distinguish a prepared Goal from its execution.
- **R273 · Requested · Measure scalable reuse** — Compare authoring and review effort at equal quality on unseen topics and patterns. Count usable different decisions and expose unsupported cases, including missing word-family forms. [First working trials](ENGINE-RESEARCH.md#small-reuse-trials) cover subject omission and morphology in restricted examples. Review cost and new constructions remain open.
- **R274 · Requested · Test conditional transfer** — Compare direct evidence alone with bounded suggestions from related knowledge. Distinguish an omitted pronoun from a conjugation error and shared agreement from word meaning. Test ambiguity, undo and repeat attempts without writing to real profiles.
- **R275 · Requested · Combine knowledge in replies** — Verify full French to Spanish production with and without a Spanish opening, natural register, alternatives, targeted correction and later independent reuse. Show what Continue, direct practice and the path do next.
- **R276 · Documented · Keep the learning north star across chats** — Start without chat history. Trace the [decision](LEARNING-DESIGN.md#north-star) from the agent instructions and resume to the [evidence](ENGINE-RESEARCH.md#evidence-for-the-north-star). Verify that an unusual valid sentence survives the proposed policy and a permutation count alone cannot establish transfer. R273–275 remain separate.
- **R277 · Requested · Teach new Spanish alongside transfer** — Compare guided acquisition, independent success and explicit review on the same topic. Check the [next teaching decision](LEARNING-DESIGN.md#learning-something-new), varied support, an unseen situation and delayed recall. Compare [course order](CURRICULUM-PLACEMENT.md#comparing-curricula), [pace and task difficulty](ARCHITECTURE.md#what-changes-independently) separately. An endless stream of familiar combinations cannot pass.

## Shared practice preferences

- **R278 · Requested · Practise without speaking** — Let a tired learner choose one speech-free preference across compatible practice, including verbs, grammar, dialogue and scheduled tasks. Check that the microphone never starts automatically, an equivalent typed or silent route remains available and resuming respects the choice. Preserve separate listening preferences and never mark skipped oral work as demonstrated.
- **R279 · Requested · Optional help after difficult recall** — Offer temporary choices or progressive hints when recall repeatedly fails or help is repeatedly used. Preserve voluntary unaided practice. Share the decision across exercises and return to a fresh unaided probe later. Help and recognition must not earn independent recall credit. Compare options before choosing triggers.

## City routes and awards

- **R280 · In progress · Home controls** — Verify the actual music states and search artwork against the cream controls in both themes.
- **R281 · In progress · Explore cities** — Replace the text list with winding, locally themed paths, concise names and a circular progress indicator. Keep exact counts accessible. Collapse each city independently. Six distinct Blender scenes frame the route. Keep the centre quiet and reserve badges for stops.
- **R282 · In progress · Reopen a map unit** — Always show the chosen lesson sheet, even mid-session. Back from the verb sheet must return to the same map stop. Resume only by choice. Outside taps dismiss map sheets and preserve active exercises. Put practice, review and available dialogues first. Use a split practice control for custom options. Show medal rules in help, let counters open the book and choose the next destination on the map.
- **R283 · In progress · Celebrate a promotion** — Grow the unit artwork’s bronze, silver and gold settings. Award it on completion and reveal the promotion once on the map. Respect reduced motion. Use original Colombian motifs. Keep the earned medal visible after the celebration. Match the title, progress and rim to earned rank even when another tier is selected.

**Delivery · 1.96.0.** The four city-route changes above ship together. In progress here includes physical phone confirmation and learner review. See the [screenshots and automated results](UI-BOARD.md#city-routes--1960).

## Vocabulary and lesson navigation

- **R284 · In progress · Silent search** — Typing, editing and clearing never speak or mark suggestions seen. Keep deliberate playback.
- **R285 · In progress · Browse or practise** — Compact bilingual rows, a clear lesson route and grouped options for the displayed words. Keep the full unit separate from a filtered drill.
- **R286 · In progress · Word selection and Back** — Give the word list and lesson room to fill the phone. Cancel selection before leaving. Preserve filters and existing scores.
- **R287 · Partial · Find words and understand combinations** — Find nadar by its Spanish, French and English cues. Open comprar un piso and verify the apartment meaning. The 1.97.0 candidate covers every course expression, labels estimates and keeps set phrases independent. Private additions may leave uncertain meanings open.
- **R288 · Partial · Consolidate equivalent actions** — [Audit destinations and return paths](ACTION-AUDIT.md), including the difference between viewing a card and recording an answer. Preserve the remaining routes for follow-up.
