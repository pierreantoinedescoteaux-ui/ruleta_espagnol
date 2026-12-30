# Grammar on the learning path

## Plan for 1.74

1. Teach a decision in context. Add six French-first lessons with a contrast, narrow gap, wider gap and a reply to a real question. Keep help available. Test plausible wrong answers and acceptable alternatives.
2. Connect every rule to the map. Expose difficulty thresholds and support preferences together. Save the pending exercise by stable ID, including retries. Check resume, imported settings and absence of duplicate credit.
3. Simplify the default screen, keep specific practice searchable, and make the next step follow the result. Inspect narrow screens. Ask independent simulated beginners to vote on usability without sharing findings first, fix friction and retest.
4. Verify offline upgrade and the full regression suite. Human retention and speech on a physical phone remain field checks.

## Try it

| Goal | Short route | Expected result |
|---|---|---|
| Learn how to ask a question | Parler → Poser une question | A French explanation, then five decisions in Spanish. |
| Continue an interrupted series | Accueil → Reprendre | The next unanswered challenge, including during a retry. |
| Choose a rule | Carte → Grammaire or Règles → Grammaire en phrase | Pick a lesson without unlocking a chapter first. |
| Find a contrast | Search for *por vs para* | The rule and examples, with optional exercise choices. |
| Start directly | Search for *quiz por para*, *de mémoire me gusta* or *dialogue se lo* | Start the exercise in the requested mode. An ambiguous match leaves ordinary search available. |
| Tune the support | Réglages → Apprentissage et rappels → Rythme et grammaire | Adjust the band, switch help, or turn off automatic replies. The same controls are in the lesson menu. |

## What an answer proves

The [six new lessons](GRAMMAR-LESSONS.md) add 48 decisions. The [map order](../js/grammar-order.js) interleaves all 23 lessons with related topics and verb practice across six chapters. The five word-formation and older contrast lessons retain their own teaching sequences. All 23 support explicit choice and memory practice. The 18 adaptive patterns each have a short gap, a longer gap and two situations.

A learner choosing from options can show recognition. The map shows activity without a medal until an unaided example succeeds. Revisit a mistake without help. Correcting a word outside the target can prompt a vocabulary repair. A single reply does not complete the other tasks. Gold for an adaptive rule requires four independently successful examples, including a contrast, evidence across two days and no unresolved errors in the enabled tasks.

With automatic support, recent independent attempts decide how much of the sentence is hidden. The default range is 60–80%. Two early misses or a full five-answer window below the lower limit can bring choices back. After at least three answers, a rate above the upper limit can widen the gap. Within the range, keep practising. Valid bounds run from 30% to 95% in five-point steps with the low limit below the high limit. This adjusts the exercise and never forces a mistake. A guided round offers unaided practice afterwards.

A sufficiently strong series can end with a reply. After an independent success, another day brings a different situation. For example, *Me gusta el cine* becomes *Me gustan las empanadas*. The learner must switch the verb to plural. A request for help narrows the question and the reply stays eligible for practice. A missed or assisted bonus can be retried. Additional replies use an authored list of alternatives, so a good paraphrase outside that list can still be missed. Free conversation and voice recognition are separate checks.

## Resume and safety

One unfinished grammar series is saved locally. Starting another series replaces the bookmark. Browsing a rule does not. Store stable item IDs, progress through the series, retry references and the running total. Validate the references on read. Never replay previously awarded XP. The unfinished input itself is not saved. Continue from the last submitted answer or restart the current turn. The map filter and scroll anchor are in-session navigation.

## Independent simulated learners

Three separate chats used the visible phone UI with fresh profiles and no source access. Each voted to revise the first draft. Each voted to ship its own route on retest.

| Goal | What got in the way | Change checked |
|---|---|---|
| Compare *por* and *para* | “por vs para” returned no results | Search accepts *vs*, *versus* and *ou*. The query returns the right rule. |
| Resume from the map | Switching tabs lost the stop. The plural of *está* was unexplained. | The map returns to the same lesson. The guide contrasts *la llave está* and *las llaves están*. The final pass aligns the highlight with an unfinished lesson. |
| Ask a question | The learner looked under Parler and could not find the rule. | The fourth tile opens it. Searching *questions* in Toutes les situations reaches it too. |

The third simulation scored 3/5 and then 3/3 on a focused retry. These are observations of the interface. To check learning, come back the next day, try the different prompt without the guide, and note if a correct paraphrase is rejected. Real retention requires a learner over time.

## Phone layout

Captured in a 412 × 915 Chromium profile. The settings image uses a custom 65–85% range.

| Pick up a lesson | Follow the path | Find a rule |
|---|---|---|
| ![One-tap resume](images/grammar-resume-174.png) | ![Grammar on the map](images/grammar-map-174.png) | ![Searchable shelf](images/grammar-filter-174.png) |
| **Choose with a hint** | **Answer a question** | **Change the pace** |
| ![Guided choice](images/grammar-guide-174.png) | ![Reply to a question](images/grammar-reply-174.png) | ![Custom range](images/grammar-pace-174.png) |

## Repeatable checks

Run `python3 -B scripts/check-grammar.py` in a checkout with Playwright and Chromium. A fresh state exercises five choice and five recall turns in each lesson. Every adaptive pattern gets one first and one later reply. The latter simulates success on a previous date. For this release the 320 px run covered 115 guided answers, 115 recall answers and 36 replies. The script draws the same five-example samples as the learner UI. The [catalogue tests](../tests/grammar-practice.test.mjs) check each authored prompt. [Resume and transfer checks](../tests/rule-session.test.mjs) cover mistakes, hints, invalid saves and switching support.

**Search regression.** When an exact vocabulary unit and a French grammar intent overlap, keep the existing unit first. For example, [Poser des questions](images/grammar-search-174.png) shows the 33-card unit followed by the lesson. Explicit mode searches can still open a grammar challenge directly.

## Plan · 1.92

The learner chose dedicated and embedded practice, progression from choices through replies, shared evidence per grammatical use and by family, incidental assessment, concise explanations and extensibility beyond articles and prepositions. Easy forms should accelerate into a different contrast. Compare « Voy al parque » and « Estoy en el parque » with an explicit French intention. A recurring slip should direct practice without treating every occurrence of a spelling alike.

1. Reuse the bilingual lesson inventory, correction queue, rule session, offline progress store and adaptive settings. Author missing contrasts. Verify the target, context and choices for every new row.
2. Join per-use evidence across grammar, ordinary sentences, dialogue and correction. Reject ambiguous evidence, separate help, stop repetitions inflating readiness and protect unrelated vocabulary. Retain historical rule results.
3. Surface mixed, determiner, preposition and focused practice with a simple progress view. Weave short contextual challenges into ordinary learning without disrupting intentional custom practice. Provide a switch. Test restart, hints, skip, selection and full responses.
4. Review a narrow touch layout, use an isolated reviewer and correct the draft. Run acceptance, check upgrade and offline resources. Revert to 1.91 with the existing learner profile if needed. A later unaided answer on a real phone remains the retention test.
