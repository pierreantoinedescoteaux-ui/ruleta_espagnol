# How to grow Règles

Start at **Accueil → Règles**, the Lexique shortcut, search or a linked entry. A link such as `#regles/mente` opens a single lesson. Each pilot has six ordinary cases and three limits. All 54 are bilingual practice items, separate from the vocabulary count.

| Family | Pilot | What counts as transfer | Where the shortcut fails |
|---|---|---|---|
| French bridges | -ité → -idad | Produce the noun from a French meaning and a new stem | *Liberté* gives *libertad*. For *qualité*, distinguish quality from a trait. |
| French bridges | -tion → -ción | Use a reviewed noun such as *invitación* in a café or running exchange | *Station* needs the initial e in *estación*. Ask *una pregunta* and request *la cuenta* at a café. |
| Word formation | -mente | Supply the adverb, preserving agreement and written accents | *Canta bien*. A related form can have another meaning. |
| Constructions | llevar + duration | Complete the ongoing action with a gerund | A stretch of time without an activity calls for *sin + infinitivo*. |
| Context contrasts | ser, estar, hay | Choose identity, location or existence, then supply the right form in context | Events use *ser* for location. Compare a place and a concert. |
| Context contrasts | por, para | Infer route, cause, purpose, recipient or deadline from the situation | Contrast the price paid with a deadline. Retain a third plausible choice in guidance. |

## Practice entry points

Each five-turn Astuces round focuses on two of the three productive shortcuts. Try the higher-priority rule twice, the least practised remaining rule twice, then return to the first. Choisir en contexte gives eight turns across duration and contextual distinctions. Each new pattern gets a guided model, then independent practice. The book keeps individual lessons and their meters. Every route uses the same item IDs and progress. Once a shortcut is usable, the summary and hub offer a short vocabulary session with the underlying nouns or adjectives. Skip known and independently recalled senses unless missed again.

Lookups leave the exercise in place. If an unaided construction answer uses another reviewed verb with the same pattern, show both meanings, schedule the target word and let the learner retry. A correct retry counts as guided. This narrow comparison cannot infer the cause of all mistakes. Avoid awarding credit for unrelated words.

## How the five individual challenges work

Start by producing the answer. The first model is outside the scored turns. In Astuces, ask for letters and then choices if needed. A round includes a boundary case. The rule remains available as a hint. Choosing help, opening choices or using the toucan does not earn independent transfer. A transcript can establish recall without certifying spelling. An accent omission in typed Spanish is a near miss. Retry weak cases without choices.

Two distinct unassisted examples including an ordinary case unlock **En autonomie**. Mix becomes available after two such rules. **Ancrée** needs independent evidence across two calendar dates and at least one limit. A missed example stays weak until an independent success. This indicator describes current evidence. It does not award topic levels, count a newly derived word as learned or replace the three-day standard for advanced topics.

## Adding a lesson

1. Choose an entry from the [atlas](RULE-ATLAS.md) or [contrast inventory](CONTRASTS.md). Review usage and regional fit against the sources there. Candidate pairs from the [offline scan](PACE-AND-RULES.md) help locate examples. Verify each meaning including counterexamples.
2. In [rule-data.js](../js/rule-data.js) add a stable lesson ID, group, type, search aliases, relevant terms and optional topic links. The screen creates group headings in catalog order. Define the cue, explanation, model, limit, reviewed options and accepted answers. Give each item a permanent ID. Keep bases and contexts distinct. Never infer a productive mapping from spelling alone. For an unfamiliar task that needs another way to demonstrate the skill, extend the shared assessment and tests first.
3. The [shared engine](../js/rule-engine.js) uses IDs across saves and backups. [Rule links](../js/rule-links.js) can introduce one fresh verified relative per ten Mix prompts inside the selected pool. Only a matching, unambiguous catalog base and explicit derived pair qualify, after the base is known or recalled and the rule can be used independently. The pilot links include rápido → rápidamente and fácil → fácilmente. New meanings and other directions need their own review.
4. Run `node --test tests/rule*.test.mjs tests/puentes.test.mjs tests/pace.test.mjs`. Run `node scripts/audit-gloss.mjs` and check the meaning of ambiguous forms in context. Check the prompt in isolation, the hint, a valid alternative, one tempting error, a spoken answer, the mixed deck, a prior save and a narrow screen. Follow the normal release checks. Reuse the same renderer for compatible tasks.

For the -tion lesson, compare the [dictionary sample](REUSE.md), [estación](https://dle.rae.es/estación), [pregunta](https://dle.rae.es/pregunta), [cuestión](https://dle.rae.es/cuestión), [cuenta](https://dle.rae.es/cuenta) and [adición](https://dle.rae.es/adición). Treat the suffix as a clue. Only attested pairs enter practice.

Next candidates are action nouns and pedir vs preguntar. Check the learner's first use of these six pilots before expanding. A future prerequisite graph can sequence lessons within each group. Today's group order is a suggestion and all six open directly.
