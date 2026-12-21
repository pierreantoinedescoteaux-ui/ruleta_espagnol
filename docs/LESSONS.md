# How to organize a Ruleta lesson

The learner should know what they are trying to do, be able to try it now, and be able to look something up without losing their place. These rules apply to new locations, imported vocabulary and new versions of a lesson.

## Paths and practice

Rumba links vocabulary to sentence production in [three sessions](NEXT-STEP.md). It also has a grammar progression, place goals, separate travel stories and topic practice. The [learning grid](LEARNING-GRID.md) proposes a mixed course using the same exercises. Keep the two existing learning sequences below available independently.

**Grammaire** teaches a reusable grammatical operation. A regular round introduces one family in one tense. A later challenge can mix operations already practised. Any round can start directly. A book opens the explanation. Only a passing result marks that round complete.

**La plaza** teaches a practical action. All locations are open from day one. Start with one question. In social venues, prioritize talking to people. The gym opens with asking about training, then proposing a run. Equipment stays available. Preserve the selected goal when the learner leaves and put the most recent goal on Accueil. Within a visit, keep each question and draft when the learner switches between Mots and Phrases or looks something up. The dialogue offers a lookup on every turn. Returning restores the question or feedback without automatic listening. Show translations for the ungraded branches so learners can choose what to talk about. Keep the scored choices in Spanish until feedback. Reload starts a fresh round for the saved goal.

## Free practice beyond the foundation

For planned topic and venue free play, follow the [shared practice brief](TOPIC-PRACTICE.md). The fixed sequence below applies to foundation goals. A searchable topic can support open practice without a mandatory sequence.

## The repeatable unit

1. Name one action, such as *Commander un café* or *Régler l’addition*. A place is a collection of goals. Split out unrelated tasks.
2. Choose five useful words or chunks, including articles where appropriate. Reuse stable card IDs when a word serves more than one goal. Assign [searchable meaning and situation tags](ARCHITECTURE.md#search-and-navigation). Give each item a natural example and French translation that fit the situation.
3. For the next version, [introduce new targets](LEARNING-GRID.md#word-learning) briefly before the scored exercise. Keep one answer format for the round. Show the bilingual example after answering. Retry each missed word once after the first five, preserving the original score.
4. End with one sentence that uses a word just practised. Show the complete French intention, a Spanish blank and choices from this set. For example, *un tinto, con, sin, el azúcar, la leche* lead to *Un tinto ___ azúcar, por favor.* The target is *sin*. The learner can succeed without conjugating *tomar*.
5. Suggest the next goal after four of five first tries and a successful sentence. Otherwise suggest replay. Keep both choices available. Replays after success rotate through eligible examples in the current visit. If the final sentence was missed, repeat it and flag the word for review.
6. Keep the full word list, notes, listening and stars in the book, current goal first. Keep production, dialogue and timed review selectable. A recognition score schedules recall. It never passes a grammar gate.

## Grammar help follows the skill

Show an infinitive and its meaning beside the table icon. Open the table at the current tense and person. Swiping or using the arrows browses all five tenses without changing the exercise. Show the changed form and the pattern it illustrates. Keep a French explanation available on demand.

For automatic hints, first compare the exact person and tense to the regular form. *Llegué* deserves help even if the learner knows *hablé*. *Llegamos* follows the usual pattern. In context phrases, give help on a miss or reveal. Keep regular help short for learners who start here.

Assume familiarity after passing the corresponding course round or earning the highest current rating on three different person forms across at least two verbs in the same family and tense. Count only forms that follow the pattern. This is an initial heuristic for fading explanations. It never awards progress. Knowing present -ar does not imply knowing past -ar. The conditional currently relies on independent practice.

## What comes from other projects

The [LibreLingo Spanish course](https://github.com/LibreLingo/LibreLingo-ES-from-EN/blob/main/course/course.yaml) organizes 13 skills into Basics, Introduction and Activities. Its [food skill](https://github.com/LibreLingo/LibreLingo-ES-from-EN/blob/main/course/basics/skills/food.yaml) groups words, translations and image references with phrases using those words. Ruleta borrows that organizational idea. The French prompts, café sequence, feedback and lesson controller are Ruleta's own. The original interruption to explain *tomar* came from our café pilot. The upstream English course has conflicting license statements. See [reuse notes](REUSE.md) and [candidate search](CONTEXT-SOURCES.md) before using any external material.

## Adding a goal

Use existing cards in `js/catalog.js`, grouped by headword under the correct place. Each goal contains its title, five headwords, a task (French intention, Spanish sentence with one blank, exact answer) and optional search aliases. Append new goals so saved indices remain stable. Set the starting point with `defaultRound`. The replay logic in `js/lesson.js` reads the task from that same goal. For café changes, edit `data/cafe.csv` and run `python3 scripts/import-cafe.py`. Ensure at least one different card's example contains its exact target for replay. Review each potential blank for meaning, agreement, register and plausible alternatives. A mechanical match alone cannot establish those.

Run `node --test tests/*.test.mjs`, `python3 scripts/import-cafe.py --check` and `python3 scripts/smoke.py`. Try the first round with no course history and again after passing the corresponding family. Verify that looking up the answer never silently changes a draft, starts recording or switches the exercise tense.
