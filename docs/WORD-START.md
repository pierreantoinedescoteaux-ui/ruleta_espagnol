# Mes acquis · vocabulary placement

**1.71.0** adds [∞ Sans rappel](LEARNING-CONTROLS.md#keep-easy-words-out-of-automatic-practice) for individual meanings and whole groups. The previous two placement levels remain available.

## Plan

1. Start from the same bilingual meanings as Mes mots. Offer a skippable starting point for new learners and reopen it later. Support numbers, colours, pronouns, units, grammatical types and personal vocabulary. Keep a separate path for conjugations. Give learners shortcuts and let them change individual exceptions before committing.
2. Apply the existing ✓ and ✓✓ decisions once per meaning. Preview, save, undo, test failure and reload. Avoid forced retests, borrowed conjugation progress and duplicate XP. Leave actual future mistakes able to reopen practice. Make long-term review of ✓✓ optional.
3. Preserve the visible place and loaded pages when marking a filtered list. Fix unreadable category tiles and integrate the cross-topic collections without losing destinations.
4. Run small checks, ask a separate reviewer to try the draft, inspect narrow layouts, correct issues and rerun. Verify the full app and installed upgrade before release.

Scope is self-placement. Keep the broader CEFR interview in R77 separate. Word frequency is a poor substitute for the learner's own familiarity. Continue to accept missing stress accents.

## How to use it · Rumbo 1.69.0

Open **Lexique → Indiquer mes acquis**. You can also start in Mots (under Autres options after activity), Mes mots, the unit vocabulary list or Réglages → Pratique. Plus tard leaves the profile unchanged.

| Pick a group | Keep one exception | Find mixed collections |
|---|---|---|
| <img src="images/words-chooser-169.png" alt="Groups and shortcuts" width="210"> | <img src="images/words-chosen-169.png" alt="All colours marked except morado" width="210"> | <img src="images/words-bottom-169.png" alt="Readable tiles and Thèmes croisés" width="210"> |

1. Choose Les couleurs and press **Tout ✓✓**. Tap the lit ✓✓ for *morado* to leave it unmarked or choose ✓ for an earlier review.
2. Choose **Autre groupe** to add another unit or a word type. An individual exception wins even when you select all adjectives. Rétablir restores the original marks in the displayed selection.
3. Check **Aperçu** and choose **Enregistrer**. Undo is available immediately. Reopen the tool later to make new changes.

| Mark | Effect on vocabulary | Scheduled review |
|---|---|---|
| Blank | Keep actual evidence | Usual practice |
| ✓ | At least 60% | After 3 days |
| ✓✓ | 100% | After 30 days by default |

To skip scheduled review for ✓✓, use **Réglages → Apprentissage et rappels → Espacer les révisions → Mettre tous les ✓✓ en pause**. This applies to all double checks. Keep ✓ for words you might forget. A real miss can bring a word back. The switch preserves the due dates and leaves manual practice and natural use in sentences available. The number of immediate checks in an introduction is a separate setting.

## Coverage and review

On a fresh profile, 2,247 distinct word and expression meanings appear across 64 unit or collection groups, 10 word types and four shortcuts. The groups overlap. Personal words join locally. Sentence and rule cards stay separate, as do conjugation grades. A mark applies once per bilingual meaning across all units. It grants no XP or fabricated recall history.

An independent review exposed an exception overwritten by a broader group, a failed undo leaving the view out of sync, and Home offering a finished unit. Rechecks covered the overlapping groups, retry after a storage error and a playable continuation after checking all subject pronouns. The scroll regression reproduced on 1.68.0. After the fix, three consecutive marks beyond row 40 kept the next row in place and another page could load.

Try [R187–190](REVIEW.md#vocabulary-placement--1690) on a phone. Check whether skipping familiar words still leaves enough opportunities to remember the uncertain ones. Revisit the defaults only after observing later recall.

[Full automated results](test-runs/2026-12-27T010033Z-full.md) · [Upgrade and recovery](DELIVERY.md#rumbo--1690)
