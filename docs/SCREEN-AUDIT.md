# A shorter route through Ruleta · 1.66

> Dated review of 1.66. [Village 7](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/tree/0051ccf13e2df36732e8cc99d30d056103d656f0/design-plan/) now guides appearance. [Audit](village-audit/REPORT.md)

| Accueil | Course à pied | Séance sur mesure |
|---|---|---|
| <img src="images/ui-166-main.png" alt="Accueil" width="220"> | <img src="images/ui-166-lobby.png" alt="Course à pied" width="220"> | <img src="images/ui-166-custom.png" alt="Séance sur mesure" width="220"> |

| Verbes | Quiz et Sprint · 320 px | Réglages |
|---|---|---|
| <img src="images/ui-166-verb-menu.png" alt="Verbes" width="220"> | <img src="images/ui-166-other-quizzes.png" alt="Quiz et Sprint · 320 px" width="220"> | <img src="images/ui-166-practice-settings.png" alt="Réglages" width="220"> |

## Plan

1. Walk the five tabs and the screens they open at phone width. Check a fresh profile and a returning one. Compare the actual taps for continuing, practising a specific skill, browsing and finding a setting.
2. Make the recommended action easy to reach when tired. Keep up to three common choices per decision. Put specialist tools behind a named disclosure or a short picker. Keep content, answers, navigation and safety controls distinct from extra tools.
3. Reuse the existing filters and lesson engines. Preserve custom practice, bookmarks, scores, accessible names, cancellation, and the way back. Validate narrow layouts, dark mode, older progress and offline use before release.

## Decisions to check

Keep the illustrated village, optional postcard hunt and personal backdrop. The learner likes these. Treat the path integration idea separately. Check whether learners can find a particular drill without reading a full page of settings. More options should cost one tap where practical.

## What to try

[Open Ruleta](https://pierreantoinedescoteaux-ui.github.io/ruleta_espagnol/) · [Three acceptance checks](REVIEW.md#simpler-routes--1660) · [Current test evidence](TEST-STATUS.md)

Count taps from the indicated screen in a fresh visit, before typing, answering, or scrolling. A tap opens a mode or reveals a control. A lesson may begin with a vocabulary preview.

| Goal | Route | Taps | What changed |
| --- | --- | ---: | --- |
| Follow the path from Accueil | Yellow action on the recommended lesson | 1 | Kept direct |
| Learn vocabulary from Accueil | Mots → Apprendre or Continuer | 2 | Kept direct |
| Practise every regular family from Accueil | Verbes → Pratiquer les 3 familles | 2 | Kept the tense picker optional |
| Find another activity from Accueil | Autres activités → Règles, Sprint, Roulette or Mes mots | 2 | Rules and the personal list moved down one level. The latter also lives on Lexique. |
| Pick particular verbs and tenses from Verbes | Mes acquis et options → Choisir mes verbes et mes temps (1.68) | 2 | The selection lives together with other specialised verb exercises |
| Practise a custom pair from a unit | Séance sur mesure → Quiz → De mémoire → Pratiquer | 4 | No need to start an unrelated exercise before choosing a mix |
| See progress during a lesson | Tap the ring or current level beside the answer counter | 1 | The level picker sits inside the same panel |
| Find a topic from Accueil | Thèmes → Tout voir, type, tap the tile | 2 | The expanded catalogue opens with search in view |
| Practise a filtered set from Lexique | Mes mots → Filtres, choose criteria, apply, tap ▶ | Varies | Type, Unité, Score and Thème are first. Additional metadata takes one extra tap. |

## Screen review

| Surface | Finding and change |
| --- | --- |
| Village, daily target and voyage | Kept the illustrated world and small progress bar. Replaced the two-by-two activity wall and memory strip with three direct doors. Kept travel optional. |
| Mots, new words, memory and similar words | Retained the existing collapsed choices, manual proficiency marks, audio and grouped introduction. Used the same disclosure style for other screens. |
| Verbes, family, builder, table and drill | Give continuation priority. Keep the medals, next family and active tense visible. Group the table, placement and comparison actions. Show up to six active irregulars followed by a disclosure for the rest. Keep the drill keyboard and help visible. |
| Parler, Situations, Cali and dialogues | Three recent or suggested themes, then a searchable catalogue. Keep the direct Cali and meeting paths. A specific conversation retains its own prerequisites and choice of level. |
| Carte, topic overview and book | Keep the interactive map, medal counts and book links. Reduced the unit action row to review and available dialogues. The main lesson stays prominent. Restarting and choosing specific exercises share one menu. |
| Guided practice and feedback | Use the current level as the progress control. Keep speed, help, audio, hints and checking within reach. Identifying the button when tired still needs a phone check. |
| Lexique, categories, filters and new entries | Keep Learn and Mes mots together. Tuck pronunciation and rules into a single row. A second visual pass caught a four-button practice strip on category pages. Show the lesson and recall first where a full unit exists. Group quiz direction and Sprint when available. With filters, keep the chosen subset instead of sending it to a larger unit. |
| Erreurs and summaries | Preserve the existing recommended action and expandable answer lists. The user should be able to review directly. |
| Réglages and quick settings | Reuse the same settings, headings and callbacks. Keep length, review share and goal first. Group rhythm thresholds and conjugation settings separately. Keep backup, feedback, microphone privacy and offline access visible. |

The visual review used isolated profiles in mobile Chromium, including light and dark themes at 320, 360 and 390 CSS pixels. Samples cover the five tabs, menus, major exercises and representative nested states. Repeated content uses the same layouts. Physical Android reach, keyboard occlusion, larger system text and individual preferences still need device feedback.
