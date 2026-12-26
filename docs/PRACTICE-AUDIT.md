# Are the recent changes working? · 1.63.0 baseline

The goal is to spend a short session learning useful Spanish and to trust what comes back. The following three risks affect that goal even with perfect navigation. No learner decisions block this run.

| Priority | Assumption to test | Acceptance on every applicable route |
|---|---|---|
| R176 | A successful word, phrase or dialogue always leads to a sensible next prompt. | Count a meaning once per independent answer. Check shared words, alternate meanings, assisted answers, composed expressions, saved review, queued lessons and return after rest. |
| R177 | A wrong answer on a verb task means the learner got the conjugation wrong. | Separate an identifiable different verb at the right tense and person from an actual inflection error. Preserve the latter, guard ambiguous input and test every supported paradigm, including local entries. |
| R178 | Spelling neighbours are the words this learner confuses. | Give real substitutions priority in Mots proches. Keep the fallback for a new learner. Reject ambiguous glosses and synonyms. Check recovery, reload and backup without storing answers. |

## Other recent requests

- The home shortcuts, words by theme, Lexique, bulk placement, verb wall, map and in-app [daily goals](GOALS.md) have executable checks. A target date is an estimate based on app content. An Android home-screen widget is separate.
- [Mots proches](WORDS.md), tagged personal vocabulary and filter/navigation changes exist. A release cannot automatically read personal entries from a phone. A shared export still needs review.
- [Mon voyage](VOYAGE.md) includes five illustrated destinations, clues and a collection. Unlock rules are testable. Whether this is motivating, whether review feels well paced and whether music and speech coexist comfortably on a real phone still require learner feedback.
- Word meanings, accepted alternatives and component credit depend on resolvable senses. Unrestricted paraphrases and arbitrary combinations cannot be scored reliably by a finite offline dictionary.

## Delivery plan

Reproduce failures on the installed baseline, change shared mechanisms, exercise adverse cases and a second consumer, then run mobile, regression, cache-upgrade and offline checks. Compare deployed files against the tested commit. Preserve old progress and avoid speculative rescoring of historical attempts.

## What changed in 1.64.0

The [review sheet](REVIEW.md) groups the recent requests into 27 checks (R149–175). Before this work the sheet listed 26 as Live and the Android widget as Partial. These are implementation labels. The three risks below each affected something the sheet called Live. They outranked another design change because they change which words and verb forms a learner meets every day.

| What went wrong | What the learner gets | Where to check the boundary |
|---|---|---|
| On the 1.63 baseline all 36 guided Cali combinations credited at least one target twice. A stale mistake could return *dos kilómetros* to review even when both components were known. | One independent success per meaning per answer. Familiar, explicitly linked combinations can still appear in sentences. Their own older review dates and stars no longer force them into automatic practice. | Guided Cali, regular dialogue, saved words, vocabulary review, Mes erreurs, hints, backup and return after the next due date. The regular dialogue already guarded against a duplicate streak point. It needed better matching of intended, unambiguous meanings. |
| In a gap for *llego*, *llevo* wrongly counted against the present tense. | On a French cue, review the meaning of *llegar*. A genuine ending mistake like *llegas* still points to conjugation. In the question *¿Cuándo vuelves a Cali?*, using *vienes* preserves the question word. The learner sees the difference between *venir* and *volver*. | French and Spanish cues, gaps, sentence recall, guided practice and structured dialogue. Ambiguous *fui*, other possible translations of *marcher*, changes of person, near future, a visible answer and personal verbs need different treatment. |
| Mots proches generated plausible neighbours without remembering earlier substitutions. | The next eligible personal contrast comes first. See both meanings together. Earlier examples yield to a newly confused pair, and independent recall retires it. | Words, choices, personal vocabulary, verb answers, scope filters, synonyms, backed-up pairs, edited or deleted entries and profiles with no history. |

### How broad is the evidence?

- [Automated checks](../tests/practice-audit.test.mjs) enumerate all 36 guided Cali combinations and all 146 explicitly linked compositions in this release. They also check scope and meaning collisions. Idioms and ambiguous strings need a reviewed link before the app can safely break them up.
- For the 150 built-in verbs, each of the six supported tenses and five person groups is exercised with a known substitution in structured tasks. These 4,500 targets include gaps, both Roulette cues, sentence and dialogue slots. Focused cases verify what actually changes in the saved profile. The exhaustive check uses constructed slots. It does not play thousands of lessons on a phone.
- For 9,747 further infinitives supported on import, each in a simulated personal card, 292,410 automated checks exercise attribution to a local meaning with a controlled replacement. This does not validate every Spanish form against an external reference, test all possible pairs or add any words to the learner's library.
- Historical scores remain intact. Corrections apply going forward, with existing evidence used for selection immediately. A backup cannot tell which old attempts were double-counted.
- [Mechanisms](MECHANISMS.md) documents the defaults and exceptions. [Release notes](DELIVERY.md#rumbo--1640) cover the test runs and upgrade. A simulated mobile browser can check credit and navigation. It cannot measure whether the pace feels right in an actual day of practice.
