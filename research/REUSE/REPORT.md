# REUSE · Finished

**Adopt ICU's number formatter for offline draft preparation. Pilot Apertium for missing attached forms. Keep Ruleta's conjugator, dialogue engine and answer decisions.** On 21 positive quantity requests the existing recipes covered 7, a small local extension produced 12 and the ICU adapter produced all 21. That removes nine phrase drafts beyond the extension. Editors still select content, identify senses and approve the wording. No measured human time saving, learning effect or production change.

Base `aa4dee4747dcf163b8a9bc444f534cb70071691d`, Ritmo 1.94.4. Verified against remote main at checkout and again at handoff. No previous REUSE report or patch found on any fetched ref. Scope is [REUSE](../../docs/RESEARCH-GOALS.md#reuse), X coordinating A and C. All changes are here. No production changes, shared record edits, real learner data, remote inference, merge or push.

[Retrospective audit](AUDIT.md) · [Ranked screen with versions, terms and costs](SCREEN.md) · [Full denominators](results.tsv) · [Blind review](REVIEW.md) · [Bilingual dialogue examples](examples.json)

## Reproduce

From the repository root on x86-64 Debian 13 with libicu76, libxml2, Bash, curl, dpkg-deb, Python 3.12 with venv, Node 24.22.3 and npm 11.19.1, run

```sh
bash research/REUSE/run.sh
```

The first run uses network access to download pinned inputs to a new temporary directory. npm lifecycle scripts are disabled. Python wheels, Debian archives and standalone upstream sources are integrity checked. No sudo, global installs, credentials or learner files. Keep the printed directory for offline replay with `REUSE_CACHE=/absolute/path/to/that/directory bash research/REUSE/run.sh`. Use only a trusted cache from this version. Append `dev`, `hold` or `fresh` to isolate a primary split. Only the full run includes the supplemental challenges, export checks, comparisons to the recorded outputs and focused Node tests.

The temporary directory contains per-case `results.json`, `results.tsv`, `examples.json`, `drafts.jsonl`, the shuffled reviewer packet, composition and morphology logs and `tests.txt`. Only compact evidence is tracked. A clean run took 163 s including installation and focused tests while the repository checkpoint ran. About 535 MiB including the environment, build inputs and caches. A separate cached run took about 40 s including tests. Different machines and network conditions will vary. One replay exposed a one-byte change in Ink save size due to a clock seed. The probe now fixes the seed. The scores and branches were unchanged.

For the winning adapter alone, `python3 -B research/REUSE/counts.py min 1 21 41` needs only Python and system ICU 76. It prints JSONL drafts with provenance, unset identity and no credit. Unsupported quantities emit `null`. The test unit vocabulary is deliberately small. No upstream data files have been copied into the app.

## Evidence and local roadmap

| Checkpoint | Decision and evidence |
|---|---|
| Baseline and plan, fe63790 | [Audit first](AUDIT.md). Prefer an intact subsystem if it removes work on another unit without silent meaning errors. One-off fixes for each new phrase would reverse that choice. The first five A/C suites passed 30 tests. Composition reproduced 516 prompts, 936 matches, 1,452 negatives and 936 abstentions. A dress in rain remains excluded. The old npm verb run reproduced 9/18 vs 18/18 locally. |
| Cases, 611c349 and first run, 88925b7 | Froze [development, holdout and fresh examples](cases.json) before the comparison. Only shopping, café and distance used for initial adjustments. Each comparison uses the same cases and reviewed alternatives. Reference forms are used only for evaluation, except the explicitly identified existing coverage check. |
| Revision, c593ddc and 12fd69f | Challenged defaults with a separate reviewer. Reopened the complete glossary baseline. Kept minute examples shown to the reviewer as transfer checks. Their overlap prevents calling those quantities fully unseen. Added [stress cases](challenge.json) before running the fresh food set. The parser revision after the sports set makes that set a regression for the final parser. |
| Confirmation, b8941f9 and d0d186a | Caught invisible hyphenation and lexical vs surface pronouns. Reserved [new confirmation cases](confirm.json), then repaired and reran all controls. The late num2words comparison also used the peer's [independent written pairs](author.json). The reviewer was a separate agent. |
| Finished | Fourteen leads screened, eight executed in the new comparisons, plus historic controls. Full run checks saved TSV and JSON, two fixture consumers and 65 focused tests. Separately `python3 -B scripts/checkpoint.py --check` passed the tracking and data checks and 186 Node test files. These test populations overlap. No browser, phone or release claim. |

Hold live adoption until A clears the specific outputs and C verifies registered terms. D and G must review any identity or progress change. The experiment needs none. On resume use the run above to reproduce. Further research needs a new question. The last section proposes one.

## Ranked decisions

These are observations on deliberately small, synthetic cases. Each cell counts correct positive decisions, incorrect proposals and omissions separately. A correct abstention never inflates positive coverage. [The TSV](results.tsv) breaks out all splits. A wrong form counts once under wrong, an unanswered positive under miss, a withheld negative under withheld. Index 0 is a real choice. Different jobs have different denominators.

| Priority | Component and scope | Comparison and decision |
|---|---|---|
| 1 | ICU, bilingual authoring | Clean 21/21 positive phrases, 0 wrong, 0 missing. All six unsupported inputs withheld. Both language defaults together got 7/21. **Adopt for draft export** on a compatible editor host. |
| 2 | Apertium, attached pronouns | Glossary 8/14 roots, plus a one-suffix rule 10/14, plus the analyzer instead 14/14. All seven ambiguous or invented controls withheld with the combined route. **Pilot missing entries only.** |
| 3 | spaCy plus Apertium, relations | Revised 11/13 links, 0 wrong among 13 distractors, 2 missing. Further challenge 2/4 links, 0/2 distractors accepted. **Revise for editorial suggestions only.** |
| 4 | num2words, bilingual alternative | 7/21 directly, 21/21 after our own agreement rules. **Keep as a cross-check.** It matches traditional French spacing directly. ICU owns the harder grammar internally. |
| 5 | inkjs, conversation | All 6 first branches restored and all 12 keep/swap traces retained the expected plan. **Defer replacement.** No new interpretation or teaching capability. |
| 6 | Verbecc, conjugation | 15/17 target spellings, one traditional spelling, one missing verb. Local extension 17/17. **Keep local.** |
| 7 | LibreLingo, short input | 10/13 choices, 7 unsafe decisions among 16 controls, 3 omissions. Stricter wrapper 9/13, 0 unsafe, 4 omissions. **Stop for grading.** |
| 8 | RapidFuzz, interpretation | Ratio ≥90 got 9/13 with 10 unsafe, 4 omissions. At 100 it still committed both conflicting transcripts. **Stop for intent.** |

The [screen](SCREEN.md) ranks six further inspected options and distinguishes code and data rights, installation, execution, adaptation and experimental integration. None of the leading components covers scheduling. The earlier FSRS and wordfreq findings stand. GF composition remains with COMPOSE.

## What changed the decision

### Counts and two consumers

The task gives a positive integer 1–999 and a reviewed unit, with separate gender and noun forms in each language. No inference from Spanish spelling or French articles. In [dialogue.mjs](dialogue.mjs), `ruleta` checks whether the reference measure already has components via `wordParts` or a registered theme-27 quantity. This measures existing coverage. The stronger `localCount` uses the actual `spokenNumber` and quantity cards, plus a small study extension for one and 21. It has no reference phrase as input. All methods use the same unit and range guard. Rejecting 0, a fraction, a negative, an unregistered metre (danger of confusing the metro), a million and a string tests our boundary.

| Valid requests | Already covered | Local extension | ICU default | Gendered ICU before cleanup | Clean ICU |
|---|---:|---:|---:|---:|---:|
| Distance, 6 | 3 | 5 | 3 | 6 | 6 |
| Minutes, 9 | 3 | 4 | 2 | 9 | 9 |
| Arepas, 6 | 1 | 3 | 2 | 5 | 6 |
| Later confirmation, 5 | 0 | 0 | 1 | 2 | 5 |

[ICU adapter](counts.py) calls the complete rule-based spellout engine under `es_CO` and `fr_FR`. Default *uno kilómetro* changes to *un kilómetro*. Choose the cardinal gender independently for *veintiún minutos / vingt-et-une minutes* and *veintiuna arepas / vingt-et-une arepas*. Remove only U+00AD inserted inside some Spanish hundreds, including *doscientas*. Preserve accents. On the 21 primary phrases, the gender setting alone matched 14 literal references, 20 allowing the reviewed French spelling variants. After cleanup, 15 literal and 21 with the alternatives. The comparator only interchanges hyphens around *et* with spaces. It is separate from learner acceptance.

The [second implementation](probe.py) uses the original num2words cardinal API plus Spanish final-one, hundreds and French feminine-one adjustments. The two adapted systems agreed on all 2,997 in-range pairs. This catches differences between algorithms. It provides no independent evidence for unreviewed combinations. Prefer ICU on the existing editor host because it keeps those language rules upstream. For a different host the wheel is a serious alternative. Neither tool makes a French speaker understand the distinction.

The [blind pass](REVIEW.md) found all four seeded errors and accepted 16/16 generated proposals. The reviewer took 4 and 3 agent seconds to author eight other pairs per unit, and 3 and 3 agent seconds to review ten proposals per unit. The tasks differ. No payback estimate. On the second use the unit itself costs one reviewed record. The manual work that remains includes checking both sides against digits, approving the noun's exact sense, editing unusual scenarios and registering only useful terms.

[Export test](export_check.mjs) checks the **real failure** first. `domainGoals` refuses new bilingual terms absent from the catalog. Two cloned in-memory slot pools then exercise the existing `generateScenario`, saved draw replay and `matchIntent`. Four full replies and four alternatives took the intended branches. Two agreement errors and two conflicting alternatives left the decision open. *Quiero pedir veintiuna arepas* goes to *¿Es para llevar?* but does not demonstrate *preferir*. The original task definitions stay usable. The scenario still supplies both options. These are isolated consumer checks without an approved ID, user interface, persisted grade or real registration.

### Lemmas, clitics and semantic relationships

[Analyzer probe](probe.py) compiles the upstream Spanish metadictionary with its own converter and runs `lt-proc` on each word. The unchanged first reading gets all 14 desired roots but falsely resolves 4/7 controls, including *fui*. Collapsing readings only when they agree on one lemma avoids those four. A unique lemma can still have several meanings.

The single-result policy around `exactSenses` and `translatedForms` got six positive roots, eight omissions and one unsafe decision. It would resolve *fui* to *ir*. That is a **study shortcut**. `glossForms` also knows *ser*, *oí* and *durmieron*. The stronger comparison unions both indexes. The one-suffix baseline requires a locally resolved infinitive. The combined adapter adds a suggestion only if both the indexes and `readingGloss` lack one. It recovers *dámelo*, *pagarlo*, *despidiéndome*, *sentarnos*, *haciéndolo* and *tráemelas*. No translation or permission to merge senses follows from this.

- On the extra 18 surface checks, copying lexical labels got 4/10 sequences right, 4 wrong and 2 missing. Without the optional equivalences file the outcome was identical. The *lo* analysis of *tráemelas* carries feminine plural tags. *Confírmaselo* can have underlying *le*. Using those labels as the written endings would change the lesson.
- Require all readings to agree on the verb and number of attached pronouns. Recover the corresponding written suffix from the original. Now 9/10 on stress and 6/6 on confirmation, none proposed on the 8+4 controls. The one-suffix rule got 2/10 and 1/6. Two stress successes already had glosses. Seven of eight missing real ones gained candidates. *Llevátelo* (voseo) was missed. Keep it uncertain. A surface *se* still cannot decide indirect object vs reflexive.
- Semantic task asks whether the sentence affirms a specified action and object. Ruleta's authored slots and `wordLinks` do not offer arbitrary dependency extraction. The `bag` comparator is an experimental co-occurrence search over real dictionary and conjugation functions. It found 13/13 links and falsely suggested 12/13 distractors, including a cup receiving coffee. Raw spaCy direct objects got 8/13, one false affirmation and five omissions. Only the specified link is scored. Other extracted links remain in the raw trace, including *repar* for *reparar*.
- First-person *Compro* and *Sirvo* looked like proper names. When readings agree, the adapter supplies a subject to a second parse, checks noun lemmas, follows coordinated objects and withholds questions, negative and conditional statements. Correct on 4/4 development positives, 4/5 sports and 3/4 food. *No quiero preparar la cena* no longer proposes an affirmative plan. *Guantes* has multiple analyses and the parser returned *guant*. *En la cocina corto las papas* still missed. The reviewer challenge separates *venir* from *comprar vino* but misses the affirmative clause in *No compro pan, pero sí compro leche*. Stop before turning this into a larger collection of exceptions. This extracts evidence from supplied text. It cannot judge an unseen combination's acceptability, infer a situation or assign a sense ID.

### Verbs, short input and dialogue

- Use actual `resolveVerb` and `conjugate` for the requested simple present and preterite forms. The baseline renders 7/17 and leaves the 10 pronominal infinitives unresolved. Individual authored lessons may already teach them. A small wrapper strips *-se* from these selected lemmas, conjugates the supported root and prepends the person clitic. 17/17 with three nonce verbs withheld. This says nothing about unfamiliar lemma eligibility, clitic placement in commands or the intended sense.
- Verbecc's default first launch trained a model for about 28 s and wrote an 83 MiB archive with a convergence warning. Replays explicitly disable prediction. Use the complete conjugator and map the five persons, skipping *vos* and *vosotros*. With `conjugate_pronouns=False`, *pruebo yo* lost *me*. Removing only the checked subject from the full output restored *me pruebo* and all five held pronominal examples. *Desacelerar* remained absent. *Se rió* misses current *se rio* in the spelling check, with no meaning loss. Both local and external routes withheld all three invented verbs.
- All intent methods get the real `replyForms` for the first decision in themes 25, 15 and 27. Ruleta's `matchIntent` took 10/13 intended options and no unsafe branch on 16 controls. It abstained on *Me quedo con el rojo*, *Voy en metro* and *Para mí, dos*. Counting the ambiguous metro statement as unsupported yields 10/12 and no errors on 17 controls. No automatic negative grade is implied.
- The exact LibreLingo ShortInput evaluator was invoked per option, requiring a unique match. Its one-edit tolerance accepted *Prefiere* for *Prefiero* and *dos crepas* for *dos arepas*. Five errors were on text alone and two came from ignoring conflicting hypotheses. The stricter wrapper requires no spelling suggestion and rejects incompatible alternatives. That also loses a valid punctuation-free response. RapidFuzz's best ratio loses meaning under negation. A perfect text match alone cannot arbitrate competing speech hypotheses. An extra six cases gave the same 1/3 choices and 0/3 unsafe outcomes for Ruleta and both LibreLingo approaches. A corrected proposal, *El azul… no, perdón, el rojo*, remains unresolved.
- Initial preference tasks had the same follow-up whichever option won. The final [Ink comparison](dialogue.mjs) uses the identical opening in each compromise task, with genuinely different second turns. It compiles the first two decisions, serializes after choosing, restores, and checks both keeping and switching against the app's third turn. Choosing bus then changing to metro retains *No, quiero tomar el metro*. Programs used 1,371–1,425 bytes and intermediate saves 517–527 bytes with fixed seed. Ink preserved state. The app still supplied bilingual text, acceptable variants and interpretation. No integration benefit demonstrated for existing conversations.

## Proposed feedback for X

| Area and outcome | Reusable finding and counterexample | Dependency and release condition |
|---|---|---|
| A → C, R273 | Use complete ICU rules for reviewed units. A single order breaks the fixed plural *arepas* frame. | A supplies approved bilingual surfaces and licenses. C registers eligible slots, confirms singular and plural with two real tasks and replays offline. Discard drafts on failure. |
| A → C/D/G, R105 and R128 | Use consensus morphology to propose missing forms. *Vino*, *fui* and *se* can still point to different decisions. | A supplies stable sense IDs and provenance. C tests conflicting contexts. D and G verify existing keys, reload and undo before any saved effect. No proposed reassignment. |
| C → D, R273 and R275 | Keep reviewed intent matching. A valid elliptical order avoids the target verb and a one-letter change can select a different food. | C must return what was supplied, observed and unresolved. D must show no inferred credit on alternatives or help. Keep speech choice independent. No learner or deployment approval implied. |

**Strongest next experiment.** Have two bilingual editors independently prepare matched new batches of counts and durations with and without the draft exporter, swapping methods on a second unit. Include singular service requests, regional French variants, ambiguous units, agreement changes and deliberately mismatched digits. Time setup, review, rejections, corrections and actual registration. Blind-check the results in two registered tasks. Reconsider adoption if the [previously proposed](../../docs/REUSE.md#original-experiment-design) 30% recurring editorial saving fails to materialize at equal accuracy, or if any meaning or progress key is corrupted.
