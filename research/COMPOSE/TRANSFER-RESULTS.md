# COMPOSE · Can a learner say something we didn't script?

**Yes, within a bounded speaking task.** The [offline workshop](Atelier.html) teaches a word and a link, asks for them together and can recognize that link with a different word chosen by the speaker. The cheap configuration uses JavaScript and the catalog. It generates drafts across 63 topics. A separate selectable lesson path uses reviewed roles in 51 topics. General grading of spontaneous Spanish failed. A second short exchange often obtains usable evidence where the first one didn't. No real learners, voice recognition, scheduling efficacy or production integration were tested.

## Use it

Open `research/COMPOSE/Atelier.html`. In the main path try the pronoun gap, type an answer, request a verb in the past or return to the course. Below the exercise choose **Vêtements et boutiques** and **Créer une leçon**. An example with no sentence authored for that sense follows.

1. Learn *el regalo*. Announce *Voy a llevar el regalo*. Reconstruct *que mencionaste ayer*.
2. Answer *¿Qué vas a llevar si salimos de viaje?* from *Si on part en voyage, je vais emporter le cadeau dont tu m’as parlé hier parce que ça peut me servir.* Try *Si salimos de viaje, voy a llevar el regalo que mencionaste ayer porque me puede servir.*
3. Simulate day 8. The radio host asks for a subject. Choose your own. *Voy a hablar del tucán del que me hablaste ayer* uses a different relative, action, topic and setting. The follow-up asks why. Try *Porque me interesa el tema*. The partner retains a catalog key. If the reader needs a shorter version, the first attempt stays unresolved. It doesn't show the answer before asking. A rephrasing is a new observation and cannot establish unaided first-try transfer.

One file, about 702 kB uncompressed, 115 kB gzipped. No account, service, runtime model, paid call or microphone. The flag control saves the offered example and identifiers locally, permits undo and exports only on request. No automatic upload or grade change. No raw typed answer saved. Storage denial falls back to memory. Tests used synthetic text, Playwright and offline Chromium on an intercepted origin at widths 320 and 412. They covered a repair, explicit help, a detour with a draft, storage and reload, a voluntary flag export and a new lesson. The managed browser blocked direct file navigation. Local-file persistence, phone hardware and accessibility with a screen reader remain unverified.

## Reproduce from a clean checkout

Run at the repository root on the research branch. Tested with Node 24.22.3 and Python 3.12.14. The core command needs no package install, external data or sibling checkout. It runs the original comparator, shared self-test, five real batch builds, COMPOSE and separate VARIETY runs at 51, 57 and 63, independent answer panels, lesson consumption and depth. It regenerates the workshop, coverage, observed controls, traces and example exports. Use a new output directory. Add `--browser` with Playwright and Chromium installed.

```sh
d=$(mktemp -d)
b=research/COMPOSE/transfer
python3 -B "$b/replay.py" --out "$d/run"
python3 -B research/scale/depth.py COMPOSE
python3 -B research/scale/transfer.py COMPOSE --stage 63 --out "$d/control.json"
python3 -B research/scale/transfer.py VARIETY --stage 63 --rows "$d/run/63/stress.jsonl"
node "$b/import.mjs" research/COMPOSE/evidence/surprise.json
node "$b/dialogue-check.mjs" hold16
node --test tests/dialogue-tasks.test.mjs tests/correction.test.mjs tests/example-rotation.test.mjs tests/conjugate.test.mjs
```

For a genuinely different topic supply a JSON array to `import.mjs`. Omit reply and foil for generation only. The importer indexes facts before reading replies. Catalog identities stay opaque.

```json
[{"key":"craft-1","topics":["Vannerie"],"es":"la cesta de mimbre","fr":"le panier en osier","roles":{"nominal":true,"carry":true},"reply":"Voy a hablar de la cesta de mimbre que mencionaste ayer."}]
```

For programmatic use, `catalog.select` takes a unit, known keys, new keys, goal, optional facts and rank, context, avoidance list and limit. `parts.build` binds a meaning. `lab.interpret` takes the task, answer and exposed skills. `dialogue.exchange` binds the speaker's referent at answer time. `expand.lesson` and `session.submit` implement the same lesson in the page and in the batch experiment. See [24 examples](evidence/examples.jsonl), [38 task and observation pairs](evidence/exchange.jsonl), [regression trace](evidence/regression-trace.json) and [consumer](transfer/use.mjs). Detailed drafts, skips, topic counts, issues and traces are under `$d/run`. [Compact evidence](evidence/run/) records the clean run at 4c18a32 before the last elision correction. Timings vary. [Refreshed run](evidence/refresh/) adds the later read-only comparison at f41703f. The final clean replay at eacebb0 passed all three browser widths, regenerated tracked files with no diff, and compiled [42 external lessons](evidence/refresh/new-topics.json). Only the byte counts changed in the core summary after 4c18a32. Final file size 702,432 bytes, 114,598 gzip. First predictions, agent votes and elapsed review times are historical observations.

