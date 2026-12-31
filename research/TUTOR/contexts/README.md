# A second conversation in every topic

**Wave 2 TUTOR research, offline.** The supplemented bank can ask for a different use in all 63 topics. A controlled run went through actual displayed prompts, interpretation and saved decisions for 1,286 of 2,520 entries. At least one entry worked per topic. These are generated combinations tested with simulated learners. The remaining 1,234 entries use the original smaller tasks. The app has not changed.

[Original decision study](../RESULTS-A.md) · [Pre-test plan and failures](PLAN.md) · [Actual exchanges and counts](evidence.json) · [Automatic histories](months.jsonl) · [Input comparison](supply.json)

## Try the learner path

Run `node research/TUTOR/contexts/play.mjs "diez minutos"`. Use a fictional learner. The profile is in memory. The [original client](../REPLAY-A.md) also supports saving a synthetic profile, focus, correction and the rain conversation.

On the new path, press Enter at the model, type *diez minutos*, press Enter, then type *Acabo de*. Neither same-day copy earns independent credit. Type `/jour`, recall both pieces and answer *Acabo de descubrir que el tren llega en diez minutos.* Learn the plan with Enter and *a*. Type `/semaine`, then *a*. The partner asks *¿Qué deberían saber tus amigos?* The only message to pass on in French is *La pièce de théâtre commence dans dix minutes.*

* *Voy a contarles que la obra de teatro empieza en diez minutos.* demonstrates the phrase and the plan.
* *Les contaré que la obra de teatro empieza en diez minutos.* also gets the message across. The tutor keeps the phrase and offers a separate plan exercise. In ten other replies the reported clause itself still demonstrates the plan.
* `/aide` supplies the model. Seeing it, leaving and coming back to use different wording later can still show recall, but cannot establish a first encounter with that situation. A free reply in `/libre` can change the subject. A different piece of news on a constrained turn stays ungraded. `/suite` returns to automatic Continue, `/objectif` revisits the chosen goal and `/quitter` exits.

## Where the content came from

The original course had generated replies for 1,199 entries in 49 primary topics. The 14 missing topics had 322 candidate entries. Compare the same keys, using the first curriculum topic as owner. For COMPOSE the columns measure at least one or two distinct context labels returned by actual offers. For bilingual search they measure distinct source topics outside the target topic. Neither count is a tutor result.

| Source | At least one | At least two | Topics with two |
|---|---:|---:|---:|
| COMPOSE declared | 27 | 27 | 3 |
| Inferred | 20 | 20 | 2 |
| Hybrid | 123 | 41 | 3 |
| Missing | 0 | 0 | 0 |
| Bilingual search | 139 | 97 | 12 |
| Reviewed pairs including modal complements | 47 | 47 | 14 |

The last row is the narrower end-to-end test. There are another 40 accepted pairs elsewhere. Eighty-five targets use two withheld parallel examples from different topics in different speech acts. Both actors and circumstances can vary. Two conditional expressions take fresh activity phrases from paired first-person examples instead. The generator uses existing authored clauses in new combinations. Source topic labels can be misleading, so the prompt gives the actual content. Odd but grammatical meanings remain eligible, including discovering one's own travel habits. The change from a full theatre to a diary full of memories is useful.

A first method accepted *entrada* as a first course in a doorway and transformed commands into ungrammatical statements. A reviewer broke the next one with a different use of *solo*, two cars differing only in owner and a verb inside a relative clause. Requiring a finite main predicate, matching bilingual spans, changing the immediate surroundings, excluding ambiguous labels and reserving essential recall examples reduced the pool. These filters cannot certify meaning. The fingerprints in [reviewed.json](reviewed.json) bind the reviewed data to the identity, source labels, cues, propositions, evidence and alternatives. Run `review.mjs` to inspect proposals. An unreviewed pairing gets ordinary practice until a reviewer accepts its check value. No unit scheduling edits. A changed source gloss and a deleted translation remove their two pairs in [attacks.mjs](attacks.mjs). With evidence turned off, no additional pairs are admitted.

The bank withholds 170 source utterances across 165 carriers, including duplicated occurrences, and tests for leakage through examples, tips, models and variants. The number of full tasks goes from 6,737 to 6,742, a net gain of five. The gain comes from changing the situation in which the learner uses the same idea. No original generated target or concealed basic retrieval was lost. Use the bank from the start of a synthetic history. Older histories lack complete records of sentence fragments seen elsewhere and cannot guarantee those fragments are fresh.

## What the checks establish

[prove.mjs](prove.mjs) exercises prerequisite retrieval, teaching, immediate fading, later recall, guided production and a delayed reply for all 87 additions. It branches the same history for help, alternatives, correction, save and restore, unrelated answers, renaming and abandonment. It then reruns the 1,199 earlier keys through actual requests, with their prerequisites exercised and the answer key as a cooperative speaker. Each counted key needs two changed replies, a delay, actual credit and a recorded transfer. This is a supply check. Only the 87 additions get the expanded branch tests here.

The independent reviewer found a further exploit on all 87. Showing the later model and abandoning it disqualified the literal answer but left a paraphrase eligible. [session.mjs](session.mjs) binds a revealed opportunity to all accepted wordings without replacing the wording observed. The regression shows a full model on day 110 and a different answer on day 127, after the ordinary seven-day mask expires. It keeps independent recall and gives zero new-context credit. Consumers must use the session display and answer functions with [deliver.mjs](deliver.mjs) for this guarantee.

