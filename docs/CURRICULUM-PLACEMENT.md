# Curriculum placement · Rumbo 1.76.0

[Check it on a phone](REVIEW.md#curriculum-placement--1760) · [Content workflow](TOPIC-WORKFLOW.md) · [Verification history](TEST-STATUS.md)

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
