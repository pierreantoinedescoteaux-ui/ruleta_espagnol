# How Ruleta turns Spanish words into practice

**[Required expression review](WORD-SENSES.md#import-and-editing) · 1.97.0 candidate.** Draft links from the bilingual input, review each meaning and decide whether the phrase is fixed before compiling an import.

**[Review existing exercises first · 1.73](LEXICAL-REUSE.md)** separates 24 grammar answers and three reviewed forms from the previous 35 gaps. One new verb and four contrasting uses are playable. A local queue ranks possible B1 work without activating it.

**[Standalone meanings · 1.72.0](LEXICAL-LIFT.md)** made 104 of the 139 gaps below playable, including 68 verbs. The new candidate script expedites dictionary lookup and keeps the final meaning choice explicit. Start the next vocabulary pass with 29 frequent B1 gaps.

## Prior feasibility check

**1.71.0 · read-only feasibility check.** Prioritize the missing standalone verb meanings inside existing expressions. Use the original [A1–A2 and B1 samples](CONVERSATION-BRIDGE.md#coverage-measured-on-the-same-sample). The app exercises all 547 distinct simple A1–A2 spellings in the Cervantes sample and has two situations for each of 51 tracked objectives. A spelling match can still miss the intended sense. The separate ELELex frequency check has 139 of 708 early spellings without a standalone catalogue target. This is a practical expansion list. No single inventory guarantees a level.

| Check on the 1.70 catalogue, unchanged in 1.71 | Result |
|---|---:|
| Of the 139 gaps, a full token inside another target | 127 |
| Of the 139 gaps, a qualifying main verb tag in ELELex | 71 |
| Of those 71, the existing verb resolver supplies forms | 70 |
| Of those 71, one or more Spanish verb entries in the bilingual dictionary | 67 |
| Of those 71, two or more dictionary rows | 25 |
| Of those 71, used as the first word in a longer Spanish target | 52 |
| Of those 52, a dictionary verb entry | 51 |
| Of those 52, a simple French prefix also agrees | 31 |

These checks overlap. The last 31 are potential matches only. The French cue for *contar una historia* points to *raconter* instead of *compter*. The same rule cannot extract *jouer de* from a dictionary gloss about playing an instrument for *tocar la guitarra*. Treat *echar de menos* as a unit. *Sentarse* does not establish the same meaning as *sentar*. A resolver with forms still needs an appropriate French cue.

### Proposed next batch

1. Reuse [metadata export](../scripts/metadata.mjs), [early coverage](../scripts/early-coverage.py), the bilingual dictionary, [verb resolver](../js/verb-roster.js), [meaning links](MEANING-MAP.md) and [import tracing](../scripts/import-trace.mjs). Build one list outside the app with the existing target, French cue, paired example, unit, possible standalone senses and whether a prior bilingual key already exists.
2. Pre-fill obvious matches. Separate one independent word from an idiom or a required reflexive form. Flag ambiguous, inflected, grammatical, regional and proper-name entries. Review every proposed standalone sense before activation. Keep already-earned word history separate from any newly taught sense.
3. Check the first 31 candidates and a sample of the rejected ones. Compare the time and edits per approved meaning with a small comparable group using the current workflow. Verify that alternatives do not grant credit to unrelated senses. Measure failures in real prompts, duplicate keys, review, save, restore and next-lesson selection. Use the 41 frequent B1 gaps as an unseen check. Extend only if work per accepted meaning falls without raising errors. Repeated bad proposals justify a targeted matching rule. Isolated cases are cheaper to review directly.
4. Keep dialogue approval separate. A vocabulary entry can support word and recall exercises while a sentence still needs checks for the exact sense, register, role and agreement. A new general translator or a full language graph is unnecessary for this test.

**Reproduction.** Run the metadata export outside the repo. Take the difference between the ELELex candidate set and the standalone set in early-coverage.py with cutoff 20. On that difference, select VM rows with at least 20 combined A1 and A2 document hits on that row. Deduplicate spellings. Count truthy resolveVerb results and exact Spanish headwords with pos Verbe in dictionary.jsonl. Find active.jsonl entries beginning with the infinitive followed by a space. For the final row split each French dictionary string on comma, slash or semicolon, trim, lowercase and require a nonempty segment followed by a space at the start of a lowercase French target. The exercise measures possible reuse. No candidate has been published by this check.

**[1.70.0 · Everyday conversation and replay instructions](CONVERSATION-BRIDGE.md#reproduce-the-comparison)**

| Scripted comparison | Language review | Playable result |
|---|---|---|
| Compare identical Cervantes and ELELex samples before and after the batch | Pick high-value senses and phrase frames by situation, check articles, French cues and alternate examples | 108 study targets in nine existing units, with 147 bilingual examples |
| Compare prior bilingual IDs and replay each target after saving | Separate standalone replies from negation and idioms from literal terms | Two prior support entries retain their history, 106 additional entries in Mes acquis |

[Review the sample sizes and remaining gaps](CONVERSATION-BRIDGE.md#coverage-measured-on-the-same-sample). Reference matches and app additions count different things.

**[1.55.0 preview · category-first selection](CATEGORY-WAVE.md)**

| Scripted retrieval | Language review | Playable result |
|---|---|---|
| Group existing dictionary senses by topic and rank with subtitle and textbook usage | Resolve exact French meanings and write paired examples | 162 new cards in twelve books plus eight existing cards in one more book |
| Match eligible feeling nouns to their article-free Spanish forms | Verify the template and French partitive for every noun | 14 options for the same question, up from four |

Frequency is a way to order suggestions. Only reviewed examples and slots reach the lesson.

**[Full offline discovery index](DISCOVERY.md)** · Query existing words, candidate concepts and additional contexts before starting a new import.

**[1.54.0 live · from a dictionary link to three activities](MEANING-MAP.md)** · Compare category proposals, bilingual ranking and the exact limits on dialogue use.

**[1.53.0 trial · two lessons from the research](BRONZE-GOALS.md#study-imports)** · [How meanings and alternatives connect](#linked-meanings-in-practice)

**[Can translation models distinguish close meanings?](CONCEPT-PILOT.md)** · Separate experiment using 1,000 existing cards from the 1.53.0 trial. The counts below cover the earlier import.

**23 December 2026 · Offline test on Ritmo 1.51.0**
[Decision and comparison](#is-automation-worth-keeping) · [Results](#what-improved) · [Where words stopped](#where-words-stopped) · [What the app stores](#what-the-app-stores) · [Repeat the test](WORD-REPLAY.md)

**One decision changed the result.** We used to require a complete bilingual example before testing even the simplest exercise. Checking basic practice separately uncovered **1,603 additional candidates**. Their French prompts still need review. No experimental material went to phones.

We started with the same 5,000 distinct Spanish spellings as the [previous trial](SCALE-TRIAL.md), attempting one meaning per spelling. The [released course](MEANING-COUNTS.md) has 2,040 playable cards. Those counts describe different collections.

![Seven steps from source data to language review. Circles are sources, squares are scripts, diamonds are AI and triangles are review.](word-route.svg)

For example, *gato* can mean *chat* or *cric*. A dictionary can supply both. A translator can help with the sentence about a wheel, though two local models chose the animal in our test. The lesson still needs a clear clue that the learner should say *cric*. We keep the animal and the tool separate, including their progress.

<details>
<summary>Which tools do what?</summary>

| Source or tool | What we use it for | Where it can fail |
|---|---|---|
| ELELex and Ruleta’s catalog | Choose frequent Spanish words from the A1–B1 bands, excluding existing standalone targets. | Frequency cannot certify a learner’s level. PCIC learning objectives are a separate [coverage check](COMPETENCIES.md). |
| Kaikki / Wiktionnaire, Apertium | Find Spanish–French translations, word class, noun gender and alternate readings. | A short translation can hide several meanings. |
| Spanish MCR, French WOLF and Princeton WordNet | Link concepts across languages and follow parent categories. | A broad category like *object* tells us little about the lesson. |
| FreeDict in both directions, added this round | Check translations within a word class, read Spanish subject labels and look back from the French prompt. | It can share Wiktionary sources with Kaikki. Agreement can repeat the same error. |
| MUSE in both directions, added this round | Find additional evidence for a word pair. | No reliable sense or grammatical role. Two directions count once. |
| Tatoeba | Find credited Spanish examples and directly linked French translations. | The sentence may teach the other meaning or contain unfamiliar words. |
| Simplemma and matching scripts | Recognize inflected French words, check the target span, supporting words, duplicates and competing translations. | A correct paraphrase may use different wording. |
| Local OPUS-MT Spanish → French | Suggest French headings, translate missing examples and check which Spanish word supports the French wording. | A fluent translation can teach the wrong sense. |
| Ruleta’s lessons, compiler, notebook, review and backup code | Check lesson links, exercise availability, stable identities and save restoration offline. | Successful loading says nothing about whether the prompt teaches well. |
| Language review | Read the pair in both directions, check the example, lesson fit and reuse rights, then edit or hold. | Still the main cost we need to measure. |

The [previous model comparison](SCALE-TRIAL.md#does-a-stronger-model-understand-the-intended-sense) tried NLLB and MyMemory on 24 examples. Neither processed this batch. Google Translate and DeepL were not used. The local model handled bulk translation. No hosted API or per-word chat request was needed.

</details>

## What improved

![Word practice worked mechanically for 2,242 candidates. The sentence route grew from 610 linked pairs to 626 with French forms, 1,137 with local translation and 1,233 with an alternate example.](word-practice.svg)

| Same 5,000 spellings | Earlier | Now |
|---|---:|---:|
| Complete sentence drafts | 1,137 | **1,233** |
| Of those, first in line for a language review | 109 | **114** |
| Word practice tested independently | Unmeasured | **2,242** |

**Why only 114?** These drafts already have a proposed lesson and evidence that the example uses the target word. An editor can start by reading them. One of the five additions correctly paired *cómic* with *bande dessinée* but used the wrong French preposition for borrowing something **from someone**. We would teach *emprunter une BD à quelqu’un*. None of the 114 has automatic approval.

**Can a word work without a sentence?** Yes. The notebook test checked choice → recall → save and restore. Choice recorded exposure, recall increased proficiency. Of the 2,242 passing that software check, 639 also had a sentence draft. Another 594 had a sentence draft only and 2,155 passed neither route. The test found one exact Spanish–French match in the existing dialogue vocabulary. It did not generate or assess conversations.

### What happens when the prompt runs the other way?

Of the 1,603 extra candidates, **628** had just one French label for that Spanish word and grammatical class in our stricter dictionary check. We then asked whether that French label points back to the same Spanish answer.

| French → Spanish lookup on those 628 | Words | What an editor should do |
|---|---:|---|
| One matching answer | **319** | Read these first. Missing dictionary entries can still hide alternatives. |
| Expected answer plus alternatives | **251** | Add a clue or accept a genuine synonym. *Voler* could be *volar* or *robar*. |
| No confirmation in that direction | **58** | Seek another source. |

A single label in one direction cannot guarantee a fair question in the other. Even *son* can mean sound or bran in French. A short clue such as *le son de la guitare* makes the expected answer clearer.

<details>
<summary>How selective were the checks?</summary>

4,704 spellings had a dictionary suggestion matching the selected word class. Of the 5,000, FreeDict corroborated at least one suggestion for 3,966 and MUSE for 2,730. These overlap.

For basic practice we required a single short French candidate among the two leading translations. It had to agree with the local model, with Kaikki or Apertium, and with either the other dictionary or FreeDict in the same grammatical class. The scripts checked known competing readings, gender, collisions with existing prompts and duplicate proposed French labels. Of 2,242 candidates, **880** had only one French label across available Kaikki and FreeDict entries for the class. This includes 252 with a sentence and 628 without.

We separately replayed 199 existing single-word entries while hiding the chosen French answers from selection. The basic rule returned 122 suggestions and reproduced 96 prompts exactly after normalization. The stricter rule returned only 31 and matched 26. Alternative wording can be valid. These are wording checks on previously authored material, too small and indirect to establish a 90% correctness claim.

</details>

## Where words stopped

![First reasons for holding 3,767 words before a complete sentence draft, then the next action for each of the 1,233 drafts. An idiomatic lynx sentence illustrates a misleading animal example.](word-checks.svg)

**Examples.** Of 2,702 targets blocked by context checks, 1,943 had another eligible Spanish example. We translated 1,892 uncached lines locally. This recovered **96 drafts**, including 55 without a previous exact Spanish example and 26 whose French wording had missed the target. Only five reached the first review group. A third blanket translation pass looks less useful than checking the French prompts.

**Topics.** The original 475 missing a lesson were **262 nouns, 115 adjectives, 91 verbs and 7 adverbs**. We tried dictionary subject labels, WordNet parents and bilingual matches in existing lessons. That produced 39 single topic suggestions with semantic evidence, 21 incidental mentions, 10 competing suggestions and 405 without a useful match. A mention of a word in a lesson can be incidental. For actions and descriptions, add reusable tags such as *movement* or *physical quality* and let multiple lessons use them.

**Meanings.** Of the original 456 awaiting a meaning check, 96 had a supporting word link plus matching FreeDict and model translations. They are good reading candidates. The remaining cases had dictionary support alone (99), MUSE alone (10), questionable alignment (78) or insufficient extra evidence (173). The script prioritizes each group separately. It never silently approves them.

<details>
<summary>Full before and after counts</summary>

A word goes into one row per table. The first table gives the reason we stopped trying to make a complete example. It records the initial blocking reason for unrecovered cases, even when the alternate sentence failed another check.

| Held before a draft | Earlier | Now |
|---|---:|---:|
| First example missed the intended wording | 1,316 | 1,290 |
| No exact Spanish example in the first pairs | 1,259 | 1,204 |
| Unclear bilingual meaning | 573 | 573 |
| No matching word class | 296 | 296 |
| Conflict with another draft | 180 | 180 |
| Gender | 112 | 112 |
| Noun context | 99 | 91 |
| Supporting words | 28 | 21 |
| **Total held** | **3,863** | **3,767** |

| Next action for completed drafts | Earlier | Now |
|---|---:|---:|
| Find a topic | 475 | 510 |
| Check the intended meaning | 456 | 507 |
| Read the already mapped example | 109 | 114 |
| Verify a dictionary category | 68 | 72 |
| Separate meanings | 15 | 15 |
| Clarify the prompt | 8 | 9 |
| Repair the example | 6 | 6 |
| **Total drafts** | **1,137** | **1,233** |

The additional 96 drafts explain why the topic and meaning queues grew. Across the expanded queues, 44 of 510 have one semantic topic suggestion and 103 of 507 have supporting dictionary, model and word-link evidence. These are subsets of the queues.

</details>

## Is automation worth keeping?

**Use the dictionaries to draft words. Keep editing the examples.** The earlier course had help from scripts, authored material and review. We cannot reconstruct the human time spent on those cards. We can give the edited and automatic French versions exactly the same test.

![Matched comparison. Of 48 identical Spanish inputs the edited course received 48 majority approvals and unedited OPUS translation received 32. Separately, two readers accepted 40 additional labels together and 25 of their examples.](word-comparison.svg)

Three examples show why this matters.

| Spanish | What happened | What to do |
|---|---|---|
| *Montar en bicicleta* | The model labelled it *VTT*, then correctly used *faire du vélo* in the sentence. | Keep the useful sentence. Fix the label. |
| *Una reunión familiar* | The course teaches *familial* and naturally uses *une réunion de famille*. The automatic wording check flagged it. | Check the meaning before rejecting a paraphrase. |
| *La soja* | A source example claimed soy contains animal protein. A faithful translation repeats the error. | Replace the example. Keep a sound vocabulary entry. |

**What actually blocked the words?** I had called 1,290 cases “French wording missing.” That described the first attempt. It was misleading as a final diagnosis. [Tracing the later translation](word-causes.json) found **969** where the phrasing matched a possible reading but it had several WordNet concept links, 72 without a concept link, 3 with a gender issue, 5 with other words flagged and 46 without a usable model example. **Only 195** had no wording match on that pass. A concept link describes one possible meaning. Several links are a reason to check the sentence.

**What helped?** We allowed bilingual drafts to enter review without requiring a single WordNet concept and an English label. Of the 628 extra words with one French label, 437 gained a possible sentence. They are still outside the course. On 40 sampled pairs two reviewers accepted every vocabulary label and agreed on just 25 full examples. This supports keeping vocabulary and sentence approval separate. If the French cue is ambiguous, add a short clue before asking for recall.

### Linked meanings in practice

The 1.53 trial keeps two small lists in [the shared answer rules](../js/phrase-variants.js). First the cue identifies a meaning. Then a link selects a set of acceptable Spanish expressions. Each expression can have a condition of its own. Read the arrows from left to right.

```mermaid
flowchart LR
  B["billet"] --> A["admission"]
  B --> T["bus"]
  B --> M["argent"]
  A --> GA["Billet d’entrée"]
  T --> GT["Transport"]
  M --> GM["Monnaie"]
  GA --> E["la entrada"]
  GA --> O["la boleta"]
  GA --> X["el boleto"]
  GT --> X
  GT --> P["el pasaje"]
  GM --> D["el billete"]
  classDef sense fill:#D8F5EE,stroke:#0B635A,color:#103D35
  classDef group fill:#FFEBAC,stroke:#A26708,color:#4D3100
  class A,T,M sense
  class GA,GT,GM group
```

Green marks a particular meaning of the French word. Gold marks a group of Spanish alternatives. *El boleto* belongs to two groups. This does **not** make *el pasaje* a museum answer. Likewise *la entrada* as a starter stays separate. In a sentence, a reviewed frame can allow *cambiar el cable* for *reemplazar el cable*. The standalone prompt *remplacer* accepts *sustituir* but leaves *cambiar* for a context that supports it.

These links guide answer checks and exclude valid alternatives from distractors. A valid reply earns independent word credit only when the spoken form matches a unique card in the intended group. An accepted expression with no matching card can still advance the exchange. Existing progress keys stay in place.

**What changed for practice?** On the same 2,111 prompts, the [comparison](WORD-REPLAY.md#compare-accepted-answers) found 11 extra accepted answers across eight prompts and no removed alternatives. For example, *la clave* and *la contraseña* work in both directions. That counts as two accepted answers.

**What carried over from the research?** Of 32 source pairs selected for [two lessons](BRONZE-GOALS.md#study-imports), nine had several candidates in the earlier reverse lookup. Three had an extra answer that fit the reviewed standalone prompt. Two visit prompts accept *la ruta*, and *remplacer* accepts *sustituir*. The other six need stronger evidence. For instance, *disolución* from chemistry does not fit a solution to a network problem. The [replay](WORD-REPLAY.md#check-an-imported-lesson) uses the same source rows. The sample was chosen for these lessons and cannot predict the full dictionary’s acceptance rate.

### Where synonyms help

Use a stable ID for the meaning. Show *voler 1.a* and *voler 1.b* to a reader. Changing their display order should never move their progress. Let the same word link to multiple meanings. Narrower alternatives can carry conditions.

| Meaning | Spanish choices | Boundary |
|---|---|---|
| *Voler 1.a* · in the air | *volar* | *Robar* would teach the wrong action. |
| *Voler 1.b* · theft | *robar*, sometimes *hurtar* | For an explicitly nonviolent theft both can fit. Avoid *hurtar* for an armed robbery. |
| *Voler une base* · baseball | *robar una base* | The theft alternatives do not transfer. |

The [offline prototype](../scripts/sense-links.mjs) exposed 11 false acceptances caused by matching the French label alone on 15 deliberately difficult cases. These cases define the rule. They cannot estimate accuracy on unfamiliar words.

**Applied in the [1.52 trial](BRONZE-GOALS.md#lost-property).** Among ten shared French prompts flagged by the foundation compiler, 1.51 accepted alternatives for five. The [grading rules](../js/phrase-variants.js) now cover nine, including the isolated prompts *marcher*, *comprendre*, *répondre* and *joli*. Leave *l’école* for contextual review. A separate check covers regional alternatives in complete reports. The exchange accepts *Me robaron la mochila* for the offered backpack, says *el morral* in the reply and records the words the learner actually produced. These are ten specific conflicts across the foundation sources. They say nothing about the percentage of the full dictionary resolved. The 5,000-word results above stay frozen. These answer IDs do not replace saved learner keys. R105 remains open for grouped dictionary search and preserving identity through translation revisions.

**Does that solve the bulk import?** In the [reverse lookup](#what-happens-when-the-prompt-runs-the-other-way), 251 unshipped candidates had several Spanish answers. Applying the new rules to their original Spanish targets and French prompts produced **zero** exact additional matches. A shared heading such as *sac* cannot authorize the alternatives for *sac à dos*. These candidates are a different population from the ten in-course prompts above. This checks reuse of existing decisions. It cannot tell us how many additional alternatives would be valid after review.

### What to do next

Stop broad testing here. For the next content cycle, spend roughly **50%** on useful A2–B1 situations and remaining A1 gaps, **30%** on improving the sentences and dialogues for those situations, and **20%** on fixing recurring import issues and checking the result in real practice. Use this agreed split to choose work. The first [lesson](BRONZE-GOALS.md#lost-property) uses all three priorities. Revisit B2 after seeing where actual learners run out of content.

Use the [batch lookup](WORD-REPLAY.md#trace-or-withdraw-a-batch) to trace a reported word. Keep approved vocabulary available when just an example needs repair. Before public expansion, track minutes per usable meaning in the ordinary editing session. No separate benchmark is needed until a recurring failure is costly enough to change a decision.

<details>
<summary>How reliable was the comparison?</summary>

We chose 24 single words and 24 phrases deterministically from the last 573 course additions, holding the Spanish target and source sentence fixed. Three AI readers saw independently shuffled French options with the source hidden. Two readers got all eight control cases right. One got five. The third was added after the first two disagreed on controls. We retained all scores.

| Acceptance standard for the cue and sentence together | Edited course | Raw OPUS |
|---|---:|---:|
| First two reviewers both accepted | 42/48 | 30/48 |
| At least two of three accepted | 48/48 | 32/48 |
| All three accepted | 42/48 | 26/48 |
| Both readers who passed every control accepted | 44/48 | 27/48 |

Every reviewer preferred the edited set in aggregate. On the first two-reader rule, 15 pairs passed only on the edited side and 3 only on the model side. The exploratory two-sided paired sign test gives p ≈ 0.0075. These related AI reviewers may share errors. The result supports editing this model’s output, without establishing population accuracy, a human-only advantage or the cost of making each card.

For all 573 prompts the same literal or inflected wording check found the cue in 430 edited translations and 378 automatic ones. It flagged 143 existing cards. On the matched sample, both original reviewers accepted 6 of the 8 edited cases flagged. Both the model and an overly strict test contribute to apparent failures.

The two readers who passed the controls agreed on 22 of 24 complete examples sampled from the 114 priority drafts. In the separate 40-row bilingual check, they accepted 12 of 20 complete examples with one reverse lookup and 13 of 20 with several. These are selected groups. There is no evidence here for dropping words solely because the dictionary lists several answers.

</details>

## What the app stores

| Where it belongs | What the data describes |
|---|---|
| [Vocabulary](../js/taxonomy.js) | Identity, Spanish and French, English where available, word class, gender, example, translation, hint and tags. One spelling may have several meanings. |
| [Course](../scripts/foundations.mjs) | Which category, context, level and unit use that meaning. A shared meaning can appear in several places. |
| [Conversation](../js/scenario-data.js) | Roles, compatible words, alternatives, sentence patterns and branches. A translation alone cannot determine where a word belongs in a sentence. |
| [Learner](../js/review.js) | Exposure, recall, mistakes and next review. [Verb progress](../js/verb-progress.js) also tracks tense and person. Imported vocabulary cannot award proficiency. |
| Offline trial files | Candidate translations, candidate concept links, example sources, reasons for holding a draft, and evidence for individual decisions. These stay outside the app. |

**What I would add next.** Keep source identifiers and reuse rights per meaning, the shortest clue needed in each direction, an example of a competing meaning and separate approval for word practice, sentences and dialogue. These are proposed editorial fields. Keep the learner’s score separate. Add a new category only when several meanings support a real lesson goal.

[Replay and edge cases](WORD-REPLAY.md) · [Measured totals](word-pipeline.json) · [Earlier results](SCALE-TRIAL.md) · [Current app checks](TEST-STATUS.md)
