# Mots · from recognition to recall

## Recall settings · 1.67.0

<img src="images/recall-167.png" alt="Réglages, Pratique, Rappels par mot with defaults 2, 1 and 0" width="245">

Open **Réglages → Pratique → Rappels par mot** or use the lesson menu. The small line above the new words shows the three current targets. Try 3 / 1 / 1 for extra practice or 1 / 0 / 0 for a faster pass.

| Mark in the introduction | Default | Choices | Quiz | Later review after placement |
|---|---:|---|---|---|
| Sans coche | 2 | 1–3 | Yes | Ordinary schedule |
| ✓ Assez bien | 1 | 0–3 | Skip | 3 days |
| ✓✓ Maîtrisé | 0 | 0–3 | Skip | 30 days |

- A target counts successful unassisted production of the same meaning. A zero skips the immediate test. The mark itself gives no answer credit. A quiz or hint cannot satisfy the target. A genuine miss reopens learning.
- Mots and Sens des verbes share this rule. When a safe example exists, a separate context prompt can follow one or two direct recalls. Three independent successes trigger the usual break. Guided vocabulary offers another pass for outstanding meanings before the dialogue. The learner can still move on.
- Changing a count during an introduction updates its display and marked words immediately. On later prompts, the planner uses saved evidence and the current settings. Changing a preference leaves existing placements and earlier answers alone. A completed verification stays complete. The library, a deliberate quiz-only or recall-only round, conjugation, and spaced review have their own roles.
- [R185](REVIEW.md#recall-settings--1670) covers a mixed lesson, a guided unit, older settings, a cleared check, mistakes, reload, and personal words. The [shared policy](../js/review.js) validates the three values separately on load and backup restore.

## Phone feedback and plan · 1.65

The colour quiz accelerated as intended, but a learner could finish without producing any Spanish. Sens des verbes used a different review route, introducing each card separately. The Mots panel repeated the selected theme and gave specialist tools the same weight as starting a lesson.

1. Keep progress, the theme, one primary lesson and review visible. Put the specialist routes one tap away. Retain the explicit fast quiz.
2. Use one small batch for learning words and verb meanings. Separate recognition from independent production, include a sentence when its target can be identified and prioritize unfinished work on return. Keep manual control over skipping and moving on.
3. Verify on phones at narrow widths, with existing quiz-only progress, wrong answers, hints, reload, changes to the selected themes and personal cards. Check that testing a verb meaning leaves the conjugation history intact. Run the full regression and test the installed update before release.

## How to use it

| Mots | Autres options | Sens des verbes |
|---|---|---|
| <img src="images/mots-165.png" alt="Six colours seen. Continue or review." width="224"> | <img src="images/options-165.png" alt="The same panel with the seven additional options open" width="224"> | <img src="images/verbs-165.png" alt="Four infinitives to learn with French translations and audio" width="224"> |

In **Mots**, choose the theme if needed and tap **Apprendre** or **Continuer**. **Réviser** stays in reach whenever the selection contains reviewable words. **Autres options** contains **Quiz seul**, **De mémoire**, **Parcours guidé**, **Mots proches**, **Sens des verbes**, the lexicon and chapter progress.

| During the preview | Next action with default settings |
|---|---|
| Leave the word unmarked | Try the fast quiz, retrieve it twice independently and try it in context when a usable example exists. |
| ✓ Un rappel | Skip choices and check the word once from memory. Successful verification keeps the three-day break. A real miss reopens learning. |
| ✓✓ Maîtrisé | Skip the word and keep the existing mastery placement. |
| Passer ce mot during a prompt | Omit it for this round without submitting an answer. It remains available later. |

A single check in the library still means ordinary placement. The chosen verification target applies to a check made during a learning preview. Explicit quiz-only rounds, direct recall drills, adaptive reviews, Sprint and comparison games keep their own formats.

## Design and limits

- The [lesson planner](../js/word-lesson.js) uses the same bilingual evidence as vocabulary review. It considers unfinished meanings in the current selection and tier, including earlier quiz successes. The Spanish spelling alone never identifies a card. The introduction shows up to four new entries, with fewer when an earlier attempt, a failed check or the end of a theme fills part of a batch.
- A wrong answer clears the independent streak. The planner interleaves other targets when available. Two unsuccessful or assisted turns on a meaning pause it for the rest of that round. The summary offers a retry and, when there are other words, a way to move on. An answer cap may interrupt a batch. Opening it again uses current evidence, so order and membership can change.
- A first quiz success still counts toward an existing discovery goal. It cannot supply either independent recall. A reviewed cloze uses the requested word in a genuine sentence. For an inflected verb, the learner sees the French sentence and supplies the infinitive. The full Spanish example follows. A meaning without a safe prompt still gets direct recall.
- Word lessons are shared by Mots, verb meanings, new words from the lexicon or unit book, word goals and travel challenges. The guided unit keeps its own dialogue path and proposes an extra retrieval of pending meanings before advancing. Its next activity remains available.
- [R179–181](REVIEW.md#word-lessons--1650) cover a small phone, known marks, quiz-only progress after reloading, skipped words, errors, the session cap and the separation of verb meanings from conjugation. The [whole-inventory test](../tests/word-lesson.test.mjs) uses correct scripted answers on a fresh profile. Its count measures exercise support. It cannot certify the quality of each translation or predict long-term retention.