## Work backward from a new answer

| Claim | Finding and limit |
|---|---|
| Parts work independently and recombine | **Demonstrated.** One implementation of condition, plan, object, description, past, reason, preference, comparison, purpose, desire, time and several operators. `probes.mjs` uses the same functions for fragments, changed order, dropping clauses, both speakers and number, and new settings. Controlled actions and features remain necessary. |
| A role opens activities | **Conditional on a supported sense.** Two settings each for 2,338 reviewed roles. Omission and a false role both matter. Rank changes the suggested order only. A bad affirmative can create a bad draft. |
| A real question tests the promised skill | **Demonstrated within the grammar.** The reader consumes all words, returns spans and per-skill observations. Help, a bypass, an interpretable error and an unsupported reading have different outcomes. General open-answer grading **failed**. |
| New material without writing each lesson | **Demonstrated for nominal topics with paired labels**, conditional on role quality. Lesson assembly, indexing and delayed follow-ups run offline. More topics have drafts than have a whole selectable lesson. |
| Next task and continuation | **Demonstrated on synthetic histories** for beginner, return, one broken link and focused practice. TUTOR also consumed real outputs. Scheduling and learning in people **untested**. |
| Cheap expansion | **Demonstrated for computation. Conditional for editing.** The matched writing test and the masked review experiment below bound the cost. Tenfold total labor savings **unproven**. |

The difficult prompt is built from independently reusable spans. *Si mañana llueve, voy a ponerme las botas rojas que compré ayer porque me gustan más que las negras.* Moving *me* before *voy* preserves the target. *Me pondré* communicates a plan while bypassing the requested construction. *Me gusta* on this plural loses only that agreement. Missing *me* can change the action. Ask again. *Los calcetines blancos* and *las medias blancas* share the appropriate French cue. A dress in rain remains possible. *Llevar el paraguas* drops the reflexive requirement. A new speaker changes the verb, pronominal forms and controlled French infinitive. *El zapato rojo* maps to a feminine French noun. Unknown French gender blocks dependent forms unless the required form is invariant or both sides support a singular paradigm.

**Reverse expansion.** At ad9ef80 a reviewer's library return lost its purpose. With vocabulary frozen, cd82b26 added a nine-line purpose realization and 13 changed lines in the assembler. *Para evitar una multa* now shares the plan, time, quantity and place in the library and transfers to buying a notebook, eating and navigation. The three alternate purposes are supplied bilingual inputs. This cost is per construction and motive. It is separate from adding zero code for new nouns in the four external topics. A new class of complete bilingual infinitive phrases needed a 43-line module plus integration in ace0ecf. Reflexive subject control subsequently needed separate French binding. The 30 duration spans required two explicit unit definitions. The 30 pronoun opportunities use different familiar objects, three actions, three speakers and eight contexts, then a new routine. Removal and trying on are assumptions from wearability. The gap, full French production, guided reply, open choice and unprompted topic selection expose progressively different information. The focused pools for `comimos` and `compramos` stop at nine different arguments each, including a second round. Exhaustion and pools of size zero through two return to the prior path.

## Frozen expansion and scale

Based on 281ee2f3a6c89f8a3aacc78cfc525cc1e145f692. Pre-test hypotheses are in 65abfd5. The earlier experiment and public examples were already visible. No claim of an unknown repository. The first six new topics were first run at dcd5212. The next six were first run at ace0ecf after revising only on prior material. [First 57](evidence/first57.json) and [first 63](evidence/first63.json) include revisions, input hashes and all arms. The hybrid added **70/142** then, after revision on those six, **98/142**. The final six added **114/196** on first use. Excluding prior exact overlap and 80% token overlap in either language gives **69/128**, **89/128**, **108/186**. Token comparison strips some articles, endings and notes. Paraphrase leakage is still possible. Generation does not consume the catalog examples or translations. Only the local retrieval comparator sees them. All later counts on these topics are replays.

| Cumulative topics | Keys | Intact retrieval | Declared | Inferred | Cheap combined | Added keys | Combined drafts | Combined ms | All arms s |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 5 | 231 | 212 | 134 | 146 | 161 | 161 | 856 | 89 | 0.570 |
| 20 | 824 | 765 | 415 | 457 | 523 | 362 | 1,948 | 194 | 1.005 |
| 51 | 2,182 | 2,023 | 1,114 | 1,209 | 1,440 | 917 | 4,858 | 249 | 2.123 |
| 57 | 2,324 | 2,155 | 1,176 | 1,293 | 1,547 | 107 | 5,195 | 477 | 2.110 |
| 63 | 2,520 | 2,333 | 1,267 | 1,393 | 1,674 | 127 | 5,596 | 512 | 2.453 |

