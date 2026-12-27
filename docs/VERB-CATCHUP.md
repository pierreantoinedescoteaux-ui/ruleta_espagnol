# Choosing where to start in Verbes

## Priority and plan

In 1.67, a returning learner who could already use the present had to take a 15-answer test or detour into a manual lesson. Word placement is adjustable in 1.67. The corresponding verb request [R75](REVIEW.md) can ship independently of the broader onboarding interview. It addresses repetition without guessing new pacing rules from simulated phone sessions. Wait for real delayed recall and phone feedback before changing the shared scheduler or timed play.

1. Let the learner identify familiar regular families by tense and particular exceptions by verb and tense. Show what will change before saving. Uncertain selections can stay in the normal path. Offer the existing regular test for evidence.
2. Make the same choice useful on the next automatic route, in the subsequent lesson suggestion and on return from Home. Preserve a real interruption, scored errors, manual drills, review and earned medals.
3. Check small examples first, including a single familiar family, all selected, an exception, a previously missed person, reload and undo. Check the whole board against the eligible skill IDs. Have a separate reviewer try the draft. Inspect the phone screens, fix rough edges and rerun the affected cases before whole-app and offline checks.

## Design checks

- One obvious action to continue, with optional setup away from the main path. A change is reversible and clearly distinguished from a test.
- No new scores, reward, delayed recall or vocabulary credit from tapping a shortcut. Practice remains available for every selection.
- French labels, understandable on a tired day. Test 320 and 412 px, large text, long lists, touch targets and return navigation.

## What changed in 1.68.0

Open **Verbes → Mes acquis et options → Indiquer mes acquis**. On a fresh profile, select all three regular families for Présent and only -AR for Passé terminé. Search for *tener* in Irréguliers and select its present. **Aperçu** should propose the two remaining past families, -ER and -IR. **Enregistrer** updates Continuer. Undo immediately with **Annuler**, or edit the same list later.

| Select regular families | Find an exception | Check the next lesson |
| --- | --- | --- |
| <img src="images/verb-first-168.png" alt="All present endings and the past of -AR selected" width="210"> | <img src="images/verb-search-168.png" alt="Present checked for tener" width="210"> | <img src="images/verb-preview-168.png" alt="Five choices and a recommendation to continue with the other two past families" width="210"> |

Selecting a familiar skill changes automatic suggestions only. A saved round takes priority. A recent unresolved error can bring a selected skill back. A learner can still request a lesson manually or try all three regular families in the optional 15-question test for one tense. The selections earn no XP, medals, score, dialogue readiness or delayed recall credit.

## Review and revisions

| Objective | Draft finding and change | Result |
| --- | --- | --- |
| One clear next action | Keep setup in **Mes acquis et options**, with the recommendation visible above it. Show a preview before committing. | One tap to continue from Verbes. A saved verb goal follows the change on Home. Other goals stay in place. |
| Usable on a narrow phone | The independent reviewer and author found horizontal overflow with long tense names. Chips now wrap. Search stays accessible in the long exception list and a single match has no redundant group action. | Reviewer retested 320 and 412 px, selection, undo, reload and an interrupted round. Author checked larger text and the save failure path. |
| Keep the right mistake | The reviewer found that *cantas* could mask a miss on *hablas*. The author reproduced the failure and made the planner consult the outstanding form. | The exact missed form returns. The same check passes for *tenemos* followed by *comemos*. |
| Keep momentum | The author found an empty suggestion after finishing the present with the whole past marked familiar. | The next lesson can now reach Futur proche with the same verb. When all skills are marked, offer review or a test. |

[Small reproducible checks](../tests/verb-start.test.mjs) cover old saves, personal verbs, removal, measured progress and each possible last gap. The baseline has 114 choices across six tenses, comprising 18 regular family and tense pairs and 96 irregular verb and tense pairs. Each verb can appear under several tenses.

**Still to observe on a phone** · Try the preview with your own history. After a later review, check whether skipping a familiar family saved time while still surfacing real errors. Browser checks establish the route and what is stored. Retention requires a later unaided answer.
