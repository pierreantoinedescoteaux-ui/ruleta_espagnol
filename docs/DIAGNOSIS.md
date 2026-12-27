# Which part needs practice?

## What to try

In **Poser des questions**, use the sentence for *cuándo*. For **Quand reviens-tu à Cali ?**, try each response on a separate turn.

| Answer | What should change |
|---|---|
| ¿Cuándo llegas a Cali? | Keep the question word correct. Review the meaning of *volver*. Compare it with *llegar* under Mots → Autres options → Mots proches. Preserve both conjugation scores. |
| Cuando llegas a Cali | Show the accent in the model and highlight only *llegas → vuelves*. Omitted stress earns no penalty and no extra independent recall. |
| ¿Cuándo regresas a Cali? | Accept the reviewed sentence alternative. Keep the two verbs out of the mix-up list. |
| ¿Cuándo vuelvo a Cali? | Keep the word *cuándo* correct. Offer the *tú* conjugation of *volver* for review. |
| Cuándo a Cali | If the missing piece was the meaning, change **Conjugaison** to **Sens du verbe** before continuing. Only the verb meaning should enter review. |

A second route is **J’ouvre la porte** in the vocabulary examples for *abrir*. Enter *Abres la puerta*. Practice the first-person present of *abrir*. Enter *Cierro la puerta* on another turn. Compare *abrir* and *cerrar* without losing conjugation credit.

## What changed

The 1.69.0 grader already identified a same-person, same-tense swap in the Cali sentence. It discarded the resulting practice pair because the two infinitives looked too different. It also created a separate repair for *Cuando* when the answer contained another error. On the *abrir* card, an inflected answer lacked an explicit form slot and the app could only offer a general comparison.

1. Look up an inflected example against the intended infinitive’s verified paradigm. Exactly one matching tense and person can supply the missing slot. A derived slot alone earns no successful conjugation. On the release catalog checked here, 150 verb cards yielded 163 example prompts. Of the 97 prompts using an inflected surface, 95 resolve uniquely. *Quedamos* and *probamos* can be present or past and remain unassigned without more information.
2. Keep credit per target. A different form of the same verb can trigger conjugation review. A different verb in the same slot can trigger a meaning review. A reviewed synonym or ambiguous match cannot create a real contrast. A local hint prevents a second penalty for the corresponding form. A shifted sentence followed by **Je ne savais pas** cannot assign a separate miss to every displaced token.
3. For form corrections with a known meaning, offer **Sens du verbe** in the shared correction menu. Sentence exercises, typed full examples in recall and dialogue comparisons share the same decision. A lookup, guided answer or speech draft supplies no independent success.
4. Keep real substitutions in the existing local review list, including dissimilar spellings for verbs, numbers or same-category nouns, adjectives and adverbs. The spelling rule still governs automatic suggestions. Check the bilingual identities, competing meanings, active filters and resting targets again on use. The pair stores two existing keys, no transcript. It retires after three independent productions in either word or sentence practice. The contrasting word receives no invented mistake.

## Limits and verification

This is a rule-based diagnosis of recognized, aligned parts. A paraphrase, a new construction or an ambiguous tense may still need comparison. A missing supporting verb alone cannot establish why it was omitted. The selector lets the learner clarify. Direct formal conjugation drills, open-ended conversation and verb vocabulary are distinct tasks.

[Automated regressions](../tests/diagnosis.test.mjs) exercise both sides of the distinction, missing accents, ambiguous shifts, directed pairs, filtering through the existing review engine and backup. [Mobile checks](../scripts/smoke.py) include the real full-sentence controls. A separate 320 × 720 Chromium run covered the omission, accented contrast, wrong form, wrong meaning and standalone recall. Real speech errors and later retention require learner observation.

## On a small screen

| Choose what you forgot | Compare the two verbs |
|---|---|
| <img src="images/diagnosis-0-170.png" alt="Sens du verbe selected for a missing verb" width="230"> | <img src="images/diagnosis-1-170.png" alt="Only llegas and vuelves highlighted" width="230"> |
