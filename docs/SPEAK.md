# Ruleta alongside Speak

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

The separate prompt sheet offers a café introduction, changing a plan, telling an unexpected story and a three-part custom course. Browser checks covered copying all four prompts and selecting text when clipboard permission is unavailable. The actual lesson generation, availability in the learner’s account and setup time remain unverified.

First try the café conversation. Aim for under one minute to start, five minutes speaking, two unexpected follow-ups and a reply improvised without reading. If that works, compare the custom course with another roleplay for setup effort and genuinely new turns. Keep personal notes optional and separate from assessment. Revisit integration only after this comparison.

## Curriculum-aligned trial · 1.82.1

The second portable pilot uses the same schedule as the local oral plan. It assumes a profile without prior evidence. Each date offers a separate roleplay prompt, using that day’s skill IDs and up to two other recently practised skills. Changing dates redistributes the prompts. Course mode groups the same 31 objectives into meeting people, everyday arrangements, sharing experiences and adapting plans. The teaching language for the instructions is English and the roleplay is in Spanish. Treat prior topics as exposure only. The prompt asks for one turn at a time, unexpected follow-ups, a correction and a useful local expression, avoiding isolated vocabulary drills.

The example generated 23 distinct prompts. Chromium checks compared each copied prompt with the selected date and verified a course prompt and an alternative when clipboard access fails. With the network disabled, iPhone-sized WebKit showed the final day and selected text for manual copying. No Speak account, external API or learner data was used. A working prompt sheet cannot confirm that Speak will follow the whole course plan. If the phone trial works, consider an opt-in handoff using actual completed skills, with the learner choosing what to share. Keep conversation time separate and assign no automatic credit.

## Single-paste course trial

Use one prompt in Courses → Create a course. The six scenes cover introductions, describing a friend, ordering with a substitution, confirming a changed departure, explaining a new skill and renegotiating plans. Check for six distinct lessons in sequence. Try changing the breakfast order to see if the next turn follows the learner. The separate prompt file passed clipboard and text selection tests with simulated clipboard availability in Chromium and WebKit. Actual course creation, lesson access and response quality remain unverified. No account or progress data is exchanged.
