# Mobile journeys · 1.87

The goal is to get to the intended practice, keep that scope after a detour, and save a real answer once even if the learner leaves immediately. I first navigated the French interface at mobile size as a learner, then checked the storage and route logic. Counts below start from Home, exclude typing and scrolling, and count opening a chooser and validating it separately.

| Journey | Observed | Change and acceptance test |
| --- | --- | --- |
| Today and catching up | Today's next step was already one tap. | Keep it. Finish a planned assignment and check today's badge and flame. Working ahead earns tomorrow's badge without claiming tomorrow's practice. In a second profile, fill yesterday's gap without claiming a streak yesterday. |
| Work on my difficult colours | Picking a theme was possible, but there was no way to select just flagged colours. Opening the lexicon from that selection lost it. | Mots → theme selector → Les couleurs → Valider → Autres options → Mots difficiles. Six taps initially, three on the saved scope. Type both answers even before a scheduled review is due. No green (unflagged) or running (other theme). Automatic review timing still controls the normal queue. |
| Refine the same list | The learner could lose the query, loaded rows or topic after practice. | With an explicit theme, Voir le lexique opens all 13 colours, with a removable filter. The general route still defaults to seen words. Collection → Mots difficiles works with search and exclusions. Search for “mora”, practise only violet, press Back, then clear the search and practise both. |
| Resume a conversation | Resuming Heure et durée required finding the theme and the scenario again (three taps and a scroll). At keyboard height the response area could slip out of view. Exiting after the last answer but before the summary could leave a stale bookmark. | Parler → Reprendre (two taps). A saved decision leads to the same partner, cue and variables after visiting Mots and reopening offline. Previous exchanges reconstruct model replies from choices. Preserve the paused Cali route. Save a completed exchange immediately. Opening the summary or rapid double taps must not score it again. |

## What the checks cover

- `colours` exercises the theme and difficult-word intersection, exact retrieval, returning via the header, and all three new-word modes. The first implementation failed on recently seen cards because the usual automatic practice queue skipped them. The dedicated route is voluntary.
- `word_form` and `returns` address independent review findings. A flaggable word with a template base (“la confirmación”) previously reopened the list instead of starting practice. Sprint and quick sorting now return to the loaded list or retained view. These are regression examples, not a test of every possible filter combination.
- `daily` and `catchup` check actual calendar markers against the two scheduling cases above.
- `dialogue` exercises the time negotiation, waits for an installed offline bundle, closes the tab, opens a new one offline, checks the cue, shrinks the viewport by 250 px while typing, checks Escape and Back, then closes before viewing results. `guided` uses a separate saved arrival exchange and a manual meeting draft for the same topic. `meeting` completes a standalone three-turn interaction. These paths exercise both exchange consumers.
- Node checks verify both inclusion and exclusion, then iterate the available speaking topics and validate recoverable choices against a fresh deterministic draw. Corrupt drafts must not create a shortcut. Older valid draws without the wording index use the original first wording.

## Reproduce

Run from the repository root with Python Playwright, Chromium and Node installed.

```sh
python3 -Bu scripts/check_journeys187.py --shots /tmp/ruleta-journeys
node --test tests/{journeys,topic-lobby,verb-prep,round-chain}.test.mjs
```

The browser suite uses disposable local profiles on a temporary site copy with regenerated offline hashes. It checks reduced-motion touch Chromium at 320×670, 390×805 and 412×805. These tests establish navigation and state behaviour in simulation. They do not measure retention, test native iPhone keyboards, verify speech recognition or prove production availability. The shortcut prioritises recent subjects. It does not maintain timestamps for every draft. An unanswered opening turn has no saved decision to resume.

## Final recheck

On the frozen app at `a6e38e0`, all 24 journey and width combinations passed again after label and contrast changes. A separate touch run opened the full word list, searched for *morado* and *anaranjado*, tapped both flags and selected the theme. The two-item recall opened on one of the flagged colours. Back kept the theme. Two additional runs using WebKit on Linux covered the new decision dialogues and the colours journey. A native iPhone keyboard, installed app and microphone still need device testing.
