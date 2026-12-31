# Ruleta 1.94 · From first visit to the next lesson

[Review log](REVIEW.md) · [UI board](UI-BOARD.md) · [Test history](TEST-STATUS.md) · [Reproduction guide](VISUAL-QA.md)

## Review method

Before editing, an independent reviewer read the 1.93 phone captures without the previous findings. The first pass focused on the action a tired learner would choose. We compared those predictions with the actual handlers and scripted destinations. The draft was checked at 320 pixels wide, then another reviewer checked the rendered result and investigated failures. These were independent AI reviews with synthetic learners. They cannot measure human comprehension or retention.

The first reviewer mistook the scenery collection for the plan, expected a catch-up lesson to launch from today's button, missed the level selector and could not distinguish two similarly named question activities. The second reviewer found that a blocked browser database removed the explicit local exit from the account invitation. We reproduced that case, kept the exit available on both storage and provider failure, then tested both failure modes.

## Decisions

| Journey | Decision and reason | What to try |
|---|---|---|
| First visit | Keep the interactive café trial over a passive slideshow. Give it the yellow action and expose placement immediately. A quiet link keeps a direct lesson accessible. | Ask for the bill, retry with a coffee, choose a starting level, then close. Check that no sample creates credit. |
| Shared invitation | Reuse the existing backup controls in a focused view. Offer local use before installation instructions. Normal settings retain both online and file backups. | Lose the connection, use the app locally, return and reconnect. An unavailable account must never imply that the device can safely store data. |
| Practice | Show the selected tense at the launch action. Keep the rules directory and add a direct usage route. Fold the two older guided routes under a single heading. | From home open activities, Grammaire en phrase and a mixed exercise. Try a different regular tense, then return. |
| Conversation | Keep theme browsing separate from a unit visit. Direct search and the question rule use the shared library. | Filter Situations to émotions. Open and close a chooser. The filter, focus and destination should survive. Repeat from a unit where the unit itself is the right return. |
| Words and badges | Keep the score beside the word. Move batch actions out of the way of the first result. Distinguish exposure, strong recall and medal requirements. | Rate a word well below the initial list, switch screens and compare the same meaning. Try another sense of la entrada. Visit Gold from Bronze, then reopen the guided lesson. |
| Daily plan | Name the scenery collection separately. A day lists the scheduled work. Unité liée opens optional related practice using a shared unit image. | Select another date, enter its companion unit and return. Check the date and completion state. Only scheduled evidence counts toward the assignment. |
| Mistakes | Keep the helpful explanation of las. When the same turn produces a translation exercise and a targeted gap, explain the pairing once. | In Mes erreurs, compare the two actions after missing los versus las in an otherwise correct time expression. |

## Checks

- The [full check](test-runs/2026-12-31T011052Z-full.md) passed 306 of 307 checks. The remaining test looked for a microphone control before opening its new disclosure. The updated route opens Voix et micro after reload, checks the automatic opening during an installation and verifies that closing either panel stops recording.
- The [follow-up audit](test-runs/2026-12-31T013717Z-audit.md) passed 112 of 113. Microphone closure and both keyboard and speech interactions in the speech test passed. A separate offline download test hit the 11-second wait for the cached course after reload, before opening the disclosure.
- The [isolated rerun](test-runs/2026-12-31T014616Z-focused.md) passed all nine checks with the same app, tests and timeouts as the audit. The cause of that single slow reload is unconfirmed. Keep an eye on cached launches.
- A separate mobile Chromium upgrade rehearsal switched a loopback server from 1.93.0 to 1.94.0. The first server held the prior directory across HTTP connections. After correcting that fixture, returning home applied the new version automatically. Reopening offline retained the plan, eight word reviews, topic, 20-question preference and cached course assets. No real account was used.
- The two mobile widths cover 114 captures across eight synthetic profiles. None were missing. We inspected 27 advisory flags, including dense expanded lists and dialogs that retain their parent for Back. The [board](UI-BOARD.md) records these tradeoffs. The 1.94 technical reference records the current design and these warnings without implying learner approval. Comparing the two 1.94 runs reduced 114 images to one visual candidate plus a tiny rendering difference and changes in tap measurement.
- From home, resuming takes one tap, reopening the guide or either backup section takes two and starting the mixed contrast exercise takes three, down from four. The file and account counts now start independently so other visits to Settings do not inflate them. At 320 pixels, the filtered list previously began three quarters down the screen. The check now requires the first row within the top 38 percent.
- The supplemental navigation scripts checked all five tabs, four preference groups, four speech shortcuts, 63 topic menus and 18 grammar entries. Closing the dialogue selector restores focus without creating practice evidence. The agenda and calendar companion links were each exercised. Further checks covered file export, rejected and valid imports, simulated sign-in and sign-out, cancelled recovery, voice and installation controls.
- Against the [older inventory](OLDER-FEATURES.md) a second entry remained useful when it provided different practice. The numbered rounds, venue games, stories, café and Cali routes remain reachable. The identical default three-family verb exercise shares a button.

## Limits

The 51 pairs of curriculum objectives now have curated companion links. A link is a study suggestion. New or unmatched material needs a valid mapping before it receives one. The board includes remaining device checks. Offline speech availability, real provider authentication and real keyboard behavior still depend on the device. The separate [action census](UI-ACTIONS.md) is historical evidence from 1.93. Do not interpret that inventory as current coverage of every generated variant.