Missing affirmative facts yield zero in the closed arm at every size. Retrieval uses normalized substring presence and an existing translation. It can overmatch and supplies no new answer analysis. Declared uses catalog POS, prior reviewed classes and a small activity inventory. Inferred uses articles and coarse topic priors. The combined baseline uses paired forms, reviewed relations, predicates, reference phrases and operators with no external resource. Timings cover creation and self-reading of drafts, excluding downstream audit and review. Peak batch RSS at 63 was 191,100 KiB. Flat draft JSON was 3,217,988 bytes. [All keys](coverage.jsonl) include 846 skips. [Distribution by first topic, role, part and POS](evidence/run/hybrid-distribution.json) shows the skew, with 1,259/1,269 nouns but only 17/159 verbs and 6/180 adjectives. Several functional words are expressions in the catalog. Zero headword tasks for 56 adverbs. The [depth check](evidence/run/depth.json) finds all 12 controls matched. It cannot assess usefulness.

### How many meanings remain?

The original comparator reproduced **936 surfaces → 516 prompts → 14 question/object pairs**. The first new family asks the speaker to do something about a subject for a reason, conditional on a situation, identifying the subject via yesterday's exchange. It is easy to automate and risks repetition. Therefore I also measured a family grounded in role-specific actions and ran the smaller second construction alone. Rows with a repeated normalized cue, Spanish surface or semantic signature are excluded by VARIETY.

| Stage 63 pool | Attempted | Distinct | After small swaps collapse | What is actually changing |
|---|---:|---:|---:|---|
| Information stress | 1,000 | 1,000 | 1,000 | 1,000 objects, 51 topics, eight settings, four actions |
| Physical or activity plans with condition | 683 | 665 | 665 | 293 action/object pairs, nine settings |
| Desire with an infinitive | 154 | 154 | 154 | 154 activities, one default situation |
| First stress plus other families | 3,748 | 3,677 | 3,587 | Separate union with remaining past-reference drafts withheld |
| Entire cheap combined arm | 5,596 | 5,493 | 5,403 | Only 407 signatures remain when the object also disappears |
| Role-specific stress on sibling frames | 1,000 | 1,000 | 1,000 | 1,000 action/object pairs, 779 objects, 12 actions, 37 topics |
| Reviewed-role combined lesson turns | 1,392 | 1,345 | 1,345 | 47 duplicates, 51 topics, eight actions |

Removing the object as well leaves just **15** information and **17** sibling signatures. These are not thousands of conversational worlds. The lower number explains why the learner gets varied goals and a way out when a pool is exhausted. The two stresses used 1,000 distinct eligible pairs after deterministic selection. A French spelling collision between *petite-fille* and *petite fille* cost one row under the shared punctuation normalization. We kept those meanings distinct in the lexicon and deduplicated the comparison input. [Alternate counts](evidence/run/connected-results.json) include all raw pools. Descriptive counts of action strings across families include some whole activity phrases.

## What does trusted data buy?

Three separate bilingual agent reviewers saw only shuffled labels, 840 cards each, before seeing the predictions. [Role ledger](evidence/roles.tsv) uses the digest in `annotation.py`. Codes N, W, C, E, D, R, A denote usable nominal reference, wear, carry, eat, drink, ride and a self-contained intentional activity. A question mark withholds a judgment. 17,640 judgments gave 2,355 positive, 15,177 negative and 108 withheld. Of 883 definite overlaps with an independent [128-card panel](evidence/reference128.json), 882 agreed. *Ir* by itself was disputed. This is a reference assembled by agents. It cannot guarantee the selected sense, a good motive or correct French. No inferred arm has access to the votes.

The [controlled experiment](transfer/role-audit.mjs) passes the same catalog and role requests to a single producer. A match requires an approved role and a realizable, self-readable result. Each matched role worked in two settings. Wrong and uncertain count realized proposals only. Blocked includes any proposed role that could not be realized. The unit is **one catalog key and role**, so the comparison separates a new use from a second wording. [Counts by role and stage](evidence/run/role-results.json) also distinguish misses from realization failures. The optional lexical and sibling arms are subsequent comparisons.

