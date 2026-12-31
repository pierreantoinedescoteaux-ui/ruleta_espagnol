# Ruleta alongside Speak

## What to learn from the comparison

The learner especially values the generated situations and the ability to raise or lower difficulty. Preserve those qualities in the [engine comparisons](ENGINE-RESEARCH.md#comparison-cases). Ruleta should also choose what to teach next from the curriculum, distinguish missing vocabulary from a missing construction and use prior evidence across activities. The learner’s observations about custom units do not establish what Speak knows about users elsewhere in its app. The Google Translate practice beta is another reference for simple goals, scenario choices and follow-ups. Neither product is a dependency.

## What Speak documents

[Speak's method](https://www.speak.com/) moves from everyday phrases through repetition to conversation. [Speak Tutor](https://help.speak.com/en/articles/11396739-what-is-speak-tutor) answers grammar and vocabulary questions, creates lessons and offers word games. [Free Talk](https://help.speak.com/en/articles/13182402-free-talk-immersive-roleplay) adds situations with hints and corrections.

[Saved lines and words](https://help.speak.com/en/articles/7969167-how-can-i-save-lines-and-words) lets a learner collect useful expressions. [Made For You](https://help.speak.com/en/articles/11565779-what-are-made-for-you-custom-lessons) describes vocabulary and mistake-based practice. Availability can vary by plan. This review used public product documentation. It did not inspect the learner's account or measure learning outcomes.

## Design decision

The learner wants to see related words and grammar together and draw on French. Use a searchable bilingual index, illustrated by short spoken examples and comparisons. Keep recognition quizzes optional and separate from recall-based course progression. Leave the open-ended conversation to Speak. No account linking, scraping or transfer of conversations.

## One concrete routine

1. In Ruleta, compare « ¿Cuándo? » (quand) with « ¿Cuánto? » (combien). Expand the examples and listen.
2. Try the question-word quiz. Cover the screen and ask a new question yourself.
3. In Speak, ask the tutor to roleplay a bus ticket seller. Ask « ¿Cuándo sale el bus? » and « ¿Cuánto cuesta el pasaje? ». Save a correction in Speak.
4. Return to the Lexique to look up the confusing word, then practise the verb without choices on Carte.

## What to test next

Can the learner find a half-remembered form in a few seconds? Can they form a new question without choices the next day? Use this feedback to prioritize better search, more examples, or targeted review.


## Conversation pilot · separate from R225

[Free Talk](https://help.speak.com/en/articles/13182402-free-talk-immersive-roleplay) supports **Create Your Own**. [Custom Courses](https://help.speak.com/en/articles/15176053-what-are-custom-courses) allows a sample preview on Free and Premium. Taking the course lessons requires Premium Plus according to the help page. No public personal learning-path API was identified. No credentials or conversation records are needed for this pilot.

The separate prompt sheet offers a café introduction, changing a plan, telling an unexpected story and a three-part custom course. Browser checks covered copying all four prompts and selecting text when clipboard permission is unavailable. These were clipboard checks. See the [subsequent phone trial](#single-paste-course-trial) for actual generation. Setup time remains unmeasured.

First try the café conversation. Aim for under one minute to start, five minutes speaking, two unexpected follow-ups and a reply improvised without reading. If that works, compare the custom course with another roleplay for setup effort and genuinely new turns. Keep personal notes optional and separate from assessment. Revisit integration only after this comparison.

## Curriculum-aligned trial · 1.82.1

The second portable pilot uses the same schedule as the local oral plan. It assumes a profile without prior evidence. Each date offers a separate roleplay prompt, using that day’s skill IDs and up to two other recently practised skills. Changing dates redistributes the prompts. Course mode groups the same 31 objectives into meeting people, everyday arrangements, sharing experiences and adapting plans. The teaching language for the instructions is English and the roleplay is in Spanish. Treat prior topics as exposure only. The prompt asks for one turn at a time, unexpected follow-ups, a correction and a useful local expression, avoiding isolated vocabulary drills.

The example generated 23 distinct prompts. Chromium checks compared each copied prompt with the selected date and verified a course prompt and an alternative when clipboard access fails. With the network disabled, iPhone-sized WebKit showed the final day and selected text for manual copying. No Speak account, external API or learner data was used. A working prompt sheet cannot confirm that Speak will follow the whole course plan. If the phone trial works, consider an opt-in handoff using actual completed skills, with the learner choosing what to share. Keep conversation time separate and assign no automatic credit.

## Single-paste course trial

The original pilot requested six scenes in one paste. The learner tested this on a phone and shared the outcome on 2026-12-28. The observations below describe this trial. Speak may vary by version and account.

### What happened

- **One unit at a time.** Speak generated the running situation. The course offered **Create next unit**. The initial A1 preview showed three grouped activities and a total of 10 lessons. The first two groups each had Tutor → Vocab Builder → Tutor Q&A. The third added Roleplay as a fourth part. Count parts separately from topics when planning a unit.
- **Difficulty.** The initial introductions were too basic. The generator appeared to ignore the learner’s level and previous work elsewhere in Speak. Tapping **Harder** twice produced a more natural post-run conversation mixing past, present and future. This is a useful starting experiment for this learner. It does not establish a CEFR level or a universal setting.
- **Editing.** A lesson can be made harder or easier after creation. Ask for an extra line, more follow-ups or a different tone, such as smoother, casual, natural or flirty. The learner could add Roleplay to the final lesson.
- **Practice.** Roleplay improvised with varying quality, sometimes for roughly eight exchanges. Speak can use mistakes to create personalized follow-up lessons. This is separate from the level context used to generate a new unit.
- **Possible capacity limit.** Asking for more roleplay displaced extra sentences and vocabulary. About 15 parts per unit is a hypothesis. The screenshot confirms a 10-part example. It does not establish an upper limit or prove what caused the replacement.

### Implications for a future Ruleta handoff

1. Offer one self-contained situation per paste. Include the relevant Ruleta skills, what has already been practised, the intended challenge and tone, and one reason to improvise. Use a simple time contrast, such as what happened on the last run, how it feels today and what to do next weekend. Avoid assuming Speak can read prior progress.
2. For structured review, plan around the recurring three-part format and reserve the final roleplay before adding optional lines. Inspect the preview after edits and check what was displaced. Keep the adjacent unit as a separate request.
3. For spontaneous practice, compare **Free Talk → Create Your Own** with the custom unit’s final Roleplay on the same situation. These are distinct entry points. Compare time to start, genuinely responsive follow-ups and how often familiar material must be repeated. The separate custom scenario route still needs this trial.
4. To investigate the capacity hypothesis, count parts before and after a single addition near 15. Repeat on another disposable unit and record any substitutions. Keep the limit configurable if verified. No automatic credit, account linking or sharing of personal data.
