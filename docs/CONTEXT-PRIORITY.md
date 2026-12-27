# Choosing useful supporting words

A learner who struggles with *rojo* can now meet *rojos* while practising *los tenis de correr*. If the shoes are wrong but the colour is right, the colour gets one use in context. The shoes keep their own result. A wrong agreement such as *rojo* for *rojos* still prompts a correction.

## Where it works

- **Full sentences** first respect topic, study level, difficulty, grammar filters, recent wording and frame rotation. Among the remaining options, a shaky supporting meaning increases a sentence’s chance. The target and words common to every candidate do not influence that choice.
- **Named scenario slots** use the same strength calculation with the existing exclusions for the last draw. **Authored chapters, social exchanges, automatic follow-ups and ordinary Mix dialogues** compare up to three legal draws. The fewest unfamiliar opening words still win. Ties favour a useful contrast in the learner’s permitted lines shared by both sampled paths. The partner’s lines and distractors never steer it. Resume restores the saved draw.
- **Limits** include fixed courses and scripts, single examples, private target frames and visible gaps. No automatic rewriting or out-of-topic substitution. A weak word can appear only when a matching authored example exists. Choosing a scene never guarantees a particular branch.

Each candidate uses its strongest single opportunity. An active miss has weight 5. Otherwise the weight falls from 5 towards 1 as strength rises, with 1 as the baseline. Untaught, resting and retired words add no bonus. Named slots retain their previous lower priority for an unfamiliar optional value. Selection never writes progress.

## What earns credit

The existing context reader matches bilingual meanings. Authored inflected support slots can identify a single surface such as *rojos* without guessing other endings. On a partial correction, only shared meanings independently produced in the actual reply can count. An edited or hinted slot cannot earn simultaneous success. The same meaning counts once per answer. Context is distinct from independent recall, a due-date change, Sprint or a tense grade.

A single omitted or replaced span can preserve other words when the learner saves a typed correction. If two dialogue options could fit, the app avoids assigning that error. Rejected speech drafts, blank input, revealed answers, model-assisted retries and tapped options cannot establish independent production. Broad edits, unsupported forms and ambiguous senses can receive no contextual credit.

## Regression check

Run `node --test tests/context-priority.test.mjs`. The test reads each authored topic, checks every explicit support slot twice, and covers private homonyms, hinting, agreement, expiry of selection preference after placement, renewed wording, a saved seed, omitted dialogue words and scoped social exchanges. Keep these probes when adding new templates.

For a manual check in **Course à pied**, choose **Phrase entière**. On an equipment sentence with a colour, try a different equipment item while keeping the colour as prompted. Check the colour and the equipment separately in **Mes mots**. Repeat on a later turn using a hint for the colour. Its context count should not advance with the hint. A displayed percentage can already be capped or affected by prior mistakes.

### Pronoun check

All ten cards in Les pronoms sujets now match their example sentences. In *Ella se levanta temprano*, credit for *ella* is separate from *levantarse*. In *Él levanta la mano*, the meaning is *levantar*. The reader checks person, pronoun and nearby words for six paired verbs. Avoid inferring a reflexive meaning from every *se* or reading the article in *el café* as *él*. Skipping a subject in a natural Spanish sentence never supplies evidence for a pronoun the learner did not say.