| Inputs | Matched | Wrong | Uncertain | Blocked | Served keys |
|---|---:|---:|---:|---:|---:|
| Missing | 0 | 0 | 0 | 0 | 0 |
| Declared | 1,329 | 0 | 0 | 0 | 1,267 |
| Articles and topic prior | 1,464 | 56 | 1 | 0 | 1,393 |
| Cheap combined | 1,707 | 4 | 6 | 0 | 1,583 |
| Open Multilingual Wordnet, either language | 1,534 | 26 | 4 | 0 | 1,393 |
| Require a shared sense | 1,508 | 7 | 4 | 0 | 1,393 |
| Cheap plus shared sense | 1,845 | 5 | 7 | 0 | 1,583 |
| REUSE 5d734eb | 1,886 | 16 | 12 | 17 | 1,540 |
| REUSE plus non-vetoed cheap suggestions | 1,899 | 16 | 12 | 17 | 1,540 |
| Four sources agree positively | 1,284 | 0 | 0 | 0 | 1,241 |
| Selective review of four sources | 1,998 | 0 | 0 | 11 | 1,609 |
| All reviewed | 2,338 | 0 | 0 | 17 | 1,660 |
| One deliberately wrong fact per key | 0 | 1,393 | 0 | 1,127 | 0 |

The original controlled build reached [2,205](evidence/roles-initial.json). Separating sense notes from speech, agreeing pronominal forms, allowing names, possessives and licensed quantities reduced the missing realization count from 150 to 17. Remaining blocks include *seguir* with two translations, *urgencias* without a Spanish article and *el instituto de secundaria* with a disjunctive gloss. Activity detection still proposes states and accidents such as *creer en Dios* and *caer al agua* as deliberate plans. A speaker can intend an eccentric action. Avoid treating a weak suggestion as a correction. The wrong-fact run and *ponerme el paraguas* demonstrate why a relation is a trusted input only inside its declared boundary.

### How to avoid paying for all 17,640 judgments

The biggest saving came from changing what gets reviewed. [Triage](transfer/triage.mjs) asks for positive agreement between declared facts, the cheap method, broad lexical inference and the sibling. Consult the reviewer for conflicting votes and a deterministic 1% sample across the decision space, including unanimous silence. A missing vote cannot forbid a learner reply. The selection function never receives the labels. The audit simulates the answers from the complete ledger, including all rejected and uncertain cases. This is **retrospective** and shares sources across methods. New-batch error rates could be different.

- With no optional data, 578 checks on 538 cards yielded 1,717 supported roles, including ten positive discoveries from otherwise silent cells.
- With all four sources, 968 checks on 841 cards included 182 sample-only checks, six discoveries from silence and 1,998 matches. That is 48.4 checks per 100 matched roles against 754.5 for full review, retaining 85.5% of its matches. A per-card editor might instead see 42.1 versus 107.8 cards per 100. Neither ratio measures total labor.
- On the last two increments the same queue requested 59 and 67 checks for 109 and 139 supported roles, respectively. Full review had 122 and 149 realizable roles. The queue is useful for drafting. A high-risk grading decision still needs explicit support.

### Count lessons and speaker choices separately

[Lesson sweep](evidence/run/teaching.json) checks every eligible start and actually drives the session, reload, help and changed-actor controls. The delayed object always belongs to another first topic and comes from the same or earlier batch. This is a replay against the full index. Simulated answers use a generator and an order change. They are interface tests. In particular, 1,384 successes used **646** distinct delayed strings. The independent external replies below are the tougher check.

| Source | Lesson starts | Topics | Completed different-topic exchanges | Disputed start roles |
|---|---:|---:|---:|---:|
| Missing | 0 | 0 | 0 | 0 |
| Declared | 1,246 | 45 | 1,246 | 0 |
| Topic shortcut | 1,392 | 51 | 1,383 | 57 |
| Cheap combined | 1,392 | 51 | 1,383 | 0 |
| Reviewed | 1,392 | 51 | 1,384 | 0 |

Coverage alone missed the main difference. 1,317 cheap starts defaulted to researching a subject. Reviewed roles reduced that to 948, opening carrying, travel, food and drink. A homograph originally credited the wrong key for *el vaso*. Eight reviewed sweeps now withhold lexical transfer in such cases. The course sweep stops counting there even though a person could continue. The workshop uses the reviewed profile for selectable lessons and the cheap index for the main path. The compiler assumes French and Spanish nominal forms, a store of familiar words and a supplied teaching goal. The main path and the small explanations are authored. The topic lessons have no authored answer sentences.

## Interpretation under attack

Independent authors produced the challenges, then the implementation changed. Never pool a repaired replay with first exposure. See [first reader](evidence/first-reader.json), [first field trip](evidence/before-attack.json), [first weekend](evidence/first-fresh.json), [first music workshop](evidence/workshop-first.json), [replayed comparison](evidence/run/responses.json) and [detailed decisions](evidence/run/results.json). The feedback system uses complete sequence consumption, local alternatives and scoped reordering. It distinguishes grammar, communication, evidence for specific words or links, supplied help and a follow-up. A message can be understood despite one wrong ending.

The initial independent 60 replies had 26 ordinary and 19 difficult intended messages. Exact normalization found 4 and 0. The first span and duration reader found 17 and 1. After revision the ordinary and hard counts were 24 and 5. Six ordinary and 24 hard replies were deferred across all labels. The ordinary sample included 14 requested error diagnoses, 13 located. No changed reply received meaning credit. Low recall for hard replies is a real limitation.

