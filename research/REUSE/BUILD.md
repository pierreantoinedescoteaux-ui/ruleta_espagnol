# REUSE · Build 2

Build a pipeline that cheaply discovers reusable knowledge about Spanish words, meanings and situations across all 2,520 entries and 63 topics. Work backward from adding a new unit without hand-linking its vocabulary. Combine existing tools and data, prove the quality on untouched topics and measure the human work still required.

**First decision.** What needs to be inferred just once for a new word to become useful in many contexts, and how can we keep errors and review work affordable? Before choosing technology or running comparison tests, write your answer and work backward from the learner outcome through the necessary capabilities, biggest cost and riskiest assumption. Make those predictions falsifiable. Then build, test and revise them.

**Before starting, read [the depth and exit checks](../scale/DEPTH.md) and [your regression cases](regressions.json).** The earlier report is a starting point. Run `python3 -B research/scale/depth.py REUSE` before your final review.

The hardest claim is useful new situational knowledge. Require a source or model to predict previously unobserved combinations for a new use case, then test a batch that breaks its favorite shortcut. Try a second mechanism and measure a hybrid. Compare against topic membership and lexical overlap. Excellent number spellings and verb splits are worth keeping, but leave the semantic goal open until it is tested at scale. Show how a generator uses actual results without per-item patching.

**Active assignment.** Read [the shared scale and cost instructions](../scale/README.md) and follow them with this brief. They replace the first experiment's scope and stopping rule. Use `python3 -B scripts/areas.py REUSE` for the relevant project context. Write only under `research/REUSE/`. The original REPORT.md remains a baseline. Start with BUILD-STATUS.md if it exists.

## What has to become cheap

Imagine adding a hiking unit and immediately being able to ask for something wearable, something that can get wet, an action involving it and a plausible reason. Or ask which parts of *levantarme* are already familiar to someone who knows *levantar*. Where does that knowledge come from if nobody hand-tags each example? How can one decision apply to a whole class while keeping ambiguous senses separate?

**Deliver an executable data pipeline.** Reverse-engineer the minimum information needed by a generator, which sources already encode it, what can be inferred in batches, what can be shared and which residue truly needs attention. Optimize the cost of useful coverage as the catalog grows. You can replace the earlier pipeline completely.

## What to build on

The [first audit](AUDIT.md) and [comparison](REPORT.md) screened 14 options and executed eight. ICU drafted 21/21 quantity pairs. Apertium helped split attached pronouns. The spaCy hybrid got 11/13 specified action–object links and then 2/4 harder ones. It extracted existing evidence. The remaining opportunity is predicting useful relationships beyond examples already seen. ConceptNet was inspected only. GF sentence compilation and parsing belonged to COMPOSE and still do. Reuse its lexicon information or exported requirements where useful. Avoid rebuilding its grammar.

An independent check recovered 16/16 chosen attached forms and abstained on six controls. The ICU exporter let another component expand from 4 to 30 duration spans with two additional unit records. Neither proves semantic coverage. Keep both as useful components and look for higher leverage.

## Build backward from consumers

- **Catalog to knowledge.** Ingest the whole catalog by stable meaning, including expressions, polysemy, functional words and morphology. Produce a usable index, incremental updater and query interface for offline use. Preserve bilingual labels, provenance, confidence or uncertainty, applicability and exceptions. Avoid assigning an identical relation to every card in a topic. Separate a form relation, shared construction, sense-specific equivalence, possible action and likely situation. A phrase or irregular verb may need a different method than a concrete noun.
- **Search for leverage.** Look beyond the previous shortlist. Run substantial upstream functionality. Compare lexical/commonsense graphs, inference from corpora or examples, and a genuinely different semantic approach such as multilingual embeddings or a local model where feasible. Look for reusable mappings between actions and roles. Try inexpensive batch inference followed by deterministic checks, source agreement, inheritance with exceptions or another better idea. Log actual attempts, rights, costs and why a promising path failed. If size or access gets in the way, investigate subsets, cached exports, a different model or a different source. A library comparison alone is incomplete.
- **Validate discoveries.** Compare with topic-only and simple lookup baselines. Freeze classes of relations before seeing expansion results. Measure coverage, precision, omissions and conflicts per relation, topic and source. Sample accepted, rejected and unknown pairs as well as hard negatives and rare senses. Test whether a new combination is plausible when the source sentence itself is withheld. Compare with and without the strongest source. Similarity alone cannot authorize synonym acceptance, a hard ban or learner credit.
- **Reduce review.** Try reviewing a group or a rule once, detecting exceptions, routing only doubtful cases and auditing samples of automatic proposals. Quantify residual errors, high-confidence failures and labor saved or added. Keep region and style preferences soft. Track source terms separately for code, data and derived outputs. Give an offline redistribution-safe fallback and rebuild instructions when inputs cannot travel.

## How to tell it scales

Use the [shared runs](../scale/README.md). Aim for useful evidence across thousands of keys, dozens of topics and several distinct relation types. A catalog row copied unchanged, an empty annotation or a tag inherited solely from the source topic is not a discovery. Demonstrate transfer beyond clothes and produce, including at least one non-noun family. Import new units without editing the extractor for each word. Compare setup, incremental compute, review decisions and expected correction cost per 100 verified useful relationships. Include the effect of unseen senses and conflicting data.

Demonstrate two independent uses of the same index. Feed a real task generator from a pinned COMPOSE version or a thin adapter, and separately support a learner-facing lookup or diagnostic such as verb decomposition. Quantify how many newly viable tasks or useful diagnostics replace manual work. Make the cheapest usable pipeline runnable from scratch and again as an incremental update. Export relation records and a query example. Leave final grading and scheduling to the other owners.
