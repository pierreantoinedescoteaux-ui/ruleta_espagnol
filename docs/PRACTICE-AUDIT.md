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
