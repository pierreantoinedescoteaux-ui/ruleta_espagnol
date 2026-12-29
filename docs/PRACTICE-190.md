# One missed word, another chance

Rumbo 1.90.0 · R244–246 · 29 December 2026

## What to try

From a French prompt for 3:15, answer *Son los tres y cuarto*. Look for *los* in the attempt and *las* in the model. Open **Erreurs → Phrases à compléter**. The first follow-up asks for the missing article in a new time. A contrast asks about *la una*. The matching French cue tells you which time is intended. You can type the word or the complete sentence. Try once with a hint and leave. The item should still be waiting on return.

| Mistake | What to practise | What to preserve |
| --- | --- | --- |
| *Son los tres y cuarto* | Agreement in *son las*, then singular *es la una* | Three and the quarter hour |
| *Son las tres y media* for 3:15 | *Son las cinco y ___* for 5:15, then *Son las cinco menos ___* for 4:45 on another retry | Clock agreement and the hour |
| *Son las tres menos cuarto* for 3:15 | Choose *y* or *menos* using the French time | The hour and its article |
| *El bicicleta* | Try the article for *bicicleta* in context, then a different gender or number | Knowledge of *bicicleta*. An accepted bare noun does not trigger this exercise |
| *Ir a el hospital* | Produce *al* with another destination | The parts of the expression that were right |
| *Para* instead of *por* in an identified cause | Explain a cause and contrast it with a purpose | Other uses of *por* |

**La, las, los** are articles in these noun and clock examples. The same strings can be pronouns. **Por, para, en** and **a** are prepositions. In a time expression *cuarto* means a quarter, and in *el cuarto* it can mean a room. A dictionary lookup based only on spelling can be misleading here.

## What was wrong

In the previous build an answer could be recorded against the whole expression even with a correct number and ending. Scanning a broken clock expression as ordinary prose could also award unrelated vocabulary exposure. The issue extended beyond the underline. This release separates the visible difference, the score for the question, the affected meaning or grammatical frame, and the short follow-up exercise. A question can still count as missed. A localized error does not add a second lapse for the entire expression. Intact, identifiable components can get contextual credit. This does not retroactively change old scores.

The same assessment and practice helpers serve recall, produced gaps, sentences and supported dialogue answers. Placement and constrained rule exercises can send specific errors to this queue too. The immediate retry after repeated misses uses the existing setting where the task supports it. Other corrections can be reviewed in Erreurs. Viewing a solution, using a hint or answering the contrast does not discharge the original item. An independent correct answer to its main exercise does. The follow-up does not manufacture vocabulary cards, XP or a separate proficiency record for every sentence.

## How examples scale

[Variant selection](../js/repair-variants.js) indexes bilingual catalogue examples, additional examples, rule models and constrained constructions locally. It looks for the same form with a compatible meaning and grammatical use. For article retries it keeps the noun. For time prompts it keeps the kind of question, such as telling time or arranging a meeting. The French and Spanish change together. The app remembers rotation in the existing example history. The saved repair contains model text and a bounded miss count, without raw answers or audio. Personal entries are never added to the shared bank.

Run `node scripts/audit-repair-variants.mjs` from the repository root. Each distinct bilingual example is counted once. Each word occurring once in the Spanish line is a possible position. These are opportunities, irrespective of what a learner actually misses.

| Inferred use | Positions | Alternative available | At least two alternatives |
| --- | ---: | ---: | ---: |
| Telling time or setting a meeting | 141 | 141 | 141 |
| Article | 2,325 | 1,646 | 1,225 |
| Preposition | 696 | 692 | 681 |
| Other identified use | 5,589 | 4,235 | 3,562 |
| Unresolved | 9,745 | 0 | 0 |
| **Total** | **18,496** | **6,714** | **5,609** |

At least one position varies in 2,860 of 3,229 pairs. All 63 catalogue topics have at least one such example. That is 36.3% of individual positions. These counts do not establish that every generated question works, that all possible substitutions are correct or that a learner remembers more after a delay.

Run `node scripts/audit-repair-paths.mjs` for a second check that actually submits answers. Swap the first occurrence of each of 13 common article or preposition forms in catalogue entries up to 45 characters long. Of 1,906 synthetic attempts, 1,499 yielded a changed first prompt, 406 retained the original and one produced no prompt. The latter contains *de* twice in *la fiesta de fin de curso*. Add `--fallbacks` to inspect. The audit checks the saved source, target, translation and common agreement errors. It does not replace linguistic review.

Unclear paraphrases, multiple changes and repeated forms can require manual judgement. Exact context remains preferable to a fabricated translation. Only reviewed constructions should be added for new meanings. Keep the two audits separate when enriching the library. First check the bilingual inventory, then test actual mistakes through the scoring path.

## Device and release checks

See [offline instructions](OFFLINE.md) for the browser microphone, keyboard and airplane-mode procedure. A stale language probe could hide another installed Spanish locale. A browser could also report connectivity while speech requests failed. There is now a bounded attempt with an available local recognizer before speech has started. The operating system controls keyboard dictation. Ruleta cannot inspect or install that keyboard service.

Independent review caught incorrect glosses for *las* and *cuarto*, the *agua* exception, missing contraction practice and a transcript with both a digit and a wrong article. Those examples were corrected and retested. A simulated phone exercised a hint, reload, varied article review, contrast and queue removal in Chromium and WebKit. Local installation over 1.89.0 kept the test profile’s 7/30 answers, three-day streak, Silver progress, 260 XP and review dates through offline relaunch. No real learner data was used. On-device dictation remains a physical phone check.