| Independent panel, final replay | Intended recognized | Changed recognized | Deferred of all | Grammar errors located | Correct independent target awards | Unsupported awards |
|---|---:|---:|---:|---:|---:|---:|
| Field trip, 96 sealed then 48 exploratory | 62/84 | 5/57 | 77/144 | 17/20 | 38/58 | 0/86 |
| Café and weekend | 49/67 | 5/8 | 29/83 | 10/10 | 34/48 | 0/35 |
| Music workshop | 28/28 | 3/4 | 3/34 | 8/8 | 16/16 | 0/18 |

For those three panels ordinary recall was 23/23, 33/37 and 17/17. Hard recall was 39/61, 16/30 and 11/11. Zero false acceptances, explicit false rejections, erroneous grammar accusations and unsafe grammar approvals on these **replays**. Abstention is common. Before repair *el haba blanco* earned false credit and *blanca* drew a false penalty. The article alone did not determine gender. *El frasco de agua blanca* admits a different attachment. *No. Voy a…* differs from a negated plan. The second panel exposed *nous avons envie de se promener* and started at 34/67. The workshop started at 23/28. Relative predication, regular futures and rejecting one option before choosing another helped. The parser does not simply remove unseen extra clauses.

**Counterexperiment.** A quantized multilingual MiniLM encoder from the reviewed sibling ran offline on the same 60 bilingual pairs. At 0.60 it accepted all 45 desired messages, 12 changes and one unknown. Even at 0.95 it kept just 16 desired replies and wrongly accepted *Hace tres meses vivíamos en Cali* at 0.964. The past tense matters here. [Measured](evidence/similarity.txt) 118,308,126 model bytes, 4.122 s, 544,216 KiB peak. Useful as retrieval research. Excluded from scoring and the phone.

### No catalog overlap, no handwritten lesson

Independent authors supplied new bilingual words, roles and speech, separately from the grammar. None of the 44 entries had an exact earlier French or Spanish surface. The system compiled 42 and declined two bare nouns. No charge for supplying the senses is hidden in the phrase “zero code edits.”

| Frozen system and fresh domain | First evidence | After changing the system |
|---|---|---|
| ffb03da · beekeeping and caving | 14 lessons, 2 skips, 3/14 understood | 14/14 on replay after alternate relatives, moved topics, explicit resumption and self-question plus assertion |
| 4581c19 · puppetry | 12 lessons, 2/12 understood, 0/12 changed replies accepted | 5/12 directly, five more after a separate author's short reformulations. Two still unresolved. |
| 1210db5 · letterpress printing | 16 lessons, 4/16 understood on first reply, 0/16 changed replies accepted | All 12 remaining speakers' simulated retries interpreted with no further grammar change. The author used one recurring form for the shorter response. |

The [puppetry exchange](evidence/run/clarification.json) and [letterpress exchange](evidence/run/reserve.json) record the turns separately. No prompt, model or evaluation ID authorizes an answer. *Hablaré* can bypass a tested plan, while still showing the past reference. *Explicaré cómo se mueve el ala articulada que mencionaste ayer* remains unresolved. A changed or unresolved reply stays neutral in a free-choice pool. Returning to a short, controlled exchange costs the speaker another turn. Never retroactively award the first response.

## Is a usable result cheaper?

All reviews and drafting were performed by agents. Times below are elapsed seconds for those tasks, including writing votes. Separate agents sometimes worked concurrently. No human rate, labor cost or retention is assumed. [Blinded pairs](evidence/rated.jsonl) join to votes by study and id. The two course panels have their own paired files. Reviewers saw text before method labels. Oddness and errors can overlap. A demanding reviewer can dislike a perfectly grammatical practice prompt.

| Panel | Seconds | Good grammar | Meaning retained | Useful including odd | Odd kept | Review seconds per 100 useful |
|---|---:|---:|---:|---:|---:|---:|
| First mixed 51 | 57 | 84/86 | 81/86 | 79/86 | 44 | 72.2 |
| Later mixed 63 | 68 | 110/110 | 108/110 | 108/110 | 55 | 63.0 |
| Sibling frame drafts | 30 | 48/48 | 46/48 | 46/48 | 19 | 65.2 |
| Lesson replies before policy change | 30 | 48/48 | 47/48 | 36/48 | 10 | 83.3 |
| New lesson sample after changes | 23 | 47/48 | 46/48 | 42/48 | 11 | 54.8 |

