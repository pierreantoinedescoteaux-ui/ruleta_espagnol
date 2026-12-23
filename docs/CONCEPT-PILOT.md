# What a translation model can contribute to Ruleta

**R128 · 23 December 2026 · Offline experiment on the [1.53 trial snapshot](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/tree/d84bea80f3af93befd42d590e1904176f5d8abd1)**

**Use the models to suggest words. Require evidence for each meaning and each acceptable answer.** We reused a translation model’s internal representation directly. It helped find the expected Spanish expression. Its vectors still treated “Sara sent a message to Pablo” as closer to “Pablo sent a message to Sara” than a correct paraphrase. No cards, grading rules, learner data or releases changed.

## The learner’s theft example is already in WordNet

We found the exact relationship in the imported source. The card *Quiero denunciar el robo de mi tarjeta* mentions a stolen card and leaves the circumstances open. Both models selected the broader meaning. This was a separate spot check after the main analysis.

| WordNet 3.0 concept | Spanish examples | French label | Required detail |
|---|---|---|---|
| Theft · 00780889-n | robo, hurto | vol | Something was taken unlawfully |
| Robbery · 00781685-n | robo, atraco | vol | Theft involving a threat of violence |

WordNet links the second concept to the first as a more specific case. The example shows why we need two links. A word points to one or more meanings. A meaning can point to a broader meaning. Even the same pair of words, *robo* and *vol*, appears at both levels. Store the links and check what the prompt actually requires. The [source documentation](LEXICAL-SOURCES.md#sources-and-reuse) covers the Spanish and French data.

## Three questions, three tests

### 1. Given French, can we find the course’s Spanish wording?

In each of 1,000 trials we hid the pairing, supplied the part of speech and searched the Spanish labels in the sample. The expected label was always available. Count the first result as a match if it reproduces the course label after case, whitespace at the edges, apostrophe and Unicode normalization. Valid alternatives can score as misses.

| Method | Matches | Attempts |
|---|---:|---:|
| WordNet, only when one Spanish label fits | 419 | 428 |
| Multilingual E5 | 692 | 1,000 |
| WordNet first, then E5 | 799 | 1,000 |
| Same with Marian reordering close calls | 836 | 1,000 |
| NLLB translation encoder | 883 | 1,000 |
| WordNet first, then NLLB | 900 | 1,000 |
| Same with Marian reordering close calls | **913** | 1,000 |

The expected answer appeared in NLLB’s first five suggestions **963** times, compared with 808 for E5. On the combined NLLB path Marian reconsidered 102 prompts, fixing 26 and displacing 13 correct choices. On the E5 path it reconsidered 413, fixing 63 and displacing 26. These numbers measure retrieval inside a known course. A new import can lack the right candidate entirely.

**Selective review.** Marian changed E5’s first choice 168 times. For a fixed sample of 50 of these, the AI reviewer saw only the French cue and the five options in alphabetical order. It chose 27 answers, all matching the card, flagged eight as ambiguous and found no appropriate option for 15. Marian alone matched 24 of the 50. This was a diagnostic by the same assistant, with possible prior exposure to course content. It does not measure independent human accuracy or editorial time saved.

### 2. Given the word and its example, can we identify the intended meaning?

WordNet supplied 4,003 distinct candidate concepts across 863 cards. The other 137 had no Spanish match. The table counts shared **concepts** for an already paired card. The first test counted matching Spanish **labels** in the whole pool. One label can have several concepts.

The assistant reviewed 32 examples per available group with the rankings and source agreement hidden. It could select any matching definition or leave the answer empty. The same judgments were used for every comparison. Shared-first means restrict suggestions to concepts linked to both languages when possible.

| Shared concepts | Cards | Reviewed | No suitable option | E5 | Shared-first E5 | NLLB | Shared-first NLLB |
|---|---:|---:|---:|---:|---:|---:|---:|
| Exactly one | 246 | 32 | 1 | 27 | 30 | 28 | 30 |
| Several | 469 | 32 | 1 | 18 | 22 | 19 | 21 |
| None, Spanish candidates available | 148 | 32 | 6 | 12 | 12 | 18 | 18 |
| No Spanish match | 137 | — | — | — | — | — | — |
| Total | 1,000 | 96 | 8 | 57 | **64** | 65 | **69** |

The two shared-first methods agreed on 65 reviewed cards and were right on 52 of those. Both picked a filing cabinet for *el archivo* in *¿Puedes abrir el archivo?* with *le fichier*. The right concept can be missing or excluded by a misleading link. The review deliberately gave different-sized groups equal space and excluded unmapped cards. **69/96 cannot be extrapolated to the course.**

Among 863 NLLB shared-first proposals, 719 had a direct broader concept and 619 had another Spanish label. These are leads for editors. None became approved synonyms. The samples are too small to establish a general advantage for one model on sense selection.

### 3. Does the answer keep the facts?

Each [test case](../data/meaning-contrasts.tsv) contains a French prompt, a Spanish reference, a valid rewording and a near miss. The first 16 examples set the pass thresholds. These results use the other 16. Pairwise preference asks the model to choose between two replies. Grading asks it to judge one reply in isolation.

| Method | Preferred valid reply | Valid replies passed | Changed replies passed |
|---|---:|---:|---:|
| E5 | 8/16 | 7/16 | 4/16 |
| NLLB encoder | 11/16 | — | — |
| Marian translation score | 14/16 | 12/16 | 1/16 |
| Require E5 and Marian to pass | — | 5/16 | 0/16 |

Marian distinguished the sender from the recipient. It still preferred fifty minutes to a quarter hour for fifteen minutes. It ranked 8 a.m. above 8 p.m. but passed both. Requiring both models to pass rejected 11 legitimate replies. These are targeted failure checks, too few to estimate real learner error rates.

## Where the graph helps

- Give each spelling its language and each meaning its own ID. Link the French theft sense of *voler* to the Spanish theft sense of *robar*. The flight sense links to *volar*. A concept may have several broader concepts.
- Keep broader and narrower links separate from approved alternatives. *Me robaron la billetera* can report a theft. For *On m’a volé mon portefeuille sous la menace d’un pistolet*, omitting the threat loses required information. Adding a weapon to an unspecified theft invents a fact.
- Store the prompt’s required roles and facts once per dialogue turn. Examples include sender, recipient, time, quantity, negation and whether a threat was stated. Record which expressions work for that meaning and grammatical pattern. Require a valid paraphrase and a near miss before approving a new rule. Credit the actual form the learner produced.
- Record the source of each suggestion. Leave uncertain links unresolved. For grading, measure corrected rejections and new false accepts before widening a rule.

## Reusing the map

**Follow-up · [The 1.54.0 trial](MEANING-MAP.md)** uses these three ideas on existing course cards. The table below records the goals of the original experiment.

The next question is how much teaching and categorization one reviewed meaning can support. The 913 matches above measured word retrieval. Looking again at the same 1,000 cards, 520 NLLB shared-first proposals had both another Spanish label and a direct broader concept. This counts possible links. It cannot establish how many are natural synonyms, work in conversation or fit a course category.

**Existing example.** Both approaches proposed WordNet 3.0 concept 02769748-n for *la mochila*. It includes *morral* and has *bag* as a parent. The trial’s [reviewed expressions](../js/phrase-variants.js) already connect *la mochila* from hiking and *el morral* from lost property. Neither ranking used the reviewed group as a lookup table. The following are planned uses.

| Use | Check with the same meaning | Evidence to keep |
|---|---|---|
| R129 · Synonym practice | Ask in Spanish for another way to say *mochila* in a hiking sentence. Offer a short note on Colombian *morral*. A broad label like *bolsa* does not identify a backpack. | Can the learner produce each expression independently? |
| R130 · Dialogue variation | Vary *Perdí la mochila negra* and *Perdí el morral negro*. Keep agreement, the identified item and the color consistent in follow-up turns. | Count distinct natural variants that preserve the requested facts. |
| R131 · Category assignment | Suggest *Bags* from the broader concept. Keep hiking and lost property as separate, potentially overlapping uses. A bag alone does not imply either situation. | On unseen imports, compare assigned categories with reviewed ones. Report wrong placements, missing placements and abstentions separately. |

Keep one shared meaning with links to expressions, their usage and their grammatical forms. An expression can be worth teaching even when it cannot replace another in a particular sentence. Reuse this evidence across activities without granting recall for a word the learner has never produced.

## Method and replay

[Script](../scripts/concept_pilot.py) · [Sense judgments](../data/concept-review.json) · [Shortlist judgments](../data/meaning-review.json) · [Source terms](LEXICAL-SOURCES.md#sources-and-reuse)

The sample takes the first 1,000 distinct ES–FR pairs ordered by a fixed hash of the card ID after filtering 2,111 active cards to eligible parts of speech. It contains 760 nouns, 107 verbs, 98 adjectives and 35 adverbs, with 998 distinct Spanish labels and 995 French cues. For WordNet lookups we strip leading noun articles and split French variants. We keep the original cues for scoring. No user history enters the run.

- [E5-small](https://huggingface.co/intfloat/multilingual-e5-small) compares normalized averages of token vectors. The sense query includes the bilingual label and example. The candidates are English WordNet headwords and definitions.
- [Marian](https://huggingface.co/Helsinki-NLP/opus-mt-es-fr) scores the likelihood of the same French prompt given each Spanish option. Normalize curly apostrophes for its tokenizer. Reorder the top five only when there is no unique database label and the gap between the first two vector scores is below 0.04. For sentence grading, compare each score to the reference, normalize Marian by French token count and maximize balanced accuracy on the first 16 cases. In a tie choose the stricter cutoff.
- [NLLB-200 distilled 600M](https://huggingface.co/facebook/nllb-200-distilled-600M) was an exploratory follow-up with judgments fixed. Average the last encoder states over content tokens, normalize, then compare by cosine. For concept selection combine separately normalized Spanish and French example vectors and compare with English definitions. Subtracting per-language means yielded 881 label matches against 883 raw. No retraining or weight reconstruction. **Noncommercial research only.** Check rights before using any model or lexical source in production.

The scripts ran locally on CPU without a per-word API call. AI judgment was limited to the small reviews and the design of examples. On this machine the first E5 run including graph scoring and Marian took about 77 seconds. The full NLLB follow-up took about eight minutes while other processes were running. Both exclude downloads and editorial review. These timings do not establish relative speed, token savings or production cost.

<details>
<summary>Repeat from the pinned snapshot</summary>

Use Bash, Node and Python 3.12. Follow [WordNet setup](LEXICAL-SOURCES.md#reproduce-outside-the-repository) for the two language tables and archive in an external $dir. From [model setup](SCALE-REPLAY.md) use only the virtual environment, dependency installs and pinned Marian and NLLB downloads in $work. Include tokenizers 0.22.2. Only the tokenizer and encoder are required for NLLB. Skip the earlier studies and extra corpora. Work from the current repository root.

~~~sh
set -eu
export TOKENIZERS_PARALLELISM=false OPENBLAS_NUM_THREADS=1
py="$work/env/bin/python"
tar -xzf "$dir/wn.tar.gz" -C "$dir" dict/data.{noun,verb,adj,adv}
mkdir -p "$dir/e5" "$dir/snapshot"
model=https://huggingface.co/Xenova/multilingual-e5-small/resolve/761b726dd34fb83930e26aab4e9ac3899aa1fa78
for f in tokenizer.json onnx/model_quantized.onnx
do
  curl -fsSL "$model/$f" -o "$dir/e5/${f##*/}"
done
git archive d84bea80f3af93befd42d590e1904176f5d8abd1 | tar -x -C "$dir/snapshot"
(cd "$dir/snapshot" && node scripts/metadata.mjs --check --out "$dir/base")
pilot() { "$py" -B scripts/concept_pilot.py "$dir" "$@"; }
pilot
pilot --show 1 96
pilot --contrasts "$work/mt"
pilot --score "$work/mt"
pilot --shortlist
pilot --encoder "$work/nllb" --score "$work/mt"
pilot --report
~~~

Inspect the definitions before revealing rankings when repeating the review. An empty list means no suitable definition. For the shortlist, a question mark means uncertain and a dash means none fit. The report checks for changed inputs and review IDs. Keep the downloaded data, generated definitions and raw predictions outside the repository.

</details>
