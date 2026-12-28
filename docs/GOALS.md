# Mon objectif · 1.61

[Open the goal sheet](https://pierreantoinedescoteaux-ui.github.io/ruleta_espagnol/#objectif) · [Review R165–168](REVIEW.md#daily-goals--1610) · [Checks](TEST-STATUS.md)

Tap the slim bar above the lesson, or open **Réglages → Pratique → Mon objectif**. Choose one daily target and tap **Enregistrer**. The bar shows today's progress, and the flame shows consecutive goal days. Tap the bar again to practise toward your goal. The main lesson button still resumes your regular path.

| Mots | Niveau |
|---|---|
| <img src="images/daily-words.png" alt="Set a daily word target and choose themes" width="245"> | <img src="images/daily-level.png" alt="Choose a target level and a date to see the daily pace" width="245"> |

## What counts

| Mode | Daily target | Try it |
|---|---|---|
| Réponses | Number of submitted answers on the existing practice counter, including reviews. Upgrading retains this setting. | Set a short target, finish an exercise and check the bar again. |
| Mots | The first successful unassisted quiz or recall of each individual bilingual meaning. | Choose 20 and select **Les couleurs**. A fresh profile has 13 words there. Add **Émotions** to widen the selection. |
| Niveau | First independent completion of each course objective from A1 through the chosen band, including self-assessed answers. | Pick A2 and a date, save and reopen **Faire un défi**. Check progress before and after help or a repeat. |

**Words.** Leave all themes selected or check several. The same word can count from another exercise when it belongs to your selection. Two meanings have different identities. Seeing a word, ticking it as familiar, repeating it or answering an entire fixed phrase earns no new-word credit by itself. A first correct answer is a milestone. Long-term proficiency still uses spaced review. Existing evidence of prior success is respected without inventing a learning date for older saves.

A limited selection caps today's quota to today's qualifying words plus those still available. If there are only three more to learn, you can finish with those three. If the selection is exhausted, choose another theme. A completed list does not earn a free day tomorrow.

**Pace.** The course has 26 A1 objectives, another 25 at A2 and 10 in the B1 preview. Two situations for one objective count once. The pace uses the number unfinished at the start of the day, divided by the number of local dates left including today and the deadline, rounded up. With 15 left and 10 days, aim for 2 today. The quota holds steady as you progress. It changes the following morning to account for work completed or missed. Extend an expired deadline to continue pacing. This estimates progress through Ruleta, not CEFR certification.

**Streak.** One day can be earned at most once across all modes. Only qualifying work earns it. Changing the goal or manually placing a word does not. Previous wins stay recorded even if you raise today's quota. Missing a day breaks the streak. Local days handle daylight saving changes.

## Phone access

The goal and its progress stay in this browser's local profile, including offline. After installing or updating, long-press the app icon and look for **Mon objectif**. Availability of [web app shortcuts](https://web.dev/articles/web-apps/shortcuts) depends on the launcher. The shortcut opens the same in-app widget. A [live Android widget](https://developer.android.com/develop/ui/views/appwidgets) would also require Android app code and a way to share these local progress records. No external sync is active.

## Trip planner · R225 · Discovery

Initial options discussed before the prototype. See the local draft below for current behavior. The installed release remains unchanged.

- Choose a date, available study days and a scope. Reuse the map, level objectives and existing mastery evidence, skipping prior wins and counting shared skills once. Estimate available sessions first. Reserve time for spaced checks. Flag unachievable targets before saving.
- Give today one action and a dated weekly outcome. Show the original cumulative target and actual work against it, plus a separate forecast based on recent completed study days. Avoid false precision at cold start. Replan future work after a miss without silently moving deadlines, inflating streaks or changing proficiency. Keep edits explicit and reversible.
- Example week with fictional progress. Practise questions, prices, times and transport in Ruleta. On Friday buy a ticket and handle an unexpected change in Spanish. [Speak custom courses](https://help.speak.com/en/articles/15176053-what-are-custom-courses) can supply optional speaking tasks. No documented public personal-progress API or verified exhaustive Spanish unit list was found. Use the learner’s course outline if offered, with no inferred credit for unseen lessons.
- Verify early completion, uneven scope, missed days, partial weeks, impossible dates, review-only work, late rechecks, course updates, device-local days and offline restart. Compare the preview with actual mobile flows and an independent learner before shipping.

### Questions for the learner

1. **What’s the trip date, and what would you love to do comfortably in Spanish by then?** Two or three real situations would help. A target level or specific units also work.
2. **How much time should the plan assume?** Give me minutes per day, days per week, and whether that includes Speak.
3. **What should count as mastered?** A medal, unaided recall on a later day, or handling a new situation? I’d use later recall for words and a new situation for conversations.
4. **Where should the plan live?** I’d open it from the existing goal bar, with Today and a weekly timeline. Would you also want a calendar or markers on the map?
5. **If you fall behind, what should give?** Keep the date and trim optional work, increase daily practice, or move the finish date? I’d protect your daily time and show the trade-off before changing anything.
6. **How should Speak fit in?** Optional speaking prompts, a combined schedule based on your Speak course screenshots, or Ruleta only?

### Responses received · local working draft

The learner wants spontaneous conversation beyond basic transactions. Use a deadline and derive the daily effort, with an editable estimate. Show the goal, deadline, progress and pace in at most three lines on the existing bar. A missed day recalculates the estimate, which can stay the same when rounded to whole challenges. Keep scope and deadline unless explicitly edited. Redistribute the schedule when the date changes. Use short transfer checks, delayed recall and approximately 70% mastery. Permit personal milestone notes and optional checkoffs. Keep Speak separate until the pilot is validated. No date, private notes or external account data in the public defaults.

Draft plan
1. Reuse paired objectives and local evidence. Derive a fixed cumulative schedule, a live catch-up target, estimated minutes and feasible review dates. Preview edits without mutating the saved plan.
2. Add an opt-in Plan alongside current goals. Surface the next step on Home. Run short checks through existing task correction and save personal notes separately from evidence.
3. Test the calendar, missed days, changing dates, assistance, repeated prompts, imports, mobile layouts and offline use. Independently review the local draft. Keep the discovery interview open pending confirmation.


### Local prototype · 1.82.0

Open **Mon objectif → Plan**. The deadline is the last practice day, inclusive. Choose the conversation sections or add listening, reading and writing. Check **Calendrier et étapes** to compare the next tasks with the original cumulative milestones. A new date or scope rebuilds future work from the successes already recorded. Changing minutes or a note keeps any deficit visible. One challenge per active day is the minimum, so a long plan can finish early. The draft assumes daily availability. Estimates use five editable minutes per successful challenge. Misses and free conversation can take extra time.

The conversation preset uses 21 existing paired A1–A2 objectives. Try each independently and succeed on a different prompt at least two local calendar days later for 15 of them, rounding 70% up. These are contextual checks, including self-assessed production. They cannot certify a CEFR level or real-time fluency. **Mini-bilan** offers up to three eligible rechecks. If today's challenges already cover that exact list, the primary button handles them. Revealing a model blocks same-day credit for that task. One note and optional checkoff per section stay separate from assessment. Other goal modes retain the saved plan.

The independent review identified two risks. Rechecking the daily quota after each answer could extend a short session unexpectedly. A learner could also back out after seeing an answer and reuse it. [Plan regressions](../tests/trip-plan.test.mjs) check daily limits, delayed prompts, imports, missed days and infeasible deadlines. The mobile flow covers a small screen, editing, switching goals, notes, assistance and a mini-bilan. In a separate iPhone-sized WebKit check, simulated offline navigation failed inside Playwright. With the origin server shut down instead, a fresh tab recovered the plan, restored a note and opened the first challenge. Physical device behavior still needs verification.

## Oral plan · Local draft 1.82.1

**Correction to the estimate.** The previous 5–10 minutes covered 21 speaking or interaction objectives and 15 delayed checks at a guessed five minutes each. That left out listening and any other lessons needed to learn the material. Five minutes remains an editable planning assumption. It covers one attempt, feedback and a follow-up in a new context. It is not measured from the learner’s history. The app cannot forecast total hours to a language level.

A new plan selects those 21 objectives and ten listening goals, interleaved by topic across A1 and A2. With no prior evidence, 31 first successes plus 22 delayed checks give 53 short sessions. A 23-practice-day example starts with seven days of three and then sixteen days of two if all attempts succeed. Existing four-section plans retain the original 36 steps. Optional reading and writing can expand the selection to 51 goals. Only a full selection carries the broader Parcours A2 label. No completion certifies a CEFR level.

- Home shows the deadline in day/month format, target, inclusive study days remaining, credit, sessions left today, estimated minutes, pace and optional conversation time. The end date is the final study day. Use the day before departure if travel day is excluded.
- **Reprendre** starts scheduled work while available. Leaving, editing, switching goals and completing the day recalculate the action without overwriting the regular path bookmark.
- **Rythme et validation** allows 1–60 minutes per session and 0–120 minutes of separate conversation per day. Zero hides the extra line. The optional time has no effect on credit or streaks. The rest of the map, retries and open-ended conversation remain outside guided minutes.
- The review on isolated mobile profiles reproduced a listening shortcut. Previously reading a transcript and backing out before submission allowed a fresh answer on return. A reveal is now saved immediately. The regression leaves after reading, reloads, checks zero credit and confirms the next independent task changed. Also check audio access on the phone. If a local voice is missing, the transcript is help.

## Daily calendar · Local preview 1.84.0

[Review R227–229](REVIEW.md#daily-calendar--local-preview-1840) · [Calendar checks](../tests/plan-days.test.mjs)

With **Plan** active, Home names the next lesson. Tap the goal bar to see today’s assignments and any catch-up included in the session. Expand **À rattraper** for the full backlog. For example, if two lessons are due today and two are late, a three-lesson session can include both due lessons and one older lesson. The other late lesson stays visible. Select a ready lesson to start it directly. Open **Calendrier** and tap a date to see its original program, changes and practice.

| Mark | Meaning |
|---|---|
| 1/3 | One of three assignments has earned credit so far. |
| Gold star | All lessons assigned to that date have earned credit, including early or late work. |
| Teal outline | At least one answer recorded on that local date, including a mistake. Opening an exercise or revealing the answer alone does nothing. |
| Flame on Home in Plan | Consecutive practice days through today or yesterday. Other goal types retain their own target streak. |

Do Tuesday’s work on Monday and Tuesday can have a star without a ring. Tuesday opens on the normal path if the day is already won. No session is required for that star. An answer on Tuesday can still extend the practice streak. Make up a Wednesday lesson on Friday and the calendar records Friday as the practice day and Wednesday as the assignment. A missed retry does not erase a previously earned star. The separate progress measure can still detect a need to review.

At the end of a successful daily batch, **Résultats** reveals a star with reduced-motion support. Expand the score for the individual outcomes. The main button offers catch-up, an eligible next challenge, or the regular path. **Pratique libre** reveals Mots, Verbes and Parler. **Arrêter ici** leaves the regular path available on Home.

### Timing and history

- Credit requires a new independent success, including a self-assessed spoken success. Each success can fill one assignment. The two-day spacing for a delayed check still applies. A different eligible check may count toward the 70% confirmation target. When a blocked prompt is replaced, the initial title stays visible.
- Editing the deadline or included sections rebuilds remaining work. Keep past assignments and an already completed today. Previously assigned future dates may change, including work done ahead. A note or minutes change preserves the current schedule.
- Older plans stored cumulative milestones. The first qualifying success creates the detailed schedule from available evidence. Do not reconstruct a history that was never recorded. Planned situations have names and attempt counts. Other practice appears as daily answer counts. No response text is needed for the calendar.
- Local independent review caught a confusing **Reprendre** on a fresh start, hidden catch-up after making progress elsewhere, and a lost same-day star when extending the deadline. Retesting verified the corrected states after reopening. A targeted test also caught a substitute prompt earning credit on a future day while leaving today open. The current rule swaps the blocked and replacement assignments and credits only the one achieved.
- With the origin stopped, an iPhone-sized WebKit profile completed the 31 December and 1 January sessions on 31 December. Reopening on 1 January showed a star, no practice outline and the regular path. Reopening on 2 January showed a new scheduled lesson and zero practice streak after skipping 1 January. This was a simulated clock on desktop WebKit. Check the installed app on a physical phone separately.
