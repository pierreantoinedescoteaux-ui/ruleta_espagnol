# Learning controls · 1.71.0

**1.74 change.** [Pace and grammar](GRAMMAR-PATH.md) keeps the presets and accepts any ordered pair in 5-point steps from 30% to 95%. The same controls appear during practice. Choose automatic support, guided choices or recall and optionally turn off mini-dialogues. Manual pace or guided support suppresses automatic mini-dialogues while preserving the preference.

**1.73 change.** The old placement screenshot below predates [one-button placement](ONE-CONTROL.md). Tap the same circle or Tout to reach ✓, ✓✓, ∞, then reset. Existing scores, spacing and individual exceptions carry over.

## Plan

1. Put the learning decisions in one collapsible section shared by Réglages and the in-lesson menu. Offer three starting mixes, a summary, individual edits and a reversible reset. Preserve the learner’s placement choices when switching mix.
2. Connect settings to word lessons, verb meanings, guided units and adaptive review. Keep automatic suggestions distinct from a deliberate retry. Respect deadlines, earned progress, private words and existing lesson boundaries.
3. Test a default profile, custom extremes, interrupted lessons, invalid backups and offline upgrade. Inspect the narrow phone layout, get an independent review and fix findings before the full release checks.

No learner input is required. A reminder interval is a scheduling preference. It cannot establish long-term retention.

## Where to tap

**Réglages → Apprentissage et rappels** is also in the menu during practice. Changes are saved on this device. Choose **Découvrir** for more new material, **Équilibré** for the earlier mix, or **Consolider** for more practice after errors. Tune individual controls below. **Sur mesure** means your mix differs from all three. The current batch keeps its assigned words. Future selections use the new settings.

| Choose the rhythm | Space successful recalls | Retire all subject pronouns |
|---|---|---|
| <img src="images/learning-171.png" alt="Settings with five folded sections" width="230"> | <img src="images/double-171.png" alt="Doubling intervals and check mark delays" width="230"> | <img src="images/retire-171.png" alt="Ten subject pronouns selected in a draft" width="230"> |

**Annuler** reverses the last learning preference change before a reload. **Rétablir les réglages** restores the defaults for this panel. Both preserve individual marks, learned forms, scores, session length, audio and goals. Switching mix changes only the seven fields below. In particular, switching to Équilibré preserves any custom spacing and check mark delays.

| Decision | Découvrir | Équilibré | Consolider |
|---|---:|---:|---:|
| Persistent difficulties given priority in four Mots slots | 0 | 1 | 2 |
| Attempts without success before putting a word aside in Mots | 1 | 2 | 3 |
| Time a blocked tier can give way to another in Mots | 30 min | 10 min | 10 min |
| Target intervening prompts before a retry | 3 | 2 | 1 |
| Give a strong eligible item priority during review | Off | Every 5 | Every 5 |
| Guided review share before adaptation | 10% | 25% | 50% |
| Minimum share ready for recall before adding new material in adaptive review | 40% | 60% | 80% |

- **Nouveautés et révisions** prioritizes mistakes by default. Choose **Retard** to put older due entries first. This affects dated word queues and Réviser mes verbes. A retention slot can only use an eligible item. A short collection can have fewer or more repairs when there are no alternatives. An explicit retry remains available.
- **Après une erreur** changes the in-lesson break and the retry distance in word lessons, adaptive vocabulary and unit exercises. Exercise chains, manual lists and short sessions constrain spacing. **Retour aux choix** controls a separate decision about showing options again.
- **Rappels à la découverte** controls immediate independent productions. Defaults for new, ✓ and ✓✓ are 2, 1 and 0. A later reminder is independent of this setting.
- **Espacer les révisions** controls word schedules, including verb meanings. A ✓ starts at a minimum of 60% with a default three-day delay. A ✓✓ sets 100% with a default 30-day delay. Adjust the two delays separately. The global ✓✓ pause is reversible. Delay changes apply to future placements and responses. The longest applicable delay wins, including a fluency pause after three unassisted productions and at least seven days after both three isolated and three contextual productions.
- **Passage au rappel et aux phrases** covers guided stage thresholds, adapting pace, switching back from recall to choices and introducing sentence challenges. Conjugation scheduling, timed Sprint rules, formal mastery criteria and XP remain separate.

## Keep easy words out of automatic practice

**Lexique → Indiquer mes acquis → Les pronoms sujets → Tout ∞** marks all displayed meanings mastered with no scheduled recall. Tap an exception to undo that choice or set it to ✓. Preview, save or undo. The same action is available for a selection in **Mes mots**. Filter **Mes coches → ∞ Sans rappel** to find individually retired words. A status line also indicates when a general policy has paused a word. The mark belongs to one Spanish–French meaning across units. A verb meaning never promotes a conjugation.

**Doubler** schedules 1, 2, 4, 8, 16, 32, 64, 128 and then 256 days. The last interval repeats. It extends the original five scoring levels without changing what those levels mean. A pre-upgrade level carries into the interval calculation, so a level-five word advances to 32 days on a due success. **Arrêter les rappels après** can pause automatically after 3, 5 or 8 consecutive successful due recalls. This is optional and independent from doubling. The new run counter starts without inferring unrecorded history. Same-session retries, choices and hints cannot advance it. Real misses or requesting help reopen practice. Ordinary sentence use remains possible. A learner can deliberately revisit an exhausted collection.

The app stores no permanent ban. Personal difficulty depends on actual performance. Common words, even pronouns, can have unfamiliar uses. A difficulty or frequency label alone cannot safely hide a meaning.

## Checks and limitations

[Automated examples](../tests/learning-controls.test.mjs) and the mobile flow **learning_controls** cover both settings locations, all mixes, undo, invalid values, recovery from a failed write, late versus early answers, cross-unit rotation, pauses, individual exceptions and reload. The example is **Quand reviens-tu à Cali ? → ¿Cuándo llegas a Cali?**. On a blank profile the correct unaided target *cuándo* moves from 0 to 80, *volver* records one meaning error and both conjugation histories remain unchanged. This score describes the current evidence. It cannot predict the chance of remembering tomorrow. A hint or an uncertain alignment cannot generate the same independent credit.

The independent review reproduced an early placement being counted as a scheduled success, a verb priority setting without an effective date, a stale library view and a downgrade hazard in a draft storage field. The fixes check the prior effective date, supply the relevant verb deadline, refresh open lists after quick changes and represent ∞ in the existing placement deadline. A round trip through the previous validator preserved the tested prior recall and the retired status. Verify later retention and comfort on the actual device.

## Why two earlier tests were revised

- The older library check expected a correct response immediately after ✓✓ to delete the chosen placement deadline. That would make a correct answer shorten a requested 30-day break. The current test requires the original deadline to survive the early success and unrelated undo, the new unassisted production to remain recorded, and the estimate to clear when the real scheduled test is completed. A miss still reopens the word.
- The conjugation check assigned the two historical successes and the later miss using the live millisecond clock inside a synchronous test. In 48 of 65 reproductions the times tied and the later miss was indistinguishable from a prior success. The fixture now dates the older forms to match the prior practice days and verifies that the later attempt has a newer timestamp. The expected family score on the isolated miss is still 94. All 65 repeated runs with distinct timestamps passed. The app’s rule for truly simultaneous historical records is unchanged.
