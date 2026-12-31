# COMPOSE · Build 2

Build a reusable offline engine that turns meaning and vocabulary into varied French-to-Spanish practice and interprets learners’ answers. Work backward from serving all 2,520 entries across 63 topics cheaply. Combine Grammatical Framework and other approaches where they help. Prove what carries over to untouched topics and what each expansion costs.

**First decision.** What would have to be reusable for a learner to speak about a new subject tomorrow with varied, grammatical sentences and useful feedback, without us writing the answers individually? Before choosing technology or running comparison tests, write your answer and work backward from the learner outcome through the necessary capabilities, biggest cost and riskiest assumption. Make those predictions falsifiable. Then build, test and revise them.

**Before starting, read [the depth and exit checks](../scale/DEPTH.md) and [your regression cases](regressions.json).** The earlier report is a starting point. Run `python3 -B research/scale/depth.py COMPOSE` before your final review.

The hardest claim is expansion without a human choosing each intent, plus robust interpretation. As well as the public checks, ask an independent author for unfamiliar replies and a whole new setting before revealing your grammar. Measure ordinary replies and adversarial paraphrases separately. Try to make GF earn its place on real imported vocabulary. Compare with a genuinely different engine. Inspect a fresh skill beyond duration and a second verb after exhausting comimos. Do not count a drafting win as a grading win.

**Active assignment.** Read [the shared scale and cost instructions](../scale/README.md) and follow them with this brief. They replace the first experiment's scope and stopping rule. Use `python3 -B scripts/areas.py COMPOSE` for the relevant project context. Write only under `research/COMPOSE/`. The original REPORT.md remains a baseline. Start with BUILD-STATUS.md if it exists.

## What the learner should experience

After learning how to express a plan, a learner can say what they’ll put on if it rains, explain a preference, and later reuse the plan to arrange a run or buy something. The exercise changes because of what the learner needs to say. New situations should become possible when a batch of vocabulary arrives.

**Work backward.** What must be shared across situations so adding 100 words does not cost 100 new templates, translations and answer lists? What needs to be precomputed, learned, inferred or curated? Where is the cheapest trustworthy boundary between accepting a message and granting specific evidence? Pick an architecture on results. You can discard the old implementation.

## What already exists

Read [the first experiment](REPORT.md) and [its results](RESULTS.md). It rendered 46/46 edited intentions, with speakers, actions and arguments already supplied. Duration initially gave 0/6. The focused past-tense extension added four hand-picked settings for one form. The exact matcher recognized 90/92 ordinary authored variants and none of 25 meaningful fresh challenges. These are different populations. Do not optimize against either list.

An independent check rendered 62 basic plans, then 53 with white as a modifier. For the same French socks prompt, each of *las medias blancas* and *los calcetines blancos* missed the other. A REUSE quantity adapter expanded one duration exercise from 4 to 30 supported spans after defining two new units. Adding *Bueno,* left all 30 answers unresolved. Preserve these as regression probes. A fix for the literal prefix is insufficient.

## Build the entire path

- **Input to situation.** Accept a unit, communication goal, known and new concepts and optional REUSE relationships. Supply a working path from actual catalog data even without new sibling exports. Choose compatible roles and slots programmatically. Check agreement and meaning strictly where known. Treat context as a preference. Include an unusual valid choice. Record when the system needs assistance. Avoid selecting each sentence's nouns, action or translation by hand.
- **Meaning to expression.** Own Grammatical Framework (GF) and its Resource Grammar Library here. Run the original bilingual test and [the pronoun grammar](gf/check.py), then extend or replace the tiny handmade lexicon with imported data. Exercise actual French and Spanish realization and parsing on new material. Try compiling offline authoring output for a small phone runtime. Compare GF with a materially different route on identical intentions. Try a hybrid where it removes work, such as GF structures with analyzed forms, quantities or a compact compiler. If a GF capability fails, isolate the cause and try an adapter or alternate representation. Record blockers and proceed with an executable alternative. A round trip through the same grammar is weak evidence.
- **Teaching.** Deliver a working offline journey with new material, a short explanation where useful, contrast, typed production, guided dialogue, a delayed change of setting and a focused verb/tense request. Allow quiet use. Teach the choice of ending or pronoun in real sentences. Combine time, number, tense, pronouns, description, preference and reason where meaningful. Continue across multiple rounds, depleted pools and interruptions. Preserve the requested goal. Do not pad short pools by recycling the same pair.
- **Response to evidence.** Build a complementary interpretation path for replies outside enumerated strings. Compare e.g. structured parsing, semantic slots, alignment and local models. Separate correct message, grammatical status, helped material, independently observed skills, bypass and uncertainty. Test subject omission, required pronouns in either position, synonymy, fronting, legitimate fillers, scope, negation, different actors, quantities and tense. Keep unsupported answers neutral. Supply observations for TUTOR without assigning mastery.

## How to tell it scales

Use the [shared runs](../scale/README.md). As engineering targets, aim for thousands of different useful meanings across dozens of topics, at least a dozen reusable constructions spanning multiple families and several genuine combinations. Distinguish new intentions from superficial variants. Account for every catalog key, including words that never become useful tasks. Show the distribution per topic, construction and level of support. Expose the hardest gaps. A giant permutation count or an inventory scan alone fails this goal.

Freeze before adding a genuinely different construction. Measure the edits needed to express it across existing topics, then add unfamiliar vocabulary without editing construction code and measure both directions. Compare local authoring, the strongest new approach and a hybrid at growing sizes, including the work of choosing meanings and writing answer logic. Blind-test ordinary and deliberately difficult responses from independently prepared inputs. Publish coverage, incorrect acceptance, incorrect rejection, uncertainty, false target credit and acceptable oddness separately. Try to break your best result, repair it and repeat on untouched material.

Deliver a runnable module, offline demonstration, batch command, exports of tasks and observations, and cost/quality curves. A good drafting tool can ship as a research deliverable even if open grading remains unsafe. In that case retain the best working response component, quantify its safe scope and show a usable learner fallback.


## Flagging odd examples

Try `node research/COMPOSE/flag-demo.mjs /tmp/atelier-flags.html` with a new file path and `python3 -B research/COMPOSE/flag-check.py` with Playwright and Chromium. This optional offline demonstration adds a local flag to the frozen demo. Reuse the behavior in your own working path. Preserve the exact generated cue, model, identifiers, context, generation version and, for random generation, seed or selected slots at tap time. Exclude learner text, audio, private additions and profile data. Allow undo and voluntary export. Local file storage varies by browser. A single flag must never change a grade, erase a family or disable a rule.

Review exported examples under [the existing procedure](../../docs/CONTENT-CHECKS.md#when-someone-shares-a-report) whenever a new batch is voluntarily supplied. Cluster repeated failures. Correct an isolated pairing locally or a shared rule across its consumers, replay the exact example and neighboring valid cases, and retest a different topic. Retain unusual valid examples. No automatic upload, remote access to the local log or background reviewer is assumed.
