# Offline Spanish morphology probe

Run with Node 24.22.3 and npm 11.19.1. Copy this folder to a temporary directory, install once there and pass the absolute path to a Ruleta checkout (tested at 9761834).

```sh
npm ci --ignore-scripts --no-audit --no-fund
sh run.sh /path/to/ruleta-plan
```

The script uses local files only after installation. Node permissions limit filesystem access and subprocesses. No inference, accounts, learner state or app writes. The script prints exact matches and at most 12 mismatches per group. It reports differences and exits successfully on a completed comparison. A passing process is not a claim of correct language.

The three spanish-* npm 3.4.0 packages declare Apache-2.0. spanish-words wraps rosaenlg-gender-es 4.4.0 and rosaenlg-pluralize-es 4.4.0 (MIT), the latter uses remove-accents 0.4.4 (MIT). npm flags all except remove-accents as deprecated. The gender package credits Wiktionary exceptions. Review data rights before considering redistribution. The packages run unchanged, without importing their source files into the app.

The examples were deliberately selected for difficulty. Both gender approaches match 20 of 22 senses. Ruleta abstains twice, the package confidently assigns masculine to both the kite and capital city. Number and adjective errors persist when switching from naming objects to expressing preferences. The eight phrases repeat in that second context. The adjective comparison stretches a prototype color rule beyond its intended scope. The 2,200 course forms measure cross-system agreement only. The trial leaves grading, mobile performance and learner transfer untested.
