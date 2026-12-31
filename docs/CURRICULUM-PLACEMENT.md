# Curriculum placement · Rumbo 1.76.0

[Check it on a phone](REVIEW.md#curriculum-placement--1760) · [Content workflow](TOPIC-WORKFLOW.md) · [Verification history](TEST-STATUS.md)

## Comparing curricula

**Research question for R277.** What would let someone say the most useful things by the next milestone? Keep the shared course order independent of today's practice selection and the difficulty of the question. See [learning systems](ARCHITECTURE.md#learning-systems).

**Measured baseline at `2ab9849`.** Of 2,520 entries in `uniqueCards`, 1,710 have a direct [subtitle rank](FREQUENCY.md), 810 have no direct match and zero expose a recognized `cefr || band` to [cardScore](../js/curriculum.js). This measures the input available on these objects. The app also has levels and reviewed sequences elsewhere. The scorer uses optional level, surface frequency and length for eligible placements. Reviewed openings and existing order constrain its effect. Run this from the repository root to repeat the measurement.

```sh
node --input-type=module <<'JS'
import { uniqueCards } from './js/catalog.js'
import { frequencyRank } from './js/frequency.js'
const ranked = uniqueCards.filter(c => frequencyRank(c) !== null).length
const levels = uniqueCards.filter(c => /^[ABC][12]$/.test(c.cefr || c.band)).length
console.log({ cards: uniqueCards.length, ranked, missing: uniqueCards.length - ranked, levels })
JS
```

Compare these signals separately before choosing weights.

| Source | Useful question | Limitation to check |
|---|---|---|
| CEFR A1 through B2 and the [Instituto Cervantes Spanish inventories](REUSE.md) | What should I be able to accomplish at each stage? Which functions, grammar, topics and expressions support that? | A broad level descriptor leaves many valid word orders and teaching sequences. Keep the basis for any level assigned to a particular sense. |
| Film and TV subtitles, then spoken and Colombian sources where licensed | Which verbs, nouns and phrases recur across different conversations? | Compare by part of speech, lemma, meaning and spread across sources. *Voy* and *ir* have separate spelling counts. A missing phrase rank is unknown. Check regional bias. |
| Prerequisites and reuse | Which building blocks unlock many useful tasks? | Compare the payoff of *ir* and *ir a* + infinitive. Keep separate evidence for going somewhere and expressing an intention. |
| Learner goals and exposure | Should a runner encounter specialist vocabulary sooner? | Let a personal route or explicit choice adjust the next selection while keeping a predictable shared course and bookmark. |

Freeze the catalog and compare the present order, level-led order, frequency-led order and a combination with prerequisites. Use equal study budgets. Audit early coverage of everyday verbs and nouns, unmet prerequisites, topic diversity, missing data and how many held-out everyday intentions become expressible. Inspect concrete reversals such as *hacer*, *oír* and *afeitarse*. Compare a general learner with a runner separately. Preserve editorial exceptions with a reason. Check the effort to add another topic. No reordering or score migration is authorized by this comparison.

## What the learner sees

**Carte** and the chapters in **Mots** follow the same order. Each topic opens its existing book. A card can appear in several books with the same bilingual learning key. The tier indicates when that card enters the lesson. A medal on the map records what the learner has achieved. Moving a unit cannot award or revoke a medal.

| Chapter | Topic stops | Examples |
|---|---:|---|
| Premiers pas | 8 | Pronouns, questions, numbers, time, introductions |
| Au quotidien | 13 | Home, friends, school, weather |
| En ville | 16 | Transport, cafés, menu vocabulary, ordering |
| En mouvement | 12 | Body parts, pharmacy, sports, hiking |
| Récits | 8 | Past events, opinions, arts |
| Projets | 8 | Work, team projects, getting help with an internet connection |

The 249 stops include 65 topic stops, 23 grammar lessons and 161 conjugation skills, including supplemental irregular forms. There are 2,720 placements across those 65 books. A shared meaning can count in two books. Bronze introduces 1,246 placements, Argent adds 728 and Or adds 746. Lesson practice is cumulative. The optional personal shelf follows its own history.

## How a new batch lands

1. Import reviewed content through the [batch](../scripts/content-batch.mjs) or [foundation](../scripts/foundations.mjs) compiler. No ranking fields are required. Keep source arrays append-only and keep stable IDs.
2. [Placement](../js/curriculum.js) uses reviewed starters first. A new card gets a lower score for simpler material. A supplied A1/A2/B1/B2/C1/C2 meaning contributes 0/30/60/70/80/90 points. A missing level contributes 15. Subtitle rank adds 0 for the first thousand words, 10 through rank 5,000 and 25 thereafter. No rank adds 15. Each extra word after stripping a leading article adds 8, capped at 24. Ties keep source order. This is approximate. Frequency by spelling cannot distinguish the senses of a word.
3. [The tier allocator](../js/levels.js) uses the usual foundation size (about 35%, normally at least 20, allowing two later steps on small lists), about 70% cumulative at Argent and the rest at Or. Existing authored prefixes retain their relative order and priority by tier. Never increase the 1.75 prefix lengths for a new import. Check changed roles before replacing or reordering a source list.
4. Saved lists stay in their existing tiers. New cards fill unused capacity in stages the learner has yet to start. Once all stages are frozen, additions stay available in Libre. No existing score or completed tier is reset.
5. [The map](../js/unit-path.js) keeps a small reviewed sequence. Other topics use the most specific recognized subject in the first category path and an optional CEFR floor. Without those signals the first 20 cards provide a difficulty estimate. Size, difficulty and conversation status refine position within a chapter. Tense and verb family guide conjugation placement. A declared dependency or a recognized verb preparation raises the score when necessary. Stable IDs resolve ties. These links never lock a lesson.
6. [Grammar](../js/grammar-order.js) shares its ordered list with recommendations. Unlisted rules join a default group by type or level. An editor can explicitly choose an existing anchor with the lesson's `anchor` field. Reviewed anchors and the map sequence can be adjusted after reading the route.

## Optional adjustments

Use these only when editorial evidence improves the approximation. For example, an advanced project can use the following additional fields on its new unit, if it introduces the indicated Spanish term.

```js
{
  cefr: 'B1',
  after: ['theme-55', '-ar|fut'],
  bands: {'el presupuesto': 'B1'}
}
```

`cefr` and `after` on a new batch guide the map. `bands` associates exact spellings with levels only among the new cards in that batch. A reused sense keeps its original metadata. Keep related links separate from preparation. Use the reviewed starter list for a word needed early in a dialogue, even if rare. No score grants permission to use a word in a sentence slot. Reviewed dialogue pools still apply.

## Checks before release

- `node scripts/unit-path.mjs --check` runs automatically in the integration checkpoint. It compares real destinations, grammar order, prerequisites, topic books, tier totals and Mots against the map. It also checks that reading a fresh route leaves the profile intact.
- `node scripts/unit-path.mjs --unit theme-55` explains a stop and lists only what each tier introduces. `node scripts/unit-path.mjs --all` shows the entire order with IDs.
- [Regression cases](../tests/curriculum.test.mjs) cover omitted placement metadata, same spelling with distinct meanings, both compilers, changed topic sizes, old profiles and missing grammar anchors. Existing checks cover cycles, duplicate IDs and all map destinations on mobile.

## Review of this release

The old topic fallback put all 32 later topics in En ville. Comparing two fresh profiles before and after this change gave the same 2,720 ordered placements and tiers inside books. Twenty-three topics changed chapter. An independent beginner simulation suggested moving object pronouns immediately ahead of combining them and keeping À la carte → Choisir son plat → Au restaurant together. Both changes are included. Their effect on retention is still unmeasured.

An isolated import rehearsal added a temporary 40-card topic in descending difficulty and an unlisted grammar rule. The map grew from 249 to 251 stops. The topic moved from an estimated 84 to 465, just after its prerequisite at 464. It introduced 20, 8 and 12 cards by tier. Changing the prerequisite to an absent ID triggered the release guard. No rehearsal material is part of the app.

The first full run caught a separate boundary problem. Reordering temporary or filtered practice pools broke four suites, including a French invitation exercise with too few valid replies. The final policy ranks curriculum topics and collections while preserving the order of borrowed subcategories, ad hoc sets and private filters. The four original suites passed unchanged. A new test compares the same cards inside and outside the curriculum. The 249 map destinations and all 2,720 placements were identical before and after the fix.