The first stress sample kept 37/40, the newer one 24/24. First inferred topic sample 7/10, broad lexical 10/10, cheap combined 18/18 and retrieved 7/8. The later 100 generated pairs kept 98, including 16/16 from the first expansion stratum, 21/22 from the last, 17/18 actions, 20/20 functional cases, plus the 24 stress cases. The ten retrieved controls were all useful. The combined programs changed between samples. Reviews are stratified and correlated. Descriptive Wilson intervals for the two course panels span 61–85% and 75–94%. This is weak evidence of an increase and no estimate of unreviewed correctness.

The reviewer disliked eating flour at a restaurant and wearing a belt because of rain. A change to cooking with ingredients and choosing clothing for a photo helped the defaults. The older sentences can still be understood. The second panel caught a real mistake, *llevar el bebé* treated a person as equipment. Redirected the lesson to information seeking, changed units of measure to a question and fixed *numéro de référence*. No assumption that every person or unit has been resolved. A flag calls for checking the exact context and neighboring valid cases.

### Matched writing and editorial costs

An early independent writer took 37 s for eight original situations, French, Spanish, alternatives and foils. This is evidence about authorship, not a rate for filling our constrained slots. The matched experiment then supplied **the same 16 meanings** in both arms. The independent author spent 55 s on 16 complete bundles. A reviewer took 33 s to judge the shuffled 32. Both arms had 16 grammatical cues, models and valid alternatives. Two manual foils were ambiguous, for example *anoche* might also be *ayer*. Fourteen full manual sets survived, 13 with structural variation. All 16 automatic sets survived, **zero** with meaningful structural variation. Merely adding *yo* failed that stronger test.

The compiler now fronts a cause before the condition, keeping the main action conditional. The reviewer spent 34 s on 32 new bundles. All 32 survived, including nine odd ones. There is one repeated transformation. The negated version changes something but *no voy a… porque…* can negate the action or its motivation. Use it as a contrast, never to attribute a particular lost skill. The reader finds 13/16 human models, 14/16 alternatives and accepts none of the human foil proposals on replay. Two foils classified as changed and 14 deferred. The compiler's own 1,371/1,371 structural alternatives are a consistency check only. See [brief](evidence/brief16.json), [manual](evidence/manual16.json), [shuffled drafts](evidence/blind32.json), [key](evidence/key32.json), [votes](evidence/votes32.json), [new set](evidence/new32.json), [new votes](evidence/new32-votes.json) and [replay](evidence/run/drafts.json).

- Conditional on supplied meanings, equal split of review time and comparable quality, the manual arm cost `100 × (55 + 33/2) / 14 = 511` agent seconds per 100 accepted bundles. The original automatic arm cost 103 s but failed structural variety. The new arm on **different** material cost 106 s. This suggests about 4.8× in this narrow workflow. It excludes learning the grammar, choosing senses and repairing classes of errors.
- If the same reviewer spends 5, 15 or 60 seconds on **every** bundle, holding author time and acceptance fixed, manual versus new seconds per 100 become 964 vs 500, 2,107 vs 1,500 and 7,250 vs 6,000. Pricing one rejected attempt per repaired example rather than discarding it would require a second review. The first comparison already charges the two rejected attempts. A 10% retry rate on the new side would add 50, 150 or 600 seconds per 100 respectively.
- Engineering, data setup, rejected directions, fixes and QA between the preflight and f41703f spanned 3,343 wall seconds on this workspace clock. This is elapsed time, not human effort. At the observed agent rates the break-even formula is setup seconds divided by `(71.5/14 − 34/32)`, roughly 827 useful sets for that whole interval. Charging an additional full 220 s annotation pass would move that to about 881. Including the later external pack integration in elapsed time instead gives 3,611 s and about 893 sets. This illustrative upper setup charge mixes overlapping time. It is not a business forecast.
- The 2,520 role cards took 82 + 71 + 67 = 220 summed agent seconds, or 9.4 per 100 realized positive roles including rejects. The independent 128-card overlap took 27 s. A review queue with 968 checks at 5/15/60 s costs 242/727/2,907 s per 100 matched roles. Exhaustive review at the same per-cell prices costs 3,772/11,317/45,269 s. These are alternative assumptions about the review unit. Do not bill both the whole card and seven individual decisions.
- Answer challenge authors and reviewers spent 99 s on 60, 192 s on the field trip, 135 s on café/weekend and 37 s on music. External packs with answers took 41 s, 55 s and 54 s, plus 9 s for the separately authored short replies. These costs are evaluation, not the cost of using a stored role. In particular they include no estimate of human bilingual adjudication.

**Recommendation.** Keep the simple local index and the reversible lesson compiler. Use reviewed roles for high-consequence prompts, put divergent suggestions in a drafting queue, and sample agreements and omissions. The next expensive dependency is verifying senses and situations, especially unprompted meanings. The 10× ambition survives only for reducing individual checks in one simulation. Avoid treating the retrospective selection policy as a replacement for fresh review.

## Competing implementations