The reviewer independently reran seven attacks on each pair at `d3f9773`. All 87 fresh controls transferred, and none of the 609 repeats or assisted trials transferred. A fresh valid paraphrase, *Les diré que la obra de teatro empieza dentro de diez minutos*, remained unrecognized. It earned neither a penalty nor credit. A separate check found that binding a request to its original intention discarded an incoming partial hint. The binding now keeps this disclosure. Giving away *voy a viajar* also masks evidence for the plan embedded in it. [prove.mjs](prove.mjs) exercises these boundaries for every new key.

A second test hides task identities, models and answers from [speaker.mjs](speaker.mjs). It has the original parallel dictionary, including the withheld clauses, and a few Spanish constructions. This intentionally tests whether the prompt specifies enough meaning to select and compose a reply. It does not test learning the vocabulary. The first speaker resolved 84 delayed prompts. A cue naming the requested reaction and a dictionary lookup from the adverb root resolved the remaining three. The resulting speaker produces both directed replies and the reduced follow-up for 87/87. With only a free invitation it selects 0/87. This preserves the difference between being able to **recognize** a volunteered use and eliciting a particular target. Fresh three-entry cases involving a purple hat and inexpensive bread generate proposals without acquiring permission to score them. The raw Spanish observer remains finite.

## Automatic Continue over 180 days

No target-specific scheduling calls after initialization. A cold start and three heavy returning histories have 13 days off and monthly restore. Returning profiles take a real basic exercise on every key at day zero, a synthetic backlog stress test. No one has to take that test in the client. The same bilingual speaker sees only the displayed opening and cue for each supplementary exchange. Other exercises receive cooperative answers. Both directions of the comparison use the same full bank and turn budget. The comparison was frozen at `1342b31`. The clean run at `d3f9773` also tests the abandonment fix.

| Turns per active day | New, ordinary → reserved | Completed pairs, ordinary → reserved | Replaced reviews | Days overdue, ordinary p95 / max | Reserved p95 / max |
|---|---:|---:|---:|---:|---:|
| 12 cold | 342 → 344 | 14 → 14 | 10 | 15 / 17 | 15 / 17 |
| 48 returning | 33 → 33 | 77 → 83 | 61 | 19 / 36 | 18 / 34 |
| 37 returning | 33 → 33 | 78 → 86 | 64 | 49 / 53 | 49 / 54 |
| 28 returning, held back | 33 → 33 | 50 → 87 | 66 | 81 / 95 | 90 / 96 |

A completed pair requires independently credited use of the first situation followed at least seven days later by independently credited use of the second with a recorded transfer gain. A single profile need not reach all 63 topics. The 87 additional pairs span 27 topics. Wait is the unfinished deadline age on day 180 across all memory keys, including zero for keys not overdue. These are calendar days. New counts introductions including constructions and forms. The 33 returning introductions are gaps left after the initial basic attempts.

Simply keeping the second use hidden after a disclosure left all four pair counts unchanged. The optional reservation method brings forward a second use only after an independent first use and a clean week. It may replace an established review. It preserves the ordinary selector for lessons, first attempts, follow-ups, repairs and focus. The supplemented client uses it for Continue. **Tradeoff** — at 28 turns the final p95 wait grew by nine days. No guarantee of clearing an overloaded queue. The original policy and the passive comparison remain runnable. Monthly log columns are cumulative introductions, targets served, delayed gains on second replies and completed pairs. The failed list includes correct but supplied replies.

## Economics and reproducibility

No network, model downloads, personal profiles or per-turn services in the local path. On this host one run took 615 ms for catalog import and 2,274 ms for building and indexing. Selection after warm-up took 1.17 / 3.73 / 7.64 ms at p50 / p95 / p99 over 640 requests. A profile of 3,191 events used 1,309,982 bytes in JSON. Process RSS was 244,617,216 bytes, including the runtime, catalog and build data. This is desktop research, without a phone memory or battery test.

The supplement required no new examples per unit. The admission check still costs review. At one pair judgment per accepted key alone, 100 usable results require 100 checks, or 500 / 1,500 / 6,000 seconds at an assumed 5 / 15 / 60 seconds each. The research process cost more. Counting the initial 135, the independent 14-pair sample, a 93-pair Spanish pass, 88 bilingual pairs, five changed pairs, two replacements and ten alternative checks gives at least 347 inspections including repeated work. That is about 399 per 100 final pairs. This lower bound excludes programming, the later attack rounds and the original catalog. The tenfold editorial saving did not hold for this heterogeneous set. The [original narrower audit](../RESULTS-A.md) priced sampling separately. A safe low-cost route still needs trustworthy sense and role evidence upstream.

Use Node 24.22.3 and Python 3 at the repository root. All commands except the optional COMPOSE comparison use the checkout alone.

```sh
t=research/TUTOR/contexts
out=$(mktemp -d)
node "$t/attacks.mjs"
node "$t/prove.mjs" > "$out/proof.json"
cmp "$t/evidence.json" "$out/proof.json"
node "$t/continue.mjs" > "$out/months.jsonl"
cmp "$t/months.jsonl" "$out/months.jsonl"
node "$t/measure.mjs"
node "$t/review.mjs" > "$out/review.jsonl"
sh research/TUTOR/verify-transfer.sh "$out/standard"
```

The original frozen and refreshed sibling comparisons remain in [the main study](../RESULTS-A.md). After those runs, COMPOSE `66bd292dcad930950fbfd71c8f06dfd3a5fd3072` supplied the separate read-only offer test. Run `node research/TUTOR/contexts/providers.mjs /absolute/path/to/that/checkout` and compare against `supply.json`. REUSE `ba0b2d89277e07900f4116c414638016ad2a7ef9` was checked separately. No sibling source edits or live dependency. For an additional independent replication, freeze the source cards before review, withhold the new batch, run the proposal printer and measure review time and errors on accepted and omitted pairs separately.
