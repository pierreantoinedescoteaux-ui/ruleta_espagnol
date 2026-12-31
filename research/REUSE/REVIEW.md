# Blinded language check

An independent agent received only an unlabeled packet. No source names, reference answers, scripts, previous findings or report. [Recreate the prompts](blind.py) with `python3 -B research/REUSE/blind.py`. The judgments below are the observed pass, not part of an automated replay. The peer was another model, with no human or learner validation.

The reviewer wrote eight pairs from digits for each unit before seeing that unit's ten proposals. Then they checked a different eight plus two deliberate controls per unit, shuffled together. The same digits recur across units, the tasks differ, and this is one pass. Times are intervals reported by the agent using the UTC clock with one-second resolution. They exclude setup, communication and human approval. No time saving or reliable throughput can be estimated.

| Unit | From digits | Checking proposals including corrections | Findings |
|---|---|---|---|
| Kilometres | 8 pairs, 4 agent seconds | 10 rows, 3 agent seconds | Accepted all 8 generated rows including 4 French spelling variants. Repaired km3 and km5. |
| Minutes | 8 pairs, 3 agent seconds | 10 rows, 3 agent seconds | Accepted all 8 generated rows including 4 spelling variants. Repaired min8 and min9. |

- For 51, *cincuenta y uno kilómetros* needs *cincuenta y un kilómetros*. The same repair applies to minutes and French also needs *cinquante-et-une minutes*. The controls deliberately use the default spellout.
- For 64, both languages said 63. An apparently aligned translation still changes the quantity. Require *sesenta y cuatro* and *soixante-quatre*. Check the input number, unit and both languages.
- Check the same work against [the independently written pairs](author.json) in the `author` split. ICU and num2words each reproduced all 16 without correction after the respective adapters. The local extension could assemble 2/8 for each unit. The existing measure lookup covers none of these 16. The 16 proposals in the blinded review are **different** from these 16 authored references. Some reviewed counts recur in the main comparisons. Never add these observations as independent samples.
- The manual task wrote both sides. The draft route still needs two genders and singular and plural surfaces per unit, a review of every proposed quantity, registration of the resulting senses and decisions about frequency and situation. The second unit took one data record with six fields and no new number rules. The dialogue check additionally needed a plural-only slot for arepas. A single-item order cannot use that frame. Human setup, integration, correction and release cost remain unknown.

## Other findings

| Packet rows | Reviewer finding and resulting check |
|---|---|
| A–B | *Se prueba* and *me probé* convey trying on clothing. The French *elle* loses the customer's role in isolation. A pronoun is insufficient evidence of the role. |
| C–D | Current *se rio* and traditional *se rió* communicate the same past event. Score current written form separately. Verbecc misses the spelling target alone. |
| E–G | *Voy en metro* can imply an immediate plan or a habit. Retain the original positive label, report the ambiguity and test *Voy en metro todos los días*. *Para mí, dos* selects a quantity without producing *prefiero*. *Prefiere* fails first person even with Colombian *usted*. |
| H–J | A negated intention does not affirm a plan. A brother receiving a shirt is a beneficiary. *El vino* can be a noun. The new [challenge](challenge.json) tests two uses of *vino* in one statement and a self-correction from blue to red. |

The reviewer suggested *septante et une minutes*. That is a legitimate regional alternative. The export tests French for France only. These fixtures do not define a rejection policy for other varieties. Atypical amounts such as 500 arepas exercise agreement, without implying likely everyday orders.