**Grammatical Framework 3.12 and RGL 20260403.** Re-ran both original trials. The bilingual trial parsed 96 trees in each language, checked 240 Spanish forms and excluded 290 non-targets. The pronoun grammar passed 168 forms and excluded 144. Imported real nouns from both sides with authorized number and known gender, single-word stems and definite articles. An incomplete utterance projection and then the French binding token broke the first parser run. Treating the elided article and apostrophe correctly recovered the last nine of 600 in the early sample. The [final comparison](evidence/run/gf.jsonl) on identical red noun phrases was as follows.

| Stage | Imported and parsed each way | Exact intersection with JS in both languages | Build and check s |
|---:|---:|---:|---:|
| 5 | 71 | 71 | 1.039 |
| 20 | 240 | 239 | 1.041 |
| 51 | 641 | 634 | 1.493 |
| 57 | 681 | 674 | 1.423 |
| 63 | 732 | 724 | 1.569 |

The PGF occupied 169,578 bytes, the last intersected JSON export 55,529 bytes and child peak 97,040 KiB. Agreement with the authoring grammar is useful for checking candidates. A round trip still returned *l’héron* and *la hambre*. Keep *le héron* and *el hambre* from the supplied labels, with feminine Spanish agreement. This comparison covers noun phrases only. Neither the browser nor the main scale arms need GF.

**Optional Wordnet arm.** [OMW growth run](evidence/run/omw.json) at 11c3b45. Shared multilingual senses added practical uses while keeping the same 1,674 key coverage. At 63, 5,944 drafts versus 5,596 cheap, about 0.86 s for lexical signals, 2.76 s for the larger batch, 276,724 KiB peak across children. It still needs sense filtering. Temporary data outside Git included about 9 MiB of OMW tables and 15 MiB unpacked noun graph. No model, external lexicon, OS package or third-party archive is shipped.

Reproduction needs trusted GF 3.12 on PATH and `RGL` pointing at the unpacked 20260403 distribution containing `alltenses` and `prelude`. The Debian package used here had SHA-256 `17aa5452b713f1e00a0755a1bad998a926acbffb96eefde2c3800ca72536b4d8`. See [original source instructions](sources.sh) for the RGL hash and OMW 406bf83 / WordNet 3.0 URLs. For `--omw` set `LEX` to the temporary directory containing `wn-data-spa.tab`, `wn-data-fra.tab` and `data.noun`. `signals.py` verifies the source digests. The optional experiments are independent of the no-download command.

```sh
python3 -IB scripts/research/grammar/check_gf.py "$RGL"
python3 -IB research/COMPOSE/gf/check.py "$RGL"
for n in 5 20 51 57 63
do
  python3 -IB "$b/gf-import.py" "$RGL" "$n" "$d/phrases$n.json"
done
python3 -B "$b/scale.py" "$d/omw" --omw "$LEX"
```

## Real sibling handoff

The fixed comparison uses REUSE `f1958f2eb1f87f2d309d238659fad35697a41e13` via [30 frozen spans](transfer/spans.jsonl), regenerated byte for byte with ICU 76 and `python3 -B "$b/frozen.py"` with that object available locally. TUTOR `5ad88d92df52859d9c37c0ae65b0edb9f5ef22e8` predates the current interface. The historical comparison uses fixture observations and synthetic state, with no claim of running a v2 tutor at that revision.

Only afterward, full trusted archives were read outside the checkout. These are **different snapshots**. The first two also include earlier COMPOSE builds. Counts retain repeated outputs to match what was actually consumed.

| REUSE and TUTOR | Requests | Realized | Distinct | Skipped | Repeated |
|---|---:|---:|---:|---:|---:|
| [1420bb8 and 599ed9c](evidence/connect-initial.json) | 1,151 | 1,076 | 1,060 | 75 | 16 |
| [5d734eb and f409427, early](evidence/connect.json) | 1,308 | 1,281 | 1,241 | 27 | 40 |
| [Same pair after revision](evidence/run/connect.json) | 1,308 | 1,302 | 1,257 | 6 | 45 |
| [bca9804 and 810b7c6, refresh](evidence/refresh/connect.json) | 1,304 | 1,302 | 1,254 | 2 | 48 |

The final common check also realized all 71 reference requests, supported all 12 ladder and control tasks, and reported no answer or tutor differences. [TUTOR downstream](evidence/refresh/downstream.jsonl) exercised 71 and 1,302 tasks, including explicit number contrasts. No credit on the shown or unresolved controls. *Voy a ponerme la blusa porque me gustan* kept plan and pronoun evidence and triggered a number gap. A later carry task in rain furnished fresh number evidence. TUTOR's downstream checker imports the conservative first reader. The common bridge also has the second reading path. These tests use generated observations and synthetic histories, not recordings or people.

