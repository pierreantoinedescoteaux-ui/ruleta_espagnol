# How can Ruleta teach new Spanish and help learners reuse it?

**R272 · Research brief prepared.** R273–275 and R277 remain open. No app change, new score or learning outcome is implied. Read with the [twelve lenses](LEARNING-DESIGN.md), [research](LINGUISTICS.md), [transfer guide](TRANSFER-GUIDE.md) and [original UI findings](UI-BOARD.md). This document is the handoff if chat history is unavailable.

## Research index

The learner wants Ruleta to **teach new material and use it alongside earlier knowledge**. Speak’s generator and adjustable difficulty are useful references. The added challenge here is choosing what this particular learner should encounter next and knowing which decisions they actually supplied. A fluent-looking transcript does not settle either question.

Use the [learning systems map](ARCHITECTURE.md#learning-systems) to isolate the decision under study. The [curriculum comparison](CURRICULUM-PLACEMENT.md#comparing-curricula) records which signals already reach the scorer.

| When iterating on… | Read and update | Keep the distinction |
|---|---|---|
| Curriculum and personalization | [Introducing new material](LEARNING-DESIGN.md#learning-something-new) · [Choosing the question](LEARNING-DESIGN.md#choosing-the-question) · [Current app connections](LEARNING-DESIGN.md#how-to-connect-the-current-app) | New knowledge, combining familiar material and deliberate review serve different needs. |
| Types of knowledge | [Twelve lenses with example tasks](LEARNING-DESIGN.md#twelve-lenses-on-a-single-task) · [49 transfer shortcuts](TRANSFER-GUIDE.md) · [Linguistic evidence](LINGUISTICS.md) | A clue, an exception, a productive rule and a conventional expression deserve different teaching and testing. |
| Relationships and data | [Relationship examples](#relationship-examples) · [Four approaches](#next-comparison) · [Translation and sense pilot](CONCEPT-PILOT.md) · [External code](#open-source-leads) · [Runtime checks](#first-runtime-checks) · [Extension test](#extending-the-engine) | Treat a likely relationship as a candidate. Track which sense, source, confidence, exception and use it supports. |
| Generation and interaction | [Bilingual composition demo](#try-one-difficult-reply) · [Generation audit](GENERATOR-AUDIT.md) · [Speak trial](SPEAK.md#single-paste-course-trial) | Keep authored dialogue and specialized situations. Measure what can be recombined across units with the same parts. |
| Assessment | [Evidence rules](LEARNING-DESIGN.md#connections-and-evidence) · [Current failures](#external-data-and-engine-checks) · [Comparison cases](#comparison-cases) | Communicative success, a specific demonstrated ability and a recommendation are separate judgments. |
| Decisions after a trial | [Baseline and gaps](#evidence-for-the-north-star) · [Research Goal](#ready-to-use-research-goal) · [Tracked requests](REVIEW.md#learning-design-and-practice) | Preserve the earlier result and append what changed, the counterexample, next test and limits. Keep measurement separate from release claims. |

### Relationship examples

| Relationship | Example | What it can support | Where it can fail |
|---|---|---|---|
| Sense, category and properties | *Las botas* are footwear. Color, size, condition and material describe different properties. | Narrow the slot to a color when that is the exercise. | Size adjectives cannot fill a color slot. The noun’s sense matters. |
| Function, action and argument roles | Boots protect feet. A person can *ponerse, quitarse, comprar* or *probarse las botas*. | Reuse one item while changing the action and required pronouns. | The action and object must make sense together. An umbrella usually calls for *llevar* or *abrir*. |
| Situation and typicality | Boots for rain or hiking, a coat for cold, sunglasses in sunshine, all potentially for shopping. | Rank likely situations, include surprising combinations and let personal interests affect selection. | An unlikely outfit is not a language error. A prompt explicitly asking for boots still constrains the answer. |
| Inflection, dependencies and word families | *Rojo → rojas*, *comer → comimos*, *decidir → decisión*, *rápida → rápidamente*. | Reuse predictable agreement and reviewed family links. | Distinguish inflection from derivation. Missing or uncommon relatives can stay absent. Gender can differ across languages. |
| Construction, reference and meaning | *Me gustan las botas / me encantan las botas*. *Poner / ponerse*. | Bridge to a new verb through a familiar decision. Accept legitimate clitic positions. | Shared syntax does not ensure identical meaning. *Me* can serve other functions. |
| Chunks, register and local use | *Tener ganas de*, *¿Me ayudas?*, *¿Me podría ayudar?* | Model a natural way to act in a particular relationship or setting. | Multiple expressions can work. Check regional usage before treating a preference as a rule. |
| Learning relationships | Prerequisite, similar form, useful contrast, confusable neighbor, verified equivalent or independent evidence. | Choose a hint, introduction, contrast, next question or review interval. | Similarity does not grant linked mastery. New knowledge needs its own opportunity to be demonstrated. |

### Comparison cases

Run only the relevant cases for a small change. For a shared engine decision, compare the same goal with different histories and the same history in different situations.

1. **New learning.** Choose a useful, previously untaught sense, expression or rule in the path. Check that a beginner receives an understandable introduction and an opportunity to retrieve it, a returning learner can skip known parts, and a learner who has mastered the unit can progress. Log what actually had to be learned. Include an explicit review-only control. Follow both paths through completion using [what Continue means](LEARNING-DESIGN.md#what-continue-means). Trace successive Continue taps across sessions with low, mixed and high independent success, plus high aided recognition. Verify a brief targeted detour returns to the path, completed review advances, new material keeps arriving and earlier material returns after a delay. Flag both endless review and a stream of only new items. Compare the flexible 60–80% pacing hypothesis against a fixed mix. Do not optimize for that percentage.
2. **Personalization.** Give two synthetic learners the same aggregate score. One knows the noun but misses number agreement. The other knows agreement but lacks the noun. The next cue, help or explanation should differ for a reason. With only an ambiguous answer, elicit a diagnostic contrast before changing mastery. Compare direct-only with relationship-informed recommendations.
3. **Adjustable difficulty.** Replay one mission easier and harder. Change support, uncertainty, tense or a follow-up while preserving the situation. Test a familiar construction with a new word and a new construction with familiar words. Track whether support is removed for independent production. Respect a manual verb or tense choice. The [Speak observation](SPEAK.md#what-happened) describes a learner trial, not a claim about its internal model.
4. **Composability.** Add a previously withheld category, then a new construction. Count genuinely expanded activities without hand-editing every scene, and the cost of new exceptions. Exercise a changed noun, an action change, a cross-unit reply, a playful valid answer, a broken agreement, a changed message and an unknown paraphrase. Include a tiny depleted pool and a constant-answer shortcut.
5. **Value.** Compare reviewed useful practice opportunities per hour at matched quality, with setup, rights checks, review and repair included. Also track false penalties, omitted useful choices, exposure to new content, delayed independent use and retrieval burden separately. Synthetic checks can falsify mechanics. Only learner evidence can support faster learning.

### Open-source leads

An independent review inspected source and licenses. A follow-up ran [selected components](#first-runtime-checks) in isolation. These are candidates to compare against existing Ruleta tools, not commitments to a stack.

| Candidate | Smallest useful comparison | Constraints |
|---|---|---|
| [Grammatical Framework Resource Grammar Library](https://github.com/GrammaticalFramework/gf-rgl) | Use [one grammatical representation](https://github.com/GrammaticalFramework/gf-rgl/blob/master/src/api/Constructors.gf) with [French](https://github.com/GrammaticalFramework/gf-rgl/blob/master/src/api/SyntaxFre.gf) and [Spanish](https://github.com/GrammaticalFramework/gf-rgl/blob/master/src/api/SyntaxSpa.gf) at authoring time. Compare with our handwritten renderers on a held-out category, clitic placement and different noun genders. Export checked results for offline use. | Supplies grammar tools. Still requires domain vocabulary, situational knowledge and learning evidence. [LGPL and BSD terms](https://github.com/GrammaticalFramework/gf-rgl/blob/master/LICENSE) distinguish application grammars built via the API from the library and separate lexicons. |
| [Immergo](https://github.com/ZackAkil/immersive-language-learning-with-live-api) | Compare the [mission descriptions](https://github.com/ZackAkil/immersive-language-learning-with-live-api/blob/main/src/data/missions.json) and [tutor and immersion behavior](https://github.com/ZackAkil/immersive-language-learning-with-live-api/blob/main/src/components/view-chat.js) with a Ruleta situation, partner role and communicative goal. | [Apache 2.0](https://github.com/ZackAkil/immersive-language-learning-with-live-api/blob/main/LICENSE). Live interaction uses Google cloud services. Some feedback assumes English. Study the nine mission definitions separately. No link to Google Translate’s proprietary implementation is assumed. |
| [Babblr](https://github.com/pkuppens/babblr) | Inspect the [prompt builder](https://github.com/pkuppens/babblr/blob/main/backend/app/services/modular_prompt_builder.py) and [level settings](https://github.com/pkuppens/babblr/blob/main/backend/templates/prompt_components/levels/a1.json). Separate tutor instructions, level constraints, roleplay, correction and personal context. Compare level alone with the two different learner histories above. | Local model services differ from offline mobile web practice. [AGPL-3.0 or commercial terms](https://github.com/pkuppens/babblr/blob/main/LICENSE). Keep as a design reference pending any separate adoption decision. |

## Extending the engine

**Learner direction.** The current knowledge types and relationships are starting examples. New findings must be able to change how we represent, teach, practise and assess a concept. Reuse proven open-source functionality at the largest sensible boundary. This is a research requirement. No production dependency has been selected.

**A practical design to test.** Use stable IDs for a meaning or skill. Record the type of each link, its direction, applicable senses, conditions, source, exceptions and confidence. Separate a hard grammatical dependency, a soft preference and permission to share evidence. A new relation can initially inform suggestions without touching grades. A new example of a known relationship should normally require data only. Give genuinely new behavior a small implementation with an explicit interface, examples and counterexamples. Unknown types should leave existing learning usable without silently awarding or deleting progress. Keep the option to replace a grammar, model or source without changing all lesson screens. Test simple tables and ordinary functions before investing in a framework.

**Proof of extension.** Freeze the first working implementation. Give another agent a withheld category, an unfamiliar relationship and a new kind of teaching question. Have them extend the system using only the documented interfaces. Test the new knowledge in two existing activities and another unit, including a valid exception. Compare old and new synthetic profiles through save, reload and rollback. Report the edits, hand-written exceptions, time and unsupported cases. Show which changes were data-only, which required code and which exposed a poor boundary. Do not claim extensibility from a diagram.

## Working with open source

Check the license, provenance, install steps, dependencies, data access and likely costs first. For a promising project, try the original implementation in isolation with synthetic inputs. Record its version and what actually ran. Exercise its strongest relevant workflow before reimplementing it. Compare using a complete library, calling a service locally during authoring, wrapping a whole subsystem, maintaining a fork and building a small replacement. Inspect the integration boundaries and high-risk paths in detail. Reading every unrelated source file is unnecessary. Keep required notices and review redistribution terms for code, models, dictionaries and data separately. Installing a package locally does not itself confer redistribution rights.

Compare correctness, what functionality survives, offline behavior, integration and maintenance cost, performance, bundle size and licensing. Explain any important capability lost by a simplified alternative. Leave external services optional for experiments. Keep the learner app offline and free of new runtime dependencies during research.

### First runtime checks

These checks supersede the source-only status in the initial survey. They used temporary local checkouts, no learner records, live model calls or paid services. The repository contains small original test harnesses only. No third-party application has been incorporated into Ruleta.

| Project and version | Actual run | Boundary and next test |
|---|---|---|
| [GF 3.12](https://github.com/GrammaticalFramework/gf-core/releases/tag/release-3.12) and [RGL 20260403](https://github.com/GrammaticalFramework/gf-rgl/releases/tag/20260403) | Verified official archive digests. Compiled one shared grammar with both languages. 96 meaning trees each produced distinct French and Spanish strings and parsed back after tokenization. Four pairs had separate expected strings, including *la robe blanche / el vestido blanco*. | This tests the same grammar in both directions. It does not independently validate 96 translations. The initial restricted grammar accepted *yo compro las botas rojas* but missed *compro las botas rojas*. Both are valid. The [follow-up](#small-reuse-trials) fixes this gap in the prototype. |
| [Immergo 0affcef](https://github.com/ZackAkil/immersive-language-learning-with-live-api/tree/0affcef69b8c327aa3ba7ab6a15d254936bd5134) | Installed locked frontend dependencies with lifecycle scripts disabled. Built Vite. In a fresh Chromium mobile viewport, verified all nine cards, selected French → Spanish and opened Order a Coffee. | Tested through Start Mission with external requests and sockets blocked. No live Gemini, speech, scoring or feedback test. Compare a reusable mission controller with our current dialogue tasks. |
| [Babblr 89d931d](https://github.com/pkuppens/babblr/tree/89d931d3835add12c7c94e2efd044b85b96df991) | Used the upstream tutor prompt builder with all nine Immergo role descriptions and six CEFR levels, French support, Spanish target and a synthetic mistake. 54 distinct instruction sets. | Prompt assembly only. No inference or proof of teaching quality. Try profiles with identical level but different mistakes. Avoid importing AGPL code into the shipped app without license review. |

Reproduce from the repo root with a trusted GF compiler on PATH and an extracted RGL containing `alltenses` and `prelude`. For the separate Python check use the two pinned project roots in an isolated environment with no credentials. The prompt experiment used Pydantic 2.13.4 and pydantic-settings 2.15.0. No network is needed once these inputs are present.

```sh
python3 -IB scripts/research/grammar/check_gf.py /path/to/gf-rgl-20260403
python3 -IB scripts/research/check_missions.py /path/to/babblr /path/to/immersive-language-learning-with-live-api
```

### Small reuse trials

**Evidence levels.** Mark each result as inspected, run unchanged, adapted and retested, integrated locally or shipped. Keep source-only leads separate from running software. In the current app [Three.js](../js/plaza.js) is a bundled library. The [verb importer](VERB-DATA.md) instead converts upstream results into compact rules for 9,896 infinitives. [Subtitle ranks](FREQUENCY.md) are an adapted dataset. The trials below affect research only.

1. Pick one [work area](ARCHITECTURE.md#independent-work-across-ruleta) and one capability. Freeze a small set of valid, invalid, ambiguous and unfamiliar cases before trying a candidate. Include the current app as a comparator where relevant.
2. Run the upstream implementation directly, with no private data. For a miss, locate the cause in our inputs, settings, adapter, missing data or upstream behavior. Try a documented option or small local adapter before ruling it out. Avoid a growing list of one-off string fixes.
3. Rerun the same controls plus unseen cases from a second context. Show what passed, what broke, what received no answer and what still requires human correction. Measure installation and review effort before claiming savings. Favor supported upstream APIs and versioned dependencies over maintaining a copy.
4. Decide where it belongs. A powerful authoring tool can export checked data without installing on a phone. A runtime dependency must also work within offline, size, update, privacy and licensing constraints. Reject or defer weak options. Never promote an experiment to grading by default.

**GF follow-up — adapted and retested.** The original failure came from our grammar requiring an overt subject. Kept GF 3.12 and RGL 20260403 unchanged. [The Spanish grammar](../scripts/research/grammar/RuletaSpa.gf) now uses the library's `ProDrop` and `weFem_Pron`. [Standalone utterances](../scripts/research/grammar/RuletaI.gf) restrict generation to statements. Asking for every variant of an embedded sentence also yielded *compremos* for “we buy”. That form can express a suggestion. It changes the task here.

- The [rerun](../scripts/research/grammar/check_gf.py) generated and parsed 240 Spanish statements for 96 meaning trees. Those comprise 96 original strings, 96 with omitted subjects and 48 with *nosotras*. All 96 French originals still round-trip.
- 96 changes of speaker mapped to the other meaning. 290 deliberately mismatched forms failed to parse, including agreement and mood controls. These synthetic checks cover two speakers, two actions, four nouns and three colors. A failed parse of a real response remains inconclusive. The grammar still lacks free paraphrases, most verbs, object pronouns and the knowledge of which objects suit a situation.
- Keep GF as an authoring candidate. Next compare a genuinely new construction such as *me voy a poner / voy a ponerme* and ensure a required *me* cannot be silently dropped. Measure the work to support the next category and inspect translations independently.

**Independent npm trials — run unchanged and combined.** [Reproduction with locked versions](../scripts/research/morphology/README.md). All three libraries are deprecated. No code from them ships.

| Component at 3.4.0 | Selected cases | Decision |
|---|---|---|
| spanish-words | 20/22 genders and 19/20 plurals. The French sense of *cometa* distinguishes a kite from a comet. With Ruleta's gender lookup, 5/8 correct phrases became 6/8. | Preserve meaning-specific records and abstain on gaps. |
| spanish-adjectives | 17/18. It gave *andaluces* for feminine plural *andaluzas*. | Consider reviewed authoring suggestions only. Test maintained alternatives. |
| spanish-verbs | 9/18 chosen forms versus Ruleta's 18/18. It echoed all four reflexive infinitives. | Keep the existing conjugator for these cases. The package agreed with Ruleta on 2,071 of 2,200 outputs across 88 entries, five tenses and five persons. The comparison cannot establish which implementation is right. |

**Prompt for a separate chat**

> Run a focused open-source reuse study for Ruleta. Read AGENTS.md, docs/RESUME.md and the sections “Independent work across Ruleta” and “Small reuse trials”. Choose several promising working components across the open gaps in language resources, dialogue and learner scheduling. Prefer maintained candidates. For each, run small reproducible trials against our baseline with synthetic inputs, try a minimal adaptation for near misses and test unseen examples and false positives. Keep useful upstream functionality intact. Separate authoring from offline runtime. Record versions, licenses, costs, failures, evidence and a recommendation per component. Compare review effort on a second use case for the strongest candidate. Save runnable probes and update the handoff. No production changes, real profiles, paid services or new dependencies in the app.

## Revisiting earlier decisions

Before replacing or rebuilding a capability, check the original survey, the relevant implementation and the commit history. Find the strongest candidate previously passed over and reconstruct what was actually tried. A repository link, a metadata screen, a data comparison and a running component support different claims. Treat missing evidence as unknown. A license restriction on one dataset can leave a reusable algorithm worth testing.

**First retrospective at `9af20ac`.** The [older screen](REUSE.md) looked at 105 repositories and shortlisted a few. The two leads below had notes but no executable comparison that we could find in that checkout. [Reproduction, settings and measured limitations](../scripts/research/revisit/README.md).

| Earlier lead | What the history shows | What the new trial changes |
|---|---|---|
| wordfreq | Mentioned at `88b1c0a` before the current subtitle lookup at `617a6f4`. | 47 direct matches among 810 gaps. Consider an additional authoring signal. Most gaps are phrases and require different evidence. |
| ts-fsrs | Verb grading already existed at `bba40af` before the scheduling survey at `54c1893`. | Two presets and a small adapter produce materially different delays on the same synthetic history. Keep as an experiment behind the evidence rules. |

**Next checks.** Compare actual mlconjug3 or Verbecc inflection on a held-out family rather than relying on their shared XML. Inspect a LibreLingo exercise through a working example independently of the Spanish course's licensing conflict. Check whether Apertium's running analyzer adds anything to the [earlier dictionary comparison](PRODUCTION-TRIAL.md). These are questions, not confirmed missed opportunities. Preserve existing exclusions with clear reasons unless a new route changes the decision.

## Evidence for the north star

**[Independent TUTOR review](../research/waves/TUTOR-REVIEW.md)** · A legitimate delayed recall can refer to a situation already shown. In 87 controlled pairs, combining two guards preserved genuine recalls and excluded all previously revealed situations from novelty credit. Also check incidental clues and retries after undo. Comparison across schedulers and real learners remains open.

**[Wave 3 starting evidence, known failures and runnable comparison](../research/waves/EVIDENCE.md)** supersedes the earlier pilot status below for R273–277. No integrated learner outcome or release has been verified.

Read the [learning north star](LEARNING-DESIGN.md#north-star) first. R276 records the direction. R277 adds the requirement to keep teaching new material. R273–275 and R277 remain open. Track each research claim separately.

| Test of reuse | Evidence so far | What would change the decision |
|---|---|---|
| Keep teaching | The demo renders variations of one comparison. It cannot choose a new curriculum target. | Compare a novice, a learner ready to progress and an explicit review session. Check new material, support and delayed independent use. |
| Discover relationships | The corpus study finds candidate sentences. The demo supplies its own lists of allowed objects and colors. | Freeze those lists, hold back a category and infer useful objects, actions and properties without editing each scene. Audit misses, false matches and review time. |
| Compose across units | The demo changes vocabulary in five scenes sharing a comparison. | Add a new use case by combining existing parts, then add a new part and reuse it in two units. Record what had to be written by hand. |
| Rank plausible choices | The original demo blocks a dress in rain. This illustrates a limit of its curated lists. | Rank boots highly for rain. Allow a dress with a coherent cue. Reject broken agreement and changed intent separately. |
| Adjust difficulty | A complex reply can be rendered. | Compare focused, combined and reduced-support practice for different learner histories. Check the next task after a correct answer and a partial error. |
| Preserve evidence | The pilot found alternate answers credited for absent target wording. | Check independent use in another situation, accept paraphrases without invented mastery and test retention separately with people. |

### Next comparison

Can we infer the relationships that make an abstract request work? Try **if [condition], I intend to [action] [object with a property] because [reason]**. Separate the grammatical role from what the lesson asks for. An adjective may describe material, size, condition or color. When practicing color specifically, choose a color. A weather cue can favor an item without forbidding other wearables. When the cue specifies boots, switching to a dress changes the message. It is the cue, rather than the weather, that matters for grading.

Compare the hand-authored baseline against four candidates on the same withheld vocabulary and scenarios.

- Linguistic resources for senses, categories, argument roles, syntax and inflection. Candidate sources include Open Multilingual WordNet, ConceptNet, FrameNet and Universal Dependencies. Check language coverage and rights separately.
- Multilingual embeddings and corpus associations for likely matches. Similarity alone cannot establish a synonym, a compatible action or an acceptable answer.
- An open-weight model at authoring time to propose structured relationships with supporting examples and uncertainty. Compare it with simpler methods before considering any training.
- A combination that validates stable rules mechanically, ranks situational choices and routes uncertain cases and a sample of successes and omissions to review. Keep the compiled data usable offline. No runtime AI dependency.

Track missing useful options, broken grammar, changed meaning, awkward but understandable phrasing, false penalties, cross-unit reuse and total review effort separately. A playful answer may be an excellent exercise. Count how many existing activities a new vocabulary batch genuinely expands with no per-scene edits. Compare what the same learner can do at two difficulty levels and after a delay. A large count alone never closes the research.

## What takes precedence

Resolve the learning design before committing to a new Home, practice menus, progress displays or continuation flow. Keep the curriculum. It defines useful destinations, order, prerequisites and familiar contexts. The engine should decide which evidence is missing and how to practise it on the way there. The interface should show one good next action and preserve intentional choices. Prototype the experience during research so the engine can be challenged by the UI. Keep fixing issues independent of that decision, especially data safety, broken destinations, accessibility and offline reliability.

- Prioritize acquiring new Spanish and combining it with earlier knowledge in production (lens 12). Start with complete French → Spanish sentences, also as replies to a Spanish partner with a suggested meaning in French. Make improvisation possible over time. Free conversation, live AI and a new backend are optional. Keep focused verb, tense and topic practice.
- Prefer expressions people actually use (9). Teach politeness, repair and register through situations here (11), with optional outside practice such as Speak. Leave dedicated listening and pronunciation work (10) on the roadmap for later. Preserve existing audio and dictation.
- Teach transferable shortcuts to accelerate use. Prefer showing and practising a useful contrast over lengthy theory. Check understanding briefly, then test application in different sentences and situations. Preserve other kinds of learning. Spend effort in proportion to usefulness and reach. Even a recurring por/para slip can use a shared contrast exercise.
- Investigate one proficiency policy with different rules for different relationships. A missed pronoun might implicate a shared rule. Check before diagnosing it. Similar constructions can travel between verbs. Word-family gaps, everyday usage, lexical meaning and exceptions matter. Test whether grouping helps or confuses.
- Preserve the path, scheduled units, explicit practice and saved progress. Revisit the UI board after the engine decision. The earlier two lesson failures are controls, insufficient as the entire study.

## What the first experiment showed

**Decision so far** · Continue research. Reuse the curriculum and lesson records. The prototype can make agreement follow a changed noun. The external source can supply many candidate contexts. Neither result is sufficient to enable automatic scoring or feed raw sentences to learners. The limiting question is how cheaply we can verify meaning, alternatives and natural use.

### Try one difficult reply

[Download the self-contained French demo](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/raw/refs/heads/main/docs/Ruleta-atelier.html). Open the file locally. Reveal the answer, change only the object or colors, move the pronoun, then try a different situation. No microphone, network, learner profile, text submission or grade. The file is excluded from the public app. The two scripts below are research tools.

**Partner** · ¿Qué vas a ponerte si llueve mañana?

**Intended reply** · Si demain il pleut, je vais mettre les bottes rouges que j’ai achetées hier parce qu’elles me plaisent plus que les noires.

**One answer** · Si mañana llueve, voy a ponerme **las botas rojas** que compré ayer porque me **gustan** más que **las negras**.

**Change the object** · Si mañana llueve, me voy a poner **el abrigo rojo** que compré ayer porque me **gusta** más que **el negro**.

The pronoun can move independently. The speaker still controls *voy* and *compré*. The selected object controls *gustar* agreement and both color phrases. Keep each language’s inflection separate. *Les chaussures bleues que j’ai achetées* becomes *los zapatos azules que compré*. *La robe blanche* becomes *el vestido blanco*. Even *el paraguas* is singular. A last-letter rule fails.

1. Choose a situation, then a compatible object and two distinct plausible colors. Draw a meaning once. Render both languages and the evidence locations together. Reuse the agreement and comparison outside clothing, for example when buying supplies. Avoid a Cartesian product of independently random words.
2. Use the same dependency information in reverse. *Las botas rojas … me gusta* suggests testing number with another plural subject. *Las botas rojos … me gustan* suggests a different test, changing gender but holding number steady. *Voy a poner las botas* can mean placing them somewhere. Given the request about wearing them, check the intended meaning and prompt the pronoun. Never diagnose a learner from one ambiguous mismatch.
3. A better retry changes the smallest revealing thing. After a helpful example, give a new context later. A phrase like *prefiero las rojas* can accomplish a conversational goal without testing *gustar*. Separate the outcome from evidence about the construction. If uncertain, abstain and offer a different prompt.

**Original prototype limits.** The fixed scene lists below are experimental scaffolding. Blocked combinations include perfectly valid ideas. The composition check now reports the dress case instead of requiring its rejection.

**Executable scope.** [Composition probe](../scripts/study-composition.mjs) joins real catalogue entries with hand-reviewed restrictions, five situations, twelve nouns and seven colors. Of 2,940 ordered combinations, 2,424 are blocked by scope, duplicate colors or compatibility. 516 distinct French prompts yield 936 modeled Spanish replies, mostly alternative clitic positions. The probe checked those replies, 1,452 controlled one-error cases and 936 cases requiring abstention. They are correlated mechanical tests, including checks generated from the same specifications. Independent snapshots check key gender, number, spelling, pronoun and compatibility examples. A second color is generated, but isolated error attribution covers only the first color, *gusta(n)* and omission of *me* in this specific frame. The demo is for comparison. No free text grading is exposed. Five scenes sharing one comparison do not amount to 516 different skills or communicative situations.

### External data and engine checks

Reproduce from the repository root on the 1.94.4 data. The external corpus is optional for the demo. Use a local temporary file, never add the corpus to Git. The analysis checks its digest before reading it. The inspect option prints sample text locally.

```sh
node scripts/study-composition.mjs
node scripts/study-composition.mjs --demo > /tmp/Ruleta-atelier.html
cmp /tmp/Ruleta-atelier.html docs/Ruleta-atelier.html
curl --fail --location https://object.pouta.csc.fi/OPUS-Tatoeba/v2023-04-12/moses/es-fr.txt.zip -o /tmp/ruleta-es-fr.zip
node scripts/study-transfer.mjs /tmp/ruleta-es-fr.zip
# Optional local review
node scripts/study-transfer.mjs /tmp/ruleta-es-fr.zip --inspect
```

[Transfer probe](../scripts/study-transfer.mjs) · OPUS Tatoeba es–fr v2023-04-12, [OPUS](https://opus.nlpl.eu/), J. Tiedemann (2012), [Parallel Data, Tools and Interfaces in OPUS](https://aclanthology.org/L12-1246/). Archive README lists [CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/) and [terms](https://tatoeba.org/eng/terms_of_use). Analysis only. Before redistribution, resolve original sentence IDs, authors and attribution, evaluate rights for each source, check French meaning and Colombian usage and remove unsafe or unsuitable material. The demo uses Ruleta data and original examples.

| Question | Observed | Limit |
|---|---|---|
| Can the same target travel locally? | Across 63 topics, 3,255 bilingual examples deduplicated by normalized Spanish. Of 75 keys across 237 drill rows, 51 have detected uses in distinct sentences across topics. 22 of those also have a keyed reply. 36 existing Spanish-opening / French-cue replies cover 30 keys. | This counts a different population from the unique-card audit. Tags may be wrong. A sentence containing a word may never elicit it. |
| Can we source examples beyond exact matches? | 51,981 nonblank aligned rows. 51,779 usable after normalization and excluding exact Spanish matches in scanned cards, examples, drills and replies. 44,226 short pairs, 24,480 with a tracked hit, 8,239 with all Spanish surfaces in the app-derived index. Requiring one hit per target and an attested answer left 7,162 distinct Spanish strings, 10,397 slots across 62 keys. | A known spelling can hide a new sense. This is an upper bound for this candidate pool only. 1,461 slots have another Spanish string for the normalized French cue. Those strings may differ in meaning. |
| Does new material work mechanically? | A deterministic greedy search found three prompts with different French cues and pairwise remaining-word Jaccard similarity below 0.5 for 57/75 keys. Only 26 of 57 paths varied the target answer. 24 had a matching authored exchange key. All 57 passed a synthetic gap error → increased priority → aided attempt → JSON round trip → fresh success → duplicate check. | The probe uses real memory functions and an artificial wrong token. It chooses rows itself. It does not run the UI, validate the language, measure time saved or test retention. A fixed answer may be correct for a chunk. Require variation when a comparison is promised. |
| Which areas are underserved? | Three-prompt paths by family were 27/32 prepositions, 11/12 determiners, 6/10 pronouns, 7/10 verb constructions, 4/7 connectors and 2/4 other. See the report’s thin list, including double pronouns, passive *se* and comparisons. | Do not solve every shortage by collecting more sentences. Disentangle vocabulary filters, recognition gaps and genuinely sparse examples. |
| Can an unseen reply be tagged? | With exact model lookup bypassed by leading whitespace, the context rules recovered the authored key and span on 33/36 replies. A baseline using the supplied target span and adjacent words from drill rows guessed on 25 and matched 24. It recovered two of the three missing keys. | The context rules may already reflect these examples. The neighbor method gets the gap location. This is a diagnostic, not a blind performance estimate. |
| Does success mean the target was demonstrated? | In the actual rule functions, all 115 nonidentical listed alternatives were accepted and all 72 authored foil substitutions rejected. Ten accepted variants lacked the literal target and all ten gained solo evidence for its key. Compare *debo trabajar* for *tengo que trabajar*. | A missing token is a review flag. Some variants still show a broader skill. Passing a raw diff directly to the memory helper instead produced a target weakness once. This is a stress test of a shortcut, not the normal app path. |

**First editorial pass.** Inspected the first deterministic candidate per available key (62 slots) and third selected prompt on each path (57 slots). The sets can overlap. Several superficially good rows must be held. Archive line 12628 uses exclamatory *qué*, 51958 refers to plans for a day rather than a deadline, 40641 concerns size suitability rather than the recipient of a gift. In 18720 *hace … que* describes an ongoing duration. The detector labels it elapsed time ago. Line 37652 lacks the referent needed to choose *los* or *las* from French. Lines 31604 and 26264 need everyday French register. These are concrete reasons to reject unsupervised import. No blinded precision estimate was made.

### Why this design is worth comparing

- [Learning Factors Analysis](https://pact.cs.cmu.edu/koedinger/pubs/Cen%2C%20Koedinger%20%26%20Junker06.pdf) suggests testing competing ways to split and merge knowledge components. [Second Language Acquisition Modeling](https://research.duolingo.com/papers/settles.slam18.pdf) treats learner errors as a prediction problem. A model that predicts a missed token still needs evidence to explain why and to recommend useful instruction.
- [Familias TIP](https://tulengua.iatext.ulpgc.es/family-of-word/) is a lead for related forms. [ASALE on -mente](https://temporalweb.asale.org/gtg/adverbio-en-mente) explains why the action/stative split is a poor shortcut. *Correr rápidamente* uses a modifier derived from *rápido → rápida → rápidamente*. *Intentar → intento* is a lexical relationship. Record common, sense-compatible family members and leave gaps. Never invent a fourth member just to fill a table.
- [ASALE on pronominal verbs](https://temporalweb.asale.org/gtg/verbo-pronominal) informs a separation of inflection from meaning and clitic choice. Compare *levantar(se), poner(se), vestir(se)* and *ir / irse*. An infinitive plus *se* can occur in all three classes. Person and position depend on construction. *Voy a levantarme / me voy a levantar* both work. Treating every *se* as the same reflexive use fails on *se lo di* and *se venden*. In the current model-text detector, *Voy a levantarme temprano* gets the reflexive key and *Me voy a levantar temprano* does not.
- [Gustar and the experiencer](https://www.benjamins.com/catalog/ihll.16.06mel) motivates a shared agreement pattern with *encantar* in this use. Keep intensity and lexical retrieval distinct. *Me gustan las arepas* gets the number key while *Me encantan las arepas* does not. [Semantic clustering research](https://doi.org/10.1016/0346-251X(93)90027-E) warrants comparing a familiar anchor plus a new example with introducing similar new words simultaneously. It cannot establish the best schedule here.

## Ready-to-use research Goal

For one overnight run or parallel chats, use the [independent Goal prompts](RESEARCH-GOALS.md). COMPOSE is the standalone starting point. The protocol below describes the broader study.

> Follow the [research order](ARCHITECTURE.md#research-order). Hold other inputs fixed when testing data, composition, assessment, pacing or task difficulty. Keep course ranking a separate comparison. Reconnect the parts in one journey. Start with the [confirmed direction](LEARNING-DESIGN.md#north-star) and [relationship discovery comparison](#next-comparison). Test [new learning, transfer and deliberate review](#comparison-cases) over repeated [Continue](LEARNING-DESIGN.md#what-continue-means) decisions on a stable path with adaptive pacing. Run the [extension test](#extending-the-engine) and [evaluate working upstream components](#working-with-open-source). Determine whether Ruleta can make verified, varied French-to-Spanish production substantially cheaper to author and better targeted across the curriculum. Read this brief and R268–277. Compare alternatives on unseen material, including a new topic and a genuinely new construction. Deliver a reproducible benchmark, an offline prototype using synthetic profiles, inspected successes and failures, a cost table, a reasoned decision and the resulting curriculum and UI changes. A justified decision to stop or narrow scope is a valid result. Do not change production, use private data, spend money, import unlicensed content or migrate scores.

### How to run it

1. **Freeze a fair test first.** Reproduce both studies and the existing learning transfer audit. Keep these visible cases for regression. Reserve unseen material before tuning. Hold out whole groups by normalized bilingual duplicates, lemma family and scenario, plus a separate challenge with a new construction. Prevent sibling examples and alternate translations from leaking between splits. Include common verbs, niche interests, word formation, duration, agreement, clitic placement, multiword chunks, register and misleading matches. Include unsupported data. Establish a blind reference set for skill, acceptable answer, ambiguity and usefulness. A first practical comparison could use 12 families × 3 settings × 4 prompts, with correct replies, near misses and alternative phrasings. Report uncertainty by family. Expand when it could reverse the decision.
2. **Compare acquisition pipelines.** On identical targets compare current authoring, retrieval from existing bilingual content, external candidate mining and constrained generation. Count distinct reviewed uses per hour, including setup amortization, licensing, repair and rejected rows. Time the next new family separately from the next noun. Audit missing useful examples as well as selected rows. A tenfold improvement is an ambition to measure against the same quality bar. Do not claim it from permutations or extrapolate from five scenes. If licensing or review dominates, test extracting abstract patterns and writing original French and Spanish from reviewed slot lists. Keep any parser or large model on the authoring side.
3. **Compare the engine.** Use one representation of meaning, speaker, time, register, arguments, agreement dependencies, allowed variants and visible help. Compile it forward into activities and backward into possible explanations. Compare current functions, simple retrieval and a bounded construction model. Test fresh subjects and verbs without adding one-off logic. Changing *me gusta / gustan* to *me encanta / encantan* tests reuse. Changing a client to a friend can test a request such as *¿Me podría ayudar?* versus *¿Me ayudas?* without declaring a universal Colombian formality rule. Test changed French cues, natural alternatives, slot errors, multiple errors, snippets, copied answers and unmodeled meanings. Score communicative success, evidenced decision, unjustified credit, unjustified penalties and abstention separately.
4. **Compare one evidence policy with and without transfer.** Keep a shared log of what was elicited, exposed, independently supplied, corrected and later retained in synthetic fixtures. Direct evidence updates that decision only. A reviewed equivalence may share the decision ID. A related form can reduce scaffolding or prompt an earlier probe, never recursively raise another score. Prioritize useful, frequent, reusable and personally relevant uncertainties. Keep a per-learner override. Test a paired learner who knows the neighboring form but lacks this one. A repeated error across different nouns can motivate one targeted contrast. A new independent success should retire that hypothesis. Compare against direct-only scheduling on the same cases including misleading neighbors. Check repeated attempts, day changes, undo and old profile round trips. No real saved writes.
5. **Play the journey before redesign.** Keep a known curriculum destination and a direct Verbes entry. Compare one-tap Continue and manual focus across brief explanation, contrast, French production, Spanish opening, corrective turn and a later changed context. Protect explicit scope, calendar credit, Back and draft state. Check a depleted pool and the second round. Let learners who demonstrate the skill skip redundant drills. A guided translation can be excellent practice. It cannot establish spontaneous interaction. Compare current and proposed phone views side by side. Map each affected UI board item to keep, simplify, merge or reconsider. Keep independent defects visible.
6. **Realign after each comparison.** Save the denominator, comparison, counterexample, change of mind and next most informative test here. Review high-risk decisions blind to method when possible. Retest on fresh groups after fixes. Stop expansion on unsafe credit, invalid grammar, misleading meaning or systematic usage problems, missing rights, poor cross-family reach or costs that fail to improve. Report per-family go, revise or stop with unresolved cases. Separate corpus feasibility, generation quality, correct targeting and actual learning. To claim learning gains later, compare equal-time practice on matched unfamiliar targets with consent, counterbalance order and test independent production on different material after a delay. Do not treat a synthetic learner as human evidence.

**Next unresolved decision** · Can the engine discover useful relationships for a withheld category, then reuse them in a different construction at lower total cost while retaining reliable evidence? Start with the [comparison above](#next-comparison). UI structure and any score changes depend on that answer.
