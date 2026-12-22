# How Ruleta chooses the next exercise

**Ritmo 1.42.0 · private trial** · [Try these changes](REVIEW.md#second-phone-review--ritmo-1420) · [Product checks](FEATURES.md)

## One worked example

At **Réglages → Pratique → Questions par série → 15**, a guided pass through **Course à pied** takes up to eight meanings. With six new words and two reviews you see the new ones in groups of four and two. The Spanish model disappears before the French question. Seven of eight correct choices meet the default 80% threshold. The same eight then appear from memory. Six independent recalls reach 75%. A compatible exchange or sentence follows. A dialogue ends with a choice.

A test of recognition tells us what you have seen. A successful guess cannot establish independent recall. Asking for help keeps the example open and changes the evidence recorded for that turn.

## What decides each step?

| Decision | Rule in this trial | Where to change it |
|---|---|---|
| Length | A standard round stops at its cap or its available pool. Caps of 5, 10, 15, 20 and 30 correspond to 4, 6, 8, 10 and 15 meanings per guided stage. A guided pass can exceed the number of questions in a standalone round. Explicit saved choices persist. | Pratique → Questions par série |
| New or review | At the normal pace, start with a quarter for review. Below 80% last time or with at least a quarter of familiar words weak, aim for at least half review. Below 60% or with half weak, aim for three quarters. Count at least four familiar words in the denominator to avoid overreacting to one miss. Fill from the available pool without duplicates. | Pratique → Révisions par lot |
| Which review | Prioritize weak items, scheduled reviews and low strength. Add slight variation. Every fifth review makes room for a stronger item if available. For instance, a mixed review of 15 forms can include three retention checks. | Automatic |
| Moving on | Compare choices and independent recall with separate targets. Below target, offer a focused retry. If still below, wait for a decision. A weak result highlights review. | Pratique → Choix → mémoire and Mémoire → dialogue |
| Speed | Separate from promotion. With the usual 60–80% band, a strong run can raise novelty. A poor run gets a second chance before slowing. Use **Annuler** to override. The pace control affects subsequent draws. | Pratique → Rythme adaptatif |
| Verb practice | Learn a pattern by tense and person. A regular person transfers within the family. An exceptional form needs its own evidence. Mix in regular contrasts, normally one in three. | Pratique → Formes régulières parmi les exceptions |
| Verb progression | Try all 15 regular forms. At 14 independent answers, move on and retain the missed form for review. Normal drills suggest progression from 80% independent target answers. Prioritize the present, completed past and near future. A later day confirms retention. | Verbes → Tester mes acquis or Réviser mes verbes |
| Similar choices | Prefer plausible grammatical and semantic peers as familiarity grows. Remove duplicates and known equivalent answers. A shorter safe list is possible. | Automatic in compatible word exercises and Sprint |
| Conversation | Filter for compatible levels, meanings, grammar and context first. Suggest an unfinished or weak scenario, then weight eligible meanings inside it. Use a short introduction for supported unfamiliar terms. | Topic → Dialogues |
| Corrections | Credit identifiable parts separately. A light correction has a smaller impact than a real miss. An uncertain interpretation can be corrected by the learner. A single known noun cannot prove the conjugation beside it. | Feedback after a sentence |

## What is shared

Guided word review, mixed verb review and the single scenario suggestion use the same ranking function. Each supplies its own eligible pool, due dates and evidence. A single suggestion has no fifth position. Timed Sprint, placement tests, explicitly selected exercises and authored dialogue turns retain their own constraints. The regular assessment always covers three families and five persons regardless of round length.

Future tuning should compare same-day accuracy with later independent recall. Keep new vocabulary, reviewing a word and transferring a grammar pattern separate when measuring success.