The extended [edge trial](evidence/run/edges.json) used 477 cards with independent REUSE labels, 253 approved actionable edges and two different consumers, plan with reference versus desire. 242 approved edges enabled both, 173 using inferred inputs with ten disputes. Removing all reasons or all data yielded none. A deliberately corrupted relation yielded 253 disputed edges in that panel. The [later trial](evidence/refresh/edges.json) had five disputes at the same 173 matches. Its 1,000-row stress kept 1,000 distinct after controls, 786 objects and 40 topics. Later selective review used 985 decisions and still matched 1,998. Keep the original 968-decision comparison fixed.

**Feedback to REUSE.** Supply the selected sense, usable argument structure, source, explicit role and any soft preference. *Esperar* was blocked twice with *attendre, espérer*. One controlled `reading` with role, exact source Spanish, French choice *attendre*, provenance, explicit review and completeness enables both. [Before and after](evidence/refresh/feedback.json) also check an absent role, a guessed reading and a substituted word. This is a proposed optional field. It did not come from the sibling, and the two skips remain in the real count. Authority over a sense must come from the caller. A Boolean on an untrusted record cannot establish it.

The sibling flagged *J’ai envie de être riche*. Reproduced on the fixed inputs, then corrected the shared elision logic for *être*, *écrire*, *habiter* and *hurler*. [Before](evidence/run/before-elision.json) and [after](evidence/run/after-elision.json) join the 245 existing sibling judgments by **both** surfaces. Six remaining meaning warnings on the old data include *visitar el senderismo*. [Latest exact overlap](evidence/refresh/edge-check.json) keeps 169 ordinary, 55 odd and one uncertain. Twenty original judgments retired, including both grammar warnings. Retired strings do not count as fixes. Another 2,037 pairs have no exact judgment. No elision alerts remained under that check.

Optional commands after fetching and inspecting the pinned source objects. These paths are disposable extracts, never merged. Use a separate cache per sibling version. `prepare.sh` is the optional free build-host download step. It is not needed to play the workshop. For no OMW comparison omit the fourth argument to `connected.sh`. The optional similarity experiment used the older prepared 1420bb8 extract and interpreter.

```sh
git fetch --no-tags origin research/REUSE-transfer-A research/TUTOR-transfer-A
reuse=bca9804db42ac443e513df94d2c1f08b85983bec
tutor=810b7c67bba36eed2510fa57f4ac7e0166fe5111
mkdir "$d/reuse" "$d/tutor"
git archive "$reuse" | tar -xf - -C "$d/reuse"
git archive "$tutor" | tar -xf - -C "$d/tutor"
export REUSE_DATA="$d/cache"
bash "$d/reuse/research/REUSE/prepare.sh"
bash "$b/connected.sh" "$d/reuse" "$d/tutor" "$d/connected" "$d/omw/63/omw.jsonl"
python3 -B "$b/report.py" "$d/run" --chain "$d/connected"
```

The earlier full pins for the same workflow are `5d734ebe1d534682acdd1b2012db5bd12a0a46d5` and `f40942763c2f6635d41df0447863071b6dac2c7a`. The initial pair was `1420bb884f6abcd5a3e24bf4fcbd47408b351b4f` with `599ed9c8a7b63f19bb63057b6c4a299ea0085380`. To reproduce the model comparison with a prepared initial cache, run `TOKENIZERS_PARALLELISM=false "$REUSE_DATA/env/bin/python" -B "$b/similarity.py" "$d/initial-reuse"`.

## Handoff decision

Use the workshop for guided practice, topic expansion and collecting precise evidence about particular decisions. Prefer composition when the goal is to reuse an idea in another setting. Existing examples remain cheaper and broader for presenting an intact quotation. Keep unsupported replies neutral, ask for clarification, sample misses, and keep unusual meaning-preserving choices. The workshop has a finite grammar and no robust judgment of arbitrary discourse. The evidence does not warrant automatic mastery, a phone rollout or a learning-effect claim.

A new authoring pack can now be tried immediately. Put public synthetic cards in the schema above in `$d/cards.json`. Run `node "$b/demo.mjs" "$d/Atelier-new.html" "$d/cards.json"`. Extra records must have unique keys and paired forms. Only the public role and sense fields are compiled. Supplemental sessions have isolated storage and no report export for their extra content. The clean replay also builds `$d/run/NewTopics.html` from all four held-out topics and checks every original reply, foil and retry string is absent from the artifact. The separate 360-pixel offline test enters letterpress printing, learns *el componedor*, combines it with travel and a reason, resumes after reload and independently chooses *las abejas obreras* for the radio interview. This is a synthetic end-to-end check. For the next prospective comparison, freeze the engine, collect unrelated bilingual cards before seeing predictions and run `node "$b/import.mjs" "$d/cards.json"`. Price editorial review and misinterpretation on that material before using the system for consequential grading.
