# What to keep from the four TUTOR experiments

**Decision for the next research build.** Start with Core's saved session and the reviewed Contexts material. Add Horizon's detection of answers shown in other exercises. Keep Continuity's time-aware scheduling as a competing policy until a common test justifies a switch. A learner needs one Continue action and one history. Avoid combining four queues or counting the same success twice.

This independent review concerns [c5310b9](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/tree/c5310b9dfb393a992c44551bda6b48d38699946e/research/TUTOR). Only documentation changed since the review checkout at e4113a4. The comparison uses synthetic profiles. No production code, progress or deployed scores changed. The branch contains four overlapping efforts. Git cannot identify the prompts delivered to individual chats.

## What each contributes

| Effort | Evidence and limitation | Recommendation |
|---|---|---|
| [Core](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/blob/c5310b9/research/TUTOR/CONTINUATION.md) | Saved session, directed practice, targeted repair and return. In the rain exercise, *las botas rojos* calls for color agreement and leaves the other decisions alone. A learner can express preference with *prefiero* without proving *gustar*. Interpretation remains bounded. | Use as the integration reference. Keep the durable attempt sequence. Check the fallback on unknown replies. |
| [Contexts](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/blob/c5310b9/research/TUTOR/contexts/README.md) | 87 reviewed pairs take controlled changed exchanges from 1,199 in 49 topics to 1,286 of 2,520 entries in 63 topics. This includes teaching prerequisites. The 12-turn-per-day cold scenarios actually reached 14 supplementary pairs across three topics in 180 dates. | Already selectable via Core's `play.mjs ... 63 --topics`. Keep the reviewed examples and recognition of equivalent answers. Count the manual work and measure whether people actually encounter the material. |
| [Horizon](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/blob/c5310b9/research/TUTOR/horizon/RESULTS.md) | Detects clues exposed on other cards. In its matched time simulation the typed profile went from 144 to 195 successful changed turns. Persistent difficulty fell from 37 to 35, and from 8 to 5 with little generalization. | Test its clue detection immediately. Keep its scheduling alternative available for head-to-head evaluation. |
| [Continuity](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/blob/c5310b9/research/TUTOR/continuity/RESULTS.md) | Chooses a task that fits the available time. At 105 modeled seconds per day it recorded 79 distinct delayed decisions vs 23 for split practice, while introducing 114 vs 261. Different assumptions can reverse the gain. | Compare its short-session choices, multiple-skill evidence and attempt accounting. Keep a fallback for days when a whole exchange will not fit. |

**Why there is no overall winner yet.** Continuity modeled 3,503 targets and counted distinct decisions. Core and Horizon modeled 2,550 with different policies, budgets and success measures. Even the coverage figures describe different things. Joining both coverage files by all 2,520 identities yielded 1,115 shared entries, 84 Core-only and 595 Continuity-only. For 431 of those 595, removing the new Spanish opening left the same French cue as before. This can help a learner start speaking. A genuinely different use needs separate evidence.

## New independent checks

The [probe](tutor-probes.mjs) replays the **same** 87 pairs with different combinations of existing modules. On day 1 the synthetic learner responds successfully. In one history they see the model for the second situation on day 2 and leave. In the control they never see that model. On day 14 after reload they answer using a valid alternative. A correct paraphrase deserves recall credit. Calling the already shown situation new would overstate the evidence.

| Presentation logic on the same reviewed bank | False new situations after reveal, lower is better | New situations recognized in fresh controls | Correct later recalls after reveal | Immediate unearned credits on two incidental clues |
|---|---:|---:|---:|---:|
| Generic | 87/87 | 87/87 | 87/87 | 2/2 |
| Horizon clue detection alone | 87/87 | 87/87 | 87/87 | 0/2 |
| Contexts presentation alone | 0/87 | 87/87 | 87/87 | 2/2 |
| Both together | **0/87** | **87/87** | **87/87** | **0/2** |

Example of an incidental clue — after reading *el abrigo si hace frío*, the learner immediately sees *Si ___ frío*. The test also showed *los tenis rojos* before asking for *los cuadernos ___*. Both answers had just been given away. The table compares isolated module combinations. The generic variant is a control, and Core with `--topics` already selects Contexts presentation. No claim about error rates in other tasks or people follows.

**Undo failure.** The Contexts helper uses the current log length to name attempts. Answer, undo, save and reload, then retry. Both the day 2 and day 3 responses produced no event. A new explicit ID worked. The Core client already uses an independent sequence. Preserve it across undo and reload, issue a fresh ID for a genuine retry and keep the same ID for duplicate delivery.

## Next integration decision

1. One owner should expose Core + Contexts through the same persistent interface as the baseline. Add the extra clue detector and retest the cases above through actual start, answer, undo, save and resume. Check unfamiliar clues too. Count shown information, successful independent recall and first use in a new context separately.
2. Compare Core, Horizon and Continuity scheduling on that same content, learner histories, response behavior and equal minutes. Include cold starts, fast learners, sustained difficulty, brief sessions, long gaps, explicit review and a changed course order. Keep unseen situations independent of the generator. Remove one change at a time.
3. Choose by successful delayed use per minute **alongside** new knowledge gained, review backlog, unsupported judgments and the weakest profile. Hold back any path that loses an attempt, awards unsupported credit or traps learners in review. A directly requested transfer test checks capability. Only ordinary Continue can demonstrate whether it arrives automatically.
4. Give INTEGRATE the pinned result and a baseline fallback. Let COURSE change the order independently. Do not infer human learning from simulated retention.

## Reproduce

Run from the wave checkout using Node 24 and Python 3 after reviewing the pinned source. These commands work with synthetic examples and need no model, login or learner profile.

```sh
pin=c5310b9dfb393a992c44551bda6b48d38699946e
git fetch --no-tags origin research/TUTOR-transfer-A
directory=$(mktemp -d)
git archive "$pin" research/TUTOR research/scale data js | tar -xf - -C "$directory"
node research/waves/tutor-probes.mjs "$directory" > "$directory/observed.json"
diff -u research/waves/tutor-probes.json "$directory/observed.json"
python3 -B research/waves/tutor-overlap.py "$directory"
```

The [frozen output](tutor-probes.json) includes the failures. Matching it reproduces the diagnosis. A future fix should change the failed rows while preserving the controls. An independent reviewer ran `verify-transfer.sh`, `verify-positions.sh`, `contexts/continue.mjs 12`, the short `horizon/check.sh` suite and `continuity/replay.py --smoke`. The coordinator separately reproduced the probe output byte for byte and computed the overlap from the pinned files. Optional external models were not rerun. The six-month policy figures above come from the experiment reports. A new controlled comparison across all policies is still open.
