# Bilingual context search

The offline [candidate finder](../scripts/mine-contexts.py) returned **5,801 direct Spanish–French links across 5,401 Spanish sentence IDs** in the snapshot used for [the reuse audit](REUSE.md). Each pair counts once per matching topic. Several translations can share one Spanish sentence. Counts measure potential review material, with no guarantee of suitability.

| Topic | Links | Topic | Links |
|---|---:|---|---:|
| Café and ordering | 710 | Transport | 528 |
| Directions | 315 | Family | 1,492 |
| Travel | 335 | Feelings | 499 |
| Opinions | 1,222 | Running | 69 |
| Gym | 8 | Hiking and mountains | 53 |
| Dance | 48 | Music | 380 |
| Dating | 87 | Culture | 87 |
| Montréal | 0 | Housing | 48 |
| Urban life and planning | 105 | History | 135 |

The script streams the detailed exports, indexes only matching candidates and joins direct links. A topic requires a whole-word cue on both sides. It keeps attributed Spanish sentences of 3–8 words and French translations of 3–12 words. A first pass excludes digits, links, selected names, some Spain-specific forms and a short list of sensitive terms. A date can still mean an appointment, and a story can match history. Review sense, register, dialect, safety and level before selecting examples. Write original material for sparse or missing contexts.

## Reproduce privately

Use the [Spanish](https://downloads.tatoeba.org/exports/per_language/spa/) and [French](https://downloads.tatoeba.org/exports/per_language/fra/) Tatoeba detailed sentence exports and Spanish-to-French direct links. Put the three bzip2-compressed TSVs outside the repository under the filenames below. New snapshots will change the results.

| Filename | Source | SHA-256 |
|---|---|---|
| spa | spa_sentences_detailed | `727197de7bc6303dfb566e913a829ee2a4b5950a51fda6225ebcd7021260f8f7` |
| fra | fra_sentences_detailed | `d353c3f11199300d199045209b666648e39888022772602ec9c8d37697947558` |
| pairs | spa-fra_links | `fb7d97fdfd2cde05eeadc406d1ec2501ecd503eed1c12aff8e1ac912cb853beb` |

```sh
python3 scripts/mine-contexts.py /tmp/ruleta-research
python3 scripts/mine-contexts.py /tmp/ruleta-research --out /tmp/ruleta-candidates.jsonl
```

The first command reports counts. The second also creates a new private file outside this checkout with both authors, IDs, source links, topic tags and a review flag. Keep it local. Check the [Tatoeba terms](https://tatoeba.org/en/terms_of_use) and each sentence’s license before reuse. The default text license is CC BY 2.0 FR. Retain both credits, permalinks, license links and changes for any published pair. Audio requires a separate rights check.

## Already grouped phrasebooks

The [French Wikivoyage guide](https://fr.wikivoyage.org/w/index.php?title=Guide_linguistique_espagnol&oldid=602123) has Spanish phrases indexed by situation. Run `python3 scripts/phrasebook.py /tmp/esguide > /tmp/phrases.jsonl` on the downloaded HTML with Traduction templates. The observed snapshot returned 325 candidates in 19 sections, including 52 meals, 30 directions, 22 lodging and 7 bus/train. The [English edition](https://en.wikivoyage.org/wiki/Spanish_phrasebook) has related headings and a different format. Never join rows by position. Keep candidates private pending regional review, attribution and share-alike checks. Neither source was distributed in this build.

## Reuse check

The [MIT-licensed sanidhyy app](https://github.com/sanidhyy/duolingo-clone/blob/main/LICENSE) allows adaptation of covered code with notices. Its [manifest](https://github.com/sanidhyy/duolingo-clone/blob/main/package.json) and [pleopardi's](https://github.com/pleopardi/next14-duolingo-clone/blob/master/package.json) include Next.js, Clerk, Drizzle, Neon and Stripe. Both db/schema.ts files define SELECT and ASSIST challenges. A standalone demo could be deployed separately with its dependencies and configuration. Moving these stacks into Ruleta would require changing offline storage, deployment and lesson integration. No third-party branding or clone code was imported. See [LibreLingo checks](REUSE.md).

[Duolingo on immersion](https://blog.duolingo.com/new-immersion-exercises-maximize-your-language-learning/) suggests an optional Spanish-only response round once the words are familiar. [Review exercises](https://blog.duolingo.com/review-exercises-help-measure-learner-recall/) suggest interleaving an older pattern. Next test a delayed recall prompt with a different object and a listening-only choice. Compare comprehension and unaided recall separately from the speed score.
