# REUSE · In progress

Base `aa4dee4747dcf163b8a9bc444f534cb70071691d`, verified against origin/main. No previous research/REUSE history on any fetched ref. X coordinates, A owns language data, C owns exercises. No change in instruction, credit or production behavior.

## Roadmap

1. Baseline complete. See [audit](AUDIT.md). The five A/C suites passed 30 tests. The composition script produced 516 prompts, 936 matches, 1,452 negatives and 936 abstentions. It still excludes the dress in rain.
2. Next, run earlier leads and new intact components. Compare authors' work, valid alternatives, changed meaning and abstention. Keep distance, café, shopping and regular forms for development. Freeze the second topics before tuning. Challenge the first result blind and repeat with fresh controls.
3. Prefer a complete authoring subsystem only if it removes recurring work on a second use without adding silent meaning errors. An adapter that needs one correction per new phrase or loses valid alternatives would reverse that preference. No claim about learning or time savings from a simulation. A and C review and rights clearance precede any product use.

The frozen [cases](cases.json) separate development, holdout and final challenge. Use hold and fresh only after the development run. For the analyzer, null means withhold a unique decision on a homograph or invented word. For dialogue it means no safe branch, including conflicting speech hypotheses. For quantities it means outside positive integer counts 1–999 of a reviewed unit. For relations test a supported affirmative action and its direct object in a statement, including intent and obligation. Exclude questions, negation, uncertainty and unrelated words inside an idiom. Test the specified link only. Labels refer to the supplied sentence, never to whether the combination is possible elsewhere.

### First comparison · in progress

Development only, first run with `./run.sh dev`. 30 existing tests are separate from the trials. Two of seven lemma queries (*dámelo*, *pagarlo*) gained suggestions. One-character tolerance picked the wrong branch on two of nine answers. Both Ink branches restored but our engine still supplied their content and interpretation. Verbecc's no-subject option yielded *pruebo yo*. Stripping the checked subject from the full output preserved *me pruebo*. Local clitic attachment still won 6/6 including abstention. ICU's gendered rules repaired Spanish, but two of eight pairs still differed in French hyphenation. Check spelling conventions independently. spaCy missed two of four positive object links. Next, challenge the top candidates with blinded examples, repair general failures and open the reserved splits. Dependencies remain isolated.

### Revision · in progress

Checkpoint before opening the reserved splits. Inspecting development parses showed sentence-initial *Compro* and *Sirvo* tagged as names. Apertium's unique first-person tags let us prepend *Yo* for a second parse without changing the original sentence. Keep negative statements and questions out of affirmative suggestions. Development link checks moved from 6 to 8/8. Compare French numerals allowing traditional spaces around *et* or rectified hyphens, retaining both written strings. The blind reviewer caught all four seeded errors and passed 16/16 generated pairs, including 21 and 71 minutes. These quantities overlap the reserved split, so report them as cross-context checks, with arepas as the fresh confirmation. Preserve the frozen literal comparison too. For *Voy en metro* test the sensitivity to ambiguity. Next run all controls and the held scenarios, then test the strongest adapter with existing consumers.

### Holdout · in progress

Minute pairs 9/9 valid, both unsupported cases withheld. Earlier gloss comparison understated Ruleta. forms in js/gloss.js include *oí*, *durmieron*, both *fui*. Add that baseline. The parser missed *guardar → guante* through a shared first-person plural and a wrong noun lemma. Try plural context and a unique analysis, rerun existing cases, then freeze and open fresh. [Extra controls](challenge.json) include the reviewer's self-correction and *vino* plus attachment and accent traps. Keep the split before these revisions distinguishable.

### Fresh transfer · in progress

The glossary plus Apertium recovered the six missing lemmas but lexical clitic labels lose surface agreement (*tráemelas* ends in *las*, despite the lemma *lo*). Raw extraction gave 4 wrong sequences on 18 stress cases. Dropping ACX made no difference. ICU emitted a soft hyphen inside *doscientas*. Keep these failures visible, derive observed suffixes from the original text and remove U+00AD from draft counts. Recheck all splits and [unseen confirmation cases](confirm.json). Limit the parser to authoring evidence. A broad negation filter missed an affirmative second clause and the plural guard still missed *guantes*. No growing exception list.

### Export · in progress

The written clitic adapter recovers 9/10 real sequences on the stress set (voseo missed) and 6/6 on confirmation. No proposals for the 12 unrelated or malformed strings. Clean ICU passed its five new numeric confirmations. Two editor fixtures run the existing scenario engine and matcher with drafted minutes and arepas. Actual catalogue registration rejects the new roles. Challenge with the smaller num2words library and [independent author answers](author.json), verify a clean replay and report decisions.
