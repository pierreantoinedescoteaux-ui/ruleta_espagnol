# Frozen before the final test, 2026-12-31

Everything below was fixed on development data only. The commit that adds this file precedes the test run.

**Engine.** Items weighted by `soft` look-ahead, lam .4, family discount .5, 40,000 random subtitle messages, no vosotros forms.
**Interest.** 40% everyday messages + 60% interest, half mined from 17M subtitle lines, half imagined by gemma3:4b from one French phrase.
**Effort.** The shallow table in `build/space.py`. **Budgets** in units of one ordinary new word.

**Sealed until now**
- everyday: the half of Tatoeba French-Spanish messages whose subject hashes to 1
- assistant: MASSIVE scenarios audio, cooking, email, iot, music, play, recommendation, takeaway, weather
- travel: every phrase of the French and English Wikivoyage Spanish phrasebooks. I had seen about 20 of the basic greetings
  while checking the download, and all section titles.

**Baselines.** The Ruleta path as exported from the app (both ways of walking it), the same path starting with the units
closest to the interest, a word-form frequency list, the CEFR lexicon ELELex with grammar added at the corpus pace,
item frequency, and item frequency alternated with the words nearest to the interest.

**Predictions.** General: engine at least 2x the course at 400 units, within 20% of item frequency. Interest: at least 3x
item frequency at 400 units. I expect phrasebook travel to be lowest because of place-specific nouns.

## Second freeze, still before the final test

Reading real output exposed a flaw no score had shown: the phrase "Course à pied" was mined by spelling and returned *curso*,
*piedra* and *pésimo*. Two repairs were tried on development interests at 400 units (first freeze 10.3%).
- Mining with imagined sentences as the query: worse, 8.8%. Those queries are too generic. Rejected.
- Keeping only the half of the mined messages that resembles the imagined ones: 10.7%, but 18.2% instead of 19.6% at 800.
  Adopted, because it removes the wrong-sense failure. The first freeze is reported next to it.
