# Discover Ruleta

R77 and R226 · Local preview 1.83.0 · [Review routes](REVIEW.md#discover-ruleta--local-preview-1830) · [Automated results](TEST-STATUS.md)

## Plan 1 · Give the learner a first turn

A new learner should be able to produce a useful line, recover from a mistake, and choose what to practise next. A returning learner should still be able to start the daily activity immediately. Existing placement tools ask the learner to assess many items. Making those the entry requirement would demand the most work before the first conversation.

| Guidance reviewed in December 2026 | Decision for Ruleta |
|---|---|
| [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/onboarding) recommend brief optional onboarding and interactive, contextual learning. | Put one dismissible invitation next to the ordinary start. Keep help available later. |
| [Nielsen Norman Group](https://www.nngroup.com/articles/mobile-app-onboarding/) describes how easily passive mobile tutorials are skipped or forgotten. | Teach through a real choice, then explain the unfamiliar circle where the learner encounters it. |
| [Clutch, page updated April 2026](https://clutch.co/resources/5-ways-to-improve-the-user-experience-of-mobile-app-onboarding) reports that 72% of 501 respondents preferred onboarding taking a minute or less. | Keep the café sample to one question. The 30-second label is a design estimate. This survey measures preferences and cannot establish Ruleta completion time. |
| [Duolingo's getting-started guide](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo/) separates beginner and returning learner paths. | Offer an optional starting suggestion for people with prior knowledge. No level test is required. |

**Essai.** In Cali the learner asks for coffee. French *l’addition* maps to *la cuenta*. Both choices are polite. The learner has to distinguish what they order. Seeing both choices only demonstrates recognition. Retry freely, then transfer to offering to order a drink and snack for a friend using the existing Cali exercise.

**Mon départ.** Three everyday descriptions seed five editable decisions. For example, someone can say their name but be unsure about their origin. Start with Se présenter in either case. The first unsettled skill selects one of four Cali stops. Five yes answers lead to Se revoir. Selecting a description never changes a lesson, mark, medal, daily objective or CEFR level. Closing clears the draft. Mots and Verbes open the existing explicit placement tools, including tense groups and exceptions.

**Guide.** Replay via Réglages or the yellow ? outside practice. The Guide explains the yellow button, places to practise, review and mark meanings. Links open the real Carte, Lexique and Mon objectif. In-lesson help keeps its dictionary and exercise purpose. The dismissal uses a device-local marker separate from the progress record. Saved, imported or damaged progress and direct links bypass the invitation. A fresh browser with no stored information can see it again.

## Plan 2 · Review the handoff independently

The first draft let a beginner move from two options straight into unsupported production. An independent agent tested the mobile build with a fresh profile. These findings changed the design.

| Initial observation | Change and check |
|---|---|
| The wrong answer looked green. | Give the bill an amber state with a French explanation and another try. Only the coffee opens the real activity. |
| The recommendation was below the fold. | Pin the changing action outside the scrolling questions. Check 320 × 659 and change one answer. |
| A lesson could start the microphone unexpectedly. | Start the first phrase with blocks when launched from the guide. Leave the microphone manual for that guided Cali visit. Normal practice preferences still apply elsewhere. |
| Leaving practice lost the guide. Browser Back left Settings. | Keep the answered guide behind the speaking exercise. Check closing the activity, closing the guide, browser Back, and reopening. |
| The café changes roles. | Explicitly tell the learner they are now offering to order for a friend. |

The agent rechecked the revised flow and confirmed the fixes at phone widths. This is an independent software review. First-time human comprehension and behavior on an installed phone remain open.

## Plan 3 · Reduce friction on the next visit

Count taps from Home through the named destination, excluding typing. The observed differences are about navigation and visibility. No learning speed or retention improvement has been measured.

| Goal | Earlier path | Current path |
|---|---|---|
| Start the recommended activity | 1 tap | 1 tap, even on first use |
| Try the café and enter real practice | No sample | Découvrir Ruleta → correct answer → Pratiquer au café, 3 taps |
| Find the walkthrough again | No replay | Réglages or ? → Découvrir Ruleta, 2 taps |
| Find existing skills in search | No direct placement results | Search → type *acquis* → choose words or verbs, 2 taps and typing. Closing recovers the query. |
| Find a plan by name | Daily bar on Home | Home still takes 1 tap. Search also accepts *objectif*. |
| Resume a Cali phrase | 2 taps, below the topic list | Parler → Suite, 2 taps. The unfinished phrase moves above the list and shows its position. |
| Mark a word during first study | A row of counts and symbols | See the action beside the circles and the configured recall counts. No extra tap. |

Keep the existing city, medal path, travel rewards, home lesson and topic choices. The separate speaking exercise never takes over Home. The unfinished phrase indicator applies to the four Cali stops. Free conversations and other lessons keep their own navigation. See [earlier paths](JOURNEYS.md) and the [historical inventory](OLDER-FEATURES.md).

## Checks to repeat

- Run `python3 scripts/acceptance.py run R77 R226`. The suggestion test covers all 243 combinations of five three-way choices. The mobile checks cover dismissal, saved learners, replay, changed suggestions, assisted credit, no automatic microphone during the sample handoff, closing layers and recovering search results.
- Try a new profile and a returning profile on a real phone. Can the first learner start, change a suggestion and find their next phrase without instructions? Does the returning learner still get to their normal lesson in one tap? Record observed time, hesitation and any unexpected permission prompt before changing the estimate.
- Additional local check on 2026-12-28. In Chromium, install the offline pack, disconnect, open fresh Home with a launch query, answer the sample, enter blocks, go back and open Lexique. The guide illustrations loaded and the launch query survived. An invalid progress record remained intact and did not trigger a new invitation.
