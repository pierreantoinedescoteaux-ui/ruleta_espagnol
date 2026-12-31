# Continue into a new conversation

**Engineering result for TUTOR • R270, R274, R277, R279.** A single offline tutor can introduce new material, protect an independent attempt, repair one error, honor a chosen review and return to the intended lesson. In a controlled comparison it did this at every catalog position. With the separately reviewed [topic material](contexts/README.md), at least one delayed exchange worked in each of 63 topics. The delayed exchange was available for **1,286 of 2,520 entries**. Keep the other entries in direct practice, contextual sentences or smaller questions. Use the targeted policy for mixed practice. There is no permanent mastery assignment.

This is synthetic research. Actual learning, attention costs on a phone and general interpretation of spontaneous Spanish remain untested. The proposed tenfold reduction in total review labor failed. No single learner covered the whole catalog in six months.

[Pre-test assumptions and failed builds](BUILD-STATUS.md#new-feasibility-checkpoint--before-any-rerun) · [Matched positions](evidence/continuation/positions.json) · [Controlled input comparison](evidence/inputs.json) · [Independent challenges](evidence/continuation/trials.json) · [Visible lessons](evidence/continuation/study.json) · [All 308 runs](evidence/continuation/months.csv)

## Run locally

From the repository root with Node 24 and Python 3. Use only synthetic examples. No installation, login, trained model or network is needed for these paths.

```sh
T=research/TUTOR
X=$(mktemp -d)
sh "$T/verify-transfer.sh" "$X/core"
sh "$T/verify-positions.sh" "$X/positions"
node "$T/play.mjs" "$X/learner.json" 63 --topics
```

Try `/nouvelle diez minutos`. Press Enter, answer *diez minutos*, press Enter, then answer *Acabo de*. Both forms were supplied today. Type `/jour`, retrieve the two parts and answer *Acabo de descubrir que el tren llega en diez minutos.* Quit with `/quitter`, then run the same command. Type `/semaine`, `/suite diez minutos`, Enter, `/jour`, then *a*. The partner asks *¿Qué deberían saber tus amigos?* from the French news that a play begins in ten minutes. *Voy a contarles que la obra de teatro empieza en diez minutos* uses the time phrase in another intention. The test restores the saved state and verifies one delayed gain on day 10.

Use `/préparer` for guided rain, `/pluie` for the complete exchange, `/envie`, `/durée`, `/passé abrir`, `/présent abrir`, `/thème Vêtements et boutiques` and `/retour`. The client has two persons per available tense and five supported verbs. Try `/indice`, `/aide`, `/sans`, `/annuler` and `/silence`. Keep a separate synthetic file for each configuration. Without an extra argument the client uses the basic course. Replace `--topics` with `research/TUTOR/workshop.jsonl` for the data import and `/atelier`. See [the original replay](REPLAY-A.md) for module calls, locked clock setup and the two historical reserve checks.

## Same partner, different next decisions

The partner asks *¿Qué ropa elegirás para mañana?* The cue requests *Si mañana llueve, voy a ponerme las botas rojas que compré ayer porque me gustan más que las negras.* Here is what changes after replaying the same history up to the answer.

| Learner evidence | Next decision |
|---|---|
| No prior evidence | Show a missing decision in French, then a different gap. When the word alone is missing teach that word. |
| Correct on all seven hidden decisions | Continue to the next goal. On day 180 of the cold history it was *Le bus arrive dans dix minutes.* |
| *me gusta más que las negras* | Retain the six other decisions. Ask *Me ___ los libros* and rejoin. |
| *las botas rojos* | Retain number and ask *los cuadernos ___*. |
| *voy a poner las botas* | Check the action. No automatic reflexive penalty. |
| *prefiero las rojas a las negras* | Accept the preference and five decisions. Leave *gustar* and the specific comparison open. |
| Full model, copy, undo and retry | Zero independent gain from the model. Withdrawing the event preserves the disclosure. |

[checks.mjs](checks.mjs) branches seven ways on three goals and records the week in `$X/core/weeks.json`. A moved clitic works. Wearing a dress in rain is fine. An umbrella can be carried. Supplies reuse comparison and past without wearing anything. *Quiero correr* communicates the wish and leaves *tener ganas de* unverified. Its new setting is a café. *Hace … que* can bypass *desde hace*. A week with intervening practice can postpone the next transfer opportunity. [The construction import](evidence/expansion.json) adds three cards and one obligation record with two purposes, one gap and an alternative. It reuses 24 aligned actions. Day 105 accepts *Debo bordar una flor* for the action. Day 119 exercises *tener que* in an excuse about sanding a door. No gain is inferred for an unspoken action.

**Demonstrated at every course frontier.** [positions.mjs](positions.mjs) holds the path fixed across six histories at each key. It rotates the starting item between groups, practices prior skills on separate dates, branches on day 120 and interposes chosen past practice on day 121. First preserve focus, then isolate and return on days 122–123 if needed. All 12,600 detours rejoined. All 15,120 branches reached the intended introduction on day 125. The same histories are reused across keys. These are deterministic counterfactuals, not independent subjects.

Follow the number-error branch through a masked retry, targeted recall on day 130, guided use on day 145 and requested transfer on day 175. There were 2,519 hidden recalls. The cue for the object pronoun *la* could supply the answer. With just the common prerequisites, 1,284 pairs worked across 61 topics. Two modal targets needed previously unknown complements. Teaching and checking the four dependencies supplied by the task took 12 extra turns across those two histories. The revised run produced 1,286 pairs in 63 topics. Revealing each of the 1,286 models earned zero. The script supplies answers, requests the later exercises explicitly and checks actual readings and saved decisions. It measures opportunity. The [separate contexts experiment](contexts/README.md) contributed 87 reviewed pairs, a reservation option and disclosure checks. Those are concurrent work on the same branch. The persistent client uses these with `--topics`.

**Base bank.** [Depth](coverage.jsonl) and [counts](evidence/reach.json) cover all keys. There were 2,516 distinct actions in 63 topics, comprising 1,248 sentences, 1,199 replies, 64 gaps and five short recalls. Three cue collisions and one visible or unverified target stay excluded. Distinct actions by first batch were 231/231, 592/593, 1,356/1,358, 142/142 and 195/196. The basic controlled run had 1,199 changed lexical matches in 49 topics with a named French subject. The cross-topic magazine experiment gave 638, 70 and 91 pairs in the final three additions with an older shop anchor. A strained comparison can still be grammatical. Neither measure establishes that learners can invent those answers.

## Automatic progression and price of support

[Actual text-level histories](evidence/journey.json) use Continue and scripted responses, with monthly snapshots, reloads and a twelve-day break. The cold path reached 320 introductions, 59 joined replies and 210 delayed target successes in 2,028 turns. A restored placement with 2,430 prior responses and tied deadlines gave zero stage-57 replies with the old ordering. Stable tie dispersion yielded 62 at 57 and 40 at 63. On staggered dates the results were 64 and 104 with dispersion versus 66 and 107 without. Keep the tie rule for mass restores. It has no general advantage on staggered histories.

The [synthetic memory model](learner.mjs) is separate from selection. At clean 411af46, seed 29837, 308 runs covered 586,946 decisions. The seven profiles, turn and estimated time budgets, alternatives and four memory worlds for the two stress profiles are in [the CSV](evidence/continuation/months.csv) and [targeted profile traces](evidence/continuation/profiles.json). The subsequent unresolved-text diagnostic is outside that model. The script gave zero detected help-credit or focus violations. The independent attacks below found errors beyond those counters.

Persistent difficulty, 2,160 turns in 180 days. The common day-187 unseen simulated sample includes all 2,550 course targets, including untouched material. Its last column shows modeled successes and the subset with earlier independent evidence. Prompt returns include aided retries within two calendar days. Wait includes outstanding deadlines, in active dates. Strict counts exclude any shown decision.

| Policy | New / no independent attempt | Prompt / misses | Wait p95 / worst | Delayed hits / opportunities | Strict hits | Probe / evidenced |
|---|---:|---:|---:|---:|---:|---:|
| App components | 766 / 614 | 535 / 536 | 135 / 152 | 0 / 0 | 0 | 108 / 27 |
| First-round split | 769 / 355 | 345 / 577 | 79 / 86 | 6 / 9 | 6 | 129 / 59 |
| Fixed mix | 354 / 160 | 826 / 844 | 87 / 112 | 6 / 17 | 5 | 55 / 34 |
| Renew deadlines | 282 / 45 | 243 / 668 | 28 / 30 | 62 / 94 | 61 | 105 / 89 |
| Protect first retrieval | 276 / 10 | 296 / 611 | 34 / 37 | 64 / 99 | 62 | 107 / 98 |
| Targeted support | 281 / 10 | 298 / 599 | 35 / 39 | 85 / 122 | 67 | 110 / 104 |
| FSRS clock | 322 / 75 | 435 / 740 | 46 / 51 | 29 / 68 | 26 | 87 / 74 |

The targeted setting offered 52 responses with three or more decisions, including 26 scaffolded and 38 magazine tasks. Protect alone had zero such responses. More liberal support tied targeted here. Targeted introduced 117 after the halfway point, left 2,269 course targets untouched and had seven immediate repeats. It cost an estimated 1,353 learner seconds per 100 turns, 81.2 minutes per month, or 29,226 / 85 ≈ 344 seconds of total practice per successful delayed opportunity. Times use 6–40 seconds per task. The tenfold labor challenge concerns editorial work separately.

* Under equal available time, split gave 927 introductions, 442 without an independent attempt and 150/68 simulated probe hits. Targeted gave 245, 13 and 97/90 respectively, plus 72/103 delayed hits versus 4/5. Full app and first-round sessions are approximated with their scheduling components.
* Under high context cost, targeted dropped to 23/87 delayed hits. With slow forgetting, protect beat targeted on strict hits 107 to 89. A strong learner reached 352 new and 265/266 delayed. The fully assisted learner saw 287 new with **zero** evidenced probe hits. The 2,450-item prior placement finished the 100 remaining introductions but waited up to 153 active dates. A 35-day break still left 228 new and 75/128 delayed. The low-activity profile saw 33 new and 12/22 delayed in 240 turns.
* The isolated locked ts-fsrs 6.0.1 trial scheduled an Easy at 53.87 days, even in the first-hint control. The guarded comparator scheduled 4.78 days on independent use and left the hint unrated. The combined alternatives did not win the mixed objective. The offline path needs neither a clock package nor network inference.
* Worst targeted p95 selection was 2.386 ms and p99 4.123 ms on this host, maximum 88.664 ms. Largest targeted saved state was 2,030,223 bytes and slowest reload 29.506 ms. The full comparison took 205 seconds with concurrent tests. Queue scans and restoring the log cost more at high placement. The desktop measurements do not bound phone latency. No paid calls.

Reproduce the full clock comparison after the optional [locked setup](REPLAY-A.md#controlled-replays). Omit the final argument for only the dependency-free policies.

```sh
node "$T/months.mjs" 63 29837 "$X/rows" full "$S"
python3 -B "$T/summarize.py" "$X" "$X/rows"
```

## What the sibling inputs actually changed

**Frozen comparison.** At 230fc70 (COMPOSE) and f1958f2 (REUSE), 9 of 12 raw readings matched the reference exactly. Three were unknown. The two printed quantity options earned no credit. [Frozen readings](evidence/frozen.json) and [counterfactuals](evidence/inputs.json) retain the actual next exercises. On *me gusta las botas rojas* the verified and finite observers choose number with color preserved. A missing observation requests reformulation. An unflagged reversed observation wrongly credits number and asks for color. Rejecting uncertainty and using corroboration prevents that example. A confidently false trusted input remains unsafe. Relationships can suggest a known contrast, with no credit to the new form. Missing or malformed roles fall back to retrieval.

**Later read-only comparison.** [Real CONNECT output](evidence/continuation/report.json) and [downstream decisions](evidence/continuation/downstream.jsonl) at COMPOSE 66bd292 and REUSE ba0b2d8. Both returned 12 supported public observations with no reported differences. The reference and discovered request populations differ, so compare conditional coverage. The discovered path generated 1,302 tasks from 1,304 offers, including repeats. The shared checker found 1,254 after its surface filter. The consumer deduplicates normalized Spanish separately, admitting 1,297 after two missing and five repeats. All 1,302 canonical models gave a lexical observation. No full-copy or neutral control earned credit. Of the agreement perturbations, 1,264 led to number contrast and 38 remained open. The 71 reference tasks gave 71 contrasts. The [narrower independent admission screen](evidence/continuation/gate.json) removes source examples and checks another provider, a mutation, disclosure, a changed application and a bypass. It retained 113, 252, 624, 60 and 85 pairs across consecutive batches.

**Automatic Continue.** [feed-replay.mjs](feed-replay.mjs) registers the whole supply against the same path with two extra dependencies for the recipient and reason. There are 12 opportunities per active day for 180 dates, a ten-day break, chosen past practice and monthly restores. The reader consumes the actual answer in memory. In the dictionary arm, only the short invitations go to a simple speaker using the opening, French cue, dictionary and earlier phrases. The other turns use controlled examples, mistakes or help. Strict requires prior identified production, a new response and context, a week since the target's last attempt and relevant disclosure, a met message and all expected decisions independently credited on the new turn.

| Source and speaker | New / after day 90 | First imported invitations | Short / produced | Strict lexical uses | Number repair / exact rejoin |
|---|---:|---:|---:|---:|---:|
| Missing | 342 / 156 | 0 | 0 / 0 | 0 | 0 / 0 |
| Reference and dictionary | 341 / 155 | 35 | 21 / 14 | 13 | 2 / 2 |
| Discovered and dictionary | 329 / 147 | 181 | 88 / 75 | 70 | 15 / 15 |

Without the feed there were still 249 delayed local gains. [Full traces and controls](evidence/continuation/feed.json) include the scripted arms, which scored 12 and 52 strict respectively. Sibling output is conditional draft material, including potentially implausible roles.

**Remove the dictionary.** [study.mjs](study.mjs) allows the speaker to read the vocabulary teaching lines and explicitly revealed worked exchanges. It supplies the reason construction, number rule and phrase extraction strategy. Every imported full-cue answer is shown and earns zero. Every imported short turn is produced without task IDs, hidden examples or a preloaded lexicon. Other curriculum turns are still controlled successes. Both controls, words alone and phrases alone, gave zero on the same short prompts.

* On reference inputs, 290 visible lexical lessons and 49 displays, 14/17 readable short replies, 12 strict across seven words. On discovered inputs, 258 lexical lessons and 219 displays, 96/98 readable, **57 strict across 34 words**, 26 after day 90. In 52/57 the first matching condition and action example also occurred at least seven days earlier. The delay criterion applies to the vocabulary. It does not require a week without practice on every grammatical part.
* Day 48 teaches *la zanahoria*. Day 83 shows a mango at the market. Day 92 asks *¿Cuál es tu elección para comer? Explica tu elección.* with *Si le marché ouvre… · la carotte*. The answer *Si abre el mercado, voy a comer la zanahoria porque me gusta* earns six decisions. This is a new combination. The speaker is a deterministic program with perfect memory of its displayed entries.
* An independent agent checked the 69 strict answers, including a bikini in cold weather and running in pajamas. No clear grammar or sense error found there. Of the 57 discovered cases, 49 used *ponerme*, four *comer*, three *llevar* and one *tomar*. Concentration, repeated frames and correlated evidence limit generalization. This is not a spontaneous learner success rate.

[Safety attacks](evidence/continuation/safety.json) forced further revisions. *Las medias* could be a legitimate synonym while failing to demonstrate *los calcetines*. Match the actual lexical span, preserve number and withhold the unspoken word. *Me gusta* after plural objects can refer to an action. Conversely *me gustan* after *relacionar las ideas* can refer to the ideas. Ask what the speaker liked, persist the choice without independent credit and return to the selected interpretation. All 244 choices across 122 ambiguous invitations were checked both immediately and after reload on a new date. Explicit plural controls, 704 other activity controls, six regional swaps, 168 cross-bank exposure cases and five malformed pairings are separate. A fresh contrast between organizing jars and preparing rice exercised both sides. The plural detector is a bounded heuristic. The reader cannot resolve arbitrary antecedents.

### Reproduce the linked run

First follow the [fixed archive instructions](REPLAY-A.md#read-only-sibling-checks) through the frozen comparison. For the later run inspect the named code before execution. Preparing the optional cache needs free downloads, about 448 MiB on disk here. Use a previously prepared directory to run offline. The base and reviewed-topic clients need none of it.

```sh
C=$(mktemp -d)
R=$(mktemp -d)
C1=66bd292dcad930950fbfd71c8f06dfd3a5fd3072
R1=ba0b2d89277e07900f4116c414638016ad2a7ef9
git fetch --no-tags origin "$C1" "$R1"
git archive "$C1" js research/scale research/COMPOSE | tar -x -C "$C"
git archive "$R1" js research/scale research/REUSE | tar -x -C "$R"
export REUSE_DATA=$(mktemp -d)
bash "$R/research/REUSE/prepare.sh"
sh "$T/verify-linked.sh" "$C" "$R" "$X/linked"
node "$T/play.mjs" "$X/speaker.json" 63 --feed "$X/linked/chain.json" "$C"
```

The wrapper invokes the real `transfer.py CONNECT --stage 63`, census, two-reader gate, downstream consumer, safety attacks, automatic replay and lesson-only experiment. In the client try `/situation les bas en nylon (Espagne)` and *Si mañana llueve, voy a ponerme las medias de nailon porque me gusta.* Choose *la acción* and resume. For integration use [register and readTurn](feed.mjs), call present on display, submit once per ID with a monotone date and save the event projection. Help and unknowns must travel with the observation. A bare lexical status without a bound span cannot grant the word. The script loads JS only from an explicitly supplied, reviewed checkout. There is no implicit sibling activation, learner transcript, reward, application migration or deployment.

## What survived fresh material

**Provenance.** The fresh checkout started at 930aef42650fbf4f6c2f3815f09908f5a47fb6be. The requested destination already existed at 810b7c6 with 14 linear research commits. I preserved that history and concurrent studies. My plan preceded reruns at 1f93787. The public stage reserves had already been seen. I regenerated the historical first passes at 44791f6 and bb15b6e and matched all eight snapshot hashes. [Previous results](RESULTS-A.md) are historical. Use the new counts here. At clean e4113a4 the TUTOR adapter at 51, 57 and 63 had no reported differences, depth matched all 12 regressions, and both linked and topic wrappers matched the evidence. Core, topic and linked runs took about 48, 36 and 29 seconds respectively with concurrent work. Stage 63 bank construction took 649 ms and census process RSS was about 166 MB. No production edits.

Independent agents authored the new synthetic packs and unexpected replies. Predictions preceded access to the judgments for each pack. Original authors also checked the rendered chains. They are independent of the implementation, without independent double labeling. There were 11 subject labels across five packs. Two labels concerned bees. A four-card sailing follow-up was separate. [Prediction hashes and judgment aggregates](evidence/continuation/trials.json) preserve hashes, exclusions and classifications. Raw reserve files remain outside Git. Retests on the same data are development results.

| Freeze | New subjects | Cards | Pairs first → final | Final outside exact overlap | Agreement first → final | UDPipe |
|---|---|---:|---:|---:|---:|---:|
| 2f55a99 A | Community radio, pottery, life in a building | 30 | 22 → 23 | 21 | 3 → 12 / 12 | 9 |
| 581b62b B | Bees, puppets, family photos | 30 | 21 → 24 | 23 | 5 → 8 / 12 | 6 |
| 17362c8 C | Movable type, apiary terminology | 20 | 18 → 19 | 16 | 5 → 10 / 16 | 11 |
| f37082c D | Geology, astronomy | 16 | 9 → 16 | 15 | 10 → 11 / 18 | 14 |
| fbce922 E | Mechanical watchmaking | 10 | 10 → 10 | 10 | 10 → 10 / 12 | 9 |

* The planned chain explicitly supplies five prior decisions in the final harness, introduces the new item on day 128, asks for recall on 129, combines on 134 and requests a changed use on 150. It also tries a full disclosure. Earlier builds used four prerequisites before adding condition. The 106 cards yielded 98 recalls and 92 final controlled pairs. Eight duplicates and six missing pairs remained. The overlap test compares normalized forms, glosses and examples against the base. Its 85 surviving pairs can still share meaning or a frame. The benchmark skips duplicate keys. The interactive importer rejects a duplicate batch so that existing progress is protected.
* The first reader abstained on every unexpected A response. Three happened to require a probe. A later build accepted *la función que cumple la música* as a theatrical performance. Withhold the noun on a bare free answer, retain separately supported agreement, and keep a French intention on the later lexical prompt. This also protects the watch sense of *volante* when the reply is about a truck. An earlier future transplant produced *voy a saludar al portero cuando llego*. That future needs *llegue*. Preserve the authored habitual context instead. Three qualified nouns and four multiword plans recovered in D. A whole plan is a single decision.
* Across the five first exposures there were 33/70 matching number decisions. Final development scored 51/70, including correctly withheld judgments, with 19 additional abstentions and zero detected false number credit or penalties. The finite reader left **all 56 clear word uses** in this free-reply challenge uncredited, as well as 14 uncertain ones. This is a large recognition gap. On A–D the extra lexical question recovered six useful invitations and one tangential question about the geological sense of *falla*. It changed no original grade. It added no invitations on E. Overall, 15/56 positive terms became the next target. The new checks suppress immediate echoes and later copies, and require a new independent answer. A question is not evidence.
* For comparison I ran ufal.udpipe 1.4.0.1 (MPL 2.0) on Spanish AnCora UD 2.5 with [parse-trial.py](parse-trial.py). The single nominal-subject rule matched 49/70, with three false credits and one false penalty. A repair and a coordinated reply fooled it. The tutor uses guarded head-number cues. The approximately 20 MiB [build-time model](https://raw.githubusercontent.com/jwijffels/udpipe.models.ud.2.5/17d6bbfb7f138f9ba2cf04692f15d892becf0246/inst/udpipe-ud-2.5-191206/spanish-ancora-ud-2.5-191206.udpipe) (CC BY-NC-SA 4.0, SHA-256 `eb7c37977de18072d1f63740c06c588620d48b51dc0c0d0a3604a21db12600fc`) and 16 MiB environment stay external. No runtime dependency.
* Separate adversarial work found identical sentences earning transfer under a renamed scene, repeated alternative answers, out-of-order disclosure, corrected hints and an undone event being accepted again. The tests in [integrity.mjs](integrity.mjs) cover the exercised cases, including fresh plural heads and ambiguous homonyms. Keys, disclosure dates, matched exercise members and compact model identifiers survive reload. The model identifier is a conservative duplicate screen, not semantic equivalence. Trusted observers still have to identify the actual decision.

### Price of an expansion

**Failed for exhaustive inspection.** The unit here is one usable chain of two exchanges with an attributable delayed target. Scheduling edits per added topic were zero. Inputs were already bilingual. Data authoring, independent review and runtime are different costs.

* A and B had 60 inspections including omissions, 42 usable first chains including 11 awkward ones, and one grammar failure. C had 18 usable retained chains in 20 inspections, nine thin or context-dependent. D had nine usable, generic pairs from 16, then seven inspected recoveries. Four additional sailing cards were independently exercised and read. E had ten usable pairs, four awkward and eight requiring their qualifier or domain. No clear bilingual meaning failure was identified in those retained examples with their cues. The recurring article prompt is repetitive.
* This yields **117 chain inspections for 90 independently reviewed successes**, or 130 inspections per 100. At assumed 5 / 15 / 60 seconds per inspection that costs 650 / 1,950 / 7,800 seconds. Six additional recovered A–C pairs were checked by the implementer. Including those gives 123/96 or 128.1 per 100, conditional on intended context. These are judgment counts and lower bounds on labor. No break-even versus five seconds per fully authored output at any of those inspection prices.
* Preparing the challenges separately took 110 card records with example pairs, 70 unexpected answers and 140 labels, plus a neutral control. Independent safety checks included 69 lesson-only replies, 11 reverse-agreement cases and earlier exploratory readings. Repeated regression execution, fixes, earlier audits and the original curriculum are additional work. No paid calls or timed human trial. The [87 reviewed supplements](contexts/README.md#economics-and-reproducibility) separately required at least 347 inspections including repeated work. Do not mix those with challenge-pack costs.
* **Conditional sampling only.** The [historical audit](evidence/cost.json) cost 285 and 212.8 decisions per 100 inspected results at stages 57 and 63. Its narrower stratified sample would have used 8.33 and 6.98. The refreshed screen admits 60 and 85 with five and six sample slots, or 8.33 and 7.06 per 100 candidates. One previous admission is gone. With 600 seconds setup and a five-second alternative, the latter would break even after 130, 153 or 785 comparable outputs at the three assumed rates. Those figures assume equal quality, trusted senses and no new exceptions. The sample has no measured error bound. Do not replace substantive review on that basis.

### Repeat with unseen material

Have a separate author prepare JSONL cards with `kind` set to `card`, plus `topic`, `es`, `fr`, `example` and `translation`. Ask for unexpected answers to *¿Qué destacarías de esta historia?* in a file with only `answer`. Seal a second aligned file with the same answers, the Spanish entry in `es`, the `number` judgment (independent, miss, probe or bypassed) and `word` (independent or probe). Record the first predictions before reading the second file. Use new filenames for each freeze.

```sh
git rev-parse HEAD
node "$T/challenge.mjs" "$PACK" "$ANSWERS" > "$X/first.json"
node "$T/score.mjs" "$X/first.json" "$REFERENCE" > "$X/first-score.json"
# After a revision, repeat with the same inputs for development.
node "$T/challenge.mjs" "$PACK" "$ANSWERS" > "$X/retest.json"
python3 -B "$T/trial.py" "$REFERENCE" "$X/first.json" "$X/retest.json"
# Optional parser in a separate licensed environment
"$UD_PYTHON" "$T/parse-trial.py" "$UD_MODEL" < "$ANSWERS" > "$X/parsed.jsonl"
python3 -B "$T/trial.py" "$REFERENCE" "$X/first.json" "$X/retest.json" "$X/parsed.jsonl"
```

**Next discriminating experiment.** In a new domain with two senses of the same head, compare the current separate lexical probe against a COMPOSE observation that supplies an independently attested disambiguating complement. Keep an unseen alternate sense, an uninformative utterance and a full-help control. Count wrong-sense credit, additional confirmed uses and the extra checks per usable chain. The current system can ask again. It cannot recover arbitrary intended meaning from an indistinguishable utterance.
