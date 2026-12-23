# Ruleta · from first conversations to independent Spanish

**Current comparison · 1.50.4.** The [A1 and A2 report](A1-A2.md) supersedes the inventory and proposed first rounds below. All 13 broad priority groups now meet the target. Check [the two Bronze goals](BRONZE-GOALS.md) before planning the next dialogues.

**Update · 1.49.0 preview.** See the [implementation and next steps](INDEPENDENT.md), [meaning counts](MEANING-COUNTS.md) and [practice tasks](COMPETENCIES.md). The initial plan below covers the path to B1 and B2. Filling everyday A1/A2 gaps comes first. Public deployment remains on hold.

| Step | Evidence before moving on |
|---|---|
| Inventory | Count real learner categories, topic sizes and narrower filters separately. Check current verb tracks, offline loading and what a sense lookup returns. |
| Evidence | Compare Spanish CEFR resources against the actual catalogue and dictionary. Separate form frequency, meaning, topic eligibility and the learner’s results. |
| Small trial | Stage 24 dictionary meanings for two existing categories. Check each sense, gender, category and bilingual example. Confirm we can grow each from 8 to 20 without altering an existing key. |
| Decision | Present a compact curriculum, staging order and acceptance checks. Keep further activation and deployment separate. |

## What the learner sees first

**Rule for every explanation.** Start with a useful meaning in French. Give the name of the form in both languages, then show what changes in a sentence. When tapping a word, keep the audio and the infinitive with its translation. On the first screen, give only the reading that fits. Keep exceptions and other readings behind a tap.

> **Je suis en train d’envoyer un message.**
>
> *Estoy enviando un mensaje.*
>
> **enviar** · envoyer → **enviando** · en train d’envoyer, ici
>
> **Estar + gerundio** · *estar* + gérondif espagnol. Pour une action en cours, on dit aussi simplement « j’envoie un message ».

Spanish *gerundio* is a non-personal form. In *estoy enviando*, the part that carries the present tense and the person is *estoy*. Compare *estaba enviando* → « j’étais en train d’envoyer ». Learn the construction once, then practise deciding **when to use it**.

| What you hear | Natural French | What it teaches |
|---|---|---|
| *Estoy estudiando.* | J’étudie en ce moment. | Action en cours. *Estudiar* → *estudiando*. |
| *Llevo dos horas estudiando.* | J’étudie depuis deux heures. | Durée. The same ending now works with *llevar* and a time span. |
| *Aprendo escuchando.* | J’apprends en écoutant. | Manière. French uses *en* + participe présent here. |
| *Estoy comiendo.* / *Estoy escribiendo.* | Je mange. / Je suis en train d’écrire. | *Comer*, *escribir* → *-iendo*. Compare *leer → leyendo*, *pedir → pidiendo*. |
| *Estoy viendo el mapa.* | Je regarde la carte. | *Ver* → *viendo*. |
| *Entiendo.* / *No entiendo.* | Je comprends. / Je ne comprends pas. | Présent de *entender*. The last letters sound similar. |

## Which verb forms to add

The six [current Roulette tracks](../js/verbs.js) are présent, passé terminé, futur proche, imparfait, futur simple and conditionnel. [Quel temps choisir ?](../js/grammar-groups.js) already contrasts *estoy viajando* with *viajaba*. [Llevar et la durée](../js/rule-data.js) uses the gerund. In 1.49 the imperfect has its own track and the [contextual lessons](INDEPENDENT.md) cover the priorities below.

| Priority | Spanish · French | Use and first contrast |
|---|---|---|
| 1 | *Pretérito imperfecto* · imparfait | *Antes corría los domingos.* → Avant, je courais le dimanche. Contrast *Ayer corrí.* → Hier, j’ai couru. Practise background and event together. |
| 1, alongside it | *Estar + gerundio* · action en cours | *Estaba corriendo cuando empezó a llover.* → Je courais quand il a commencé à pleuvoir. Reuse the *estar* table and practise the second form separately. |
| 2 | *Pretérito perfecto compuesto* · passé composé | *Nunca he corrido una maratón.* → Je n’ai jamais couru de marathon. Contrast a dated event. Accept locally natural alternatives. The French passé composé also translates many simple Spanish past forms. |
| 2 | *Imperativo* · impératif | *Gira a la derecha.* / *Gire a la derecha.* → Tourne / Tournez à droite. Teach high-use requests in context, including *usted*. |
| 3 | *Presente de subjuntivo* · présent du subjonctif | *Quiero que vengas.* → Je veux que tu viennes. Then *Cuando llegue, te aviso.* → Quand j’arriverai, je te préviendrai. Practise the trigger and the form. |
| Later | *Pluscuamperfecto* · plus-que-parfait, then *imperfecto de subjuntivo* · imparfait du subjonctif espagnol | *Ya había salido.* → J’étais déjà parti. *Si tuviera tiempo, iría.* → Si j’avais le temps, j’irais. |

Before activating a tense, verify regular families, all supported pronouns, exceptions, table and audio, Spanish then French cues, mixed review, recognition of the target in a sentence, mistakes, map links and restoration of a five-track profile. The imperfect gives a particularly compact lesson. Regular *-er* and *-ir* share endings. *Ser*, *ir* and *ver* need their own explanations. A construction can have a practice score without adding another circle to every verb.

## Eight broad areas, four passes

Keep one landing page per area, with small goals underneath it. Reuse existing units and search links. A goal such as “say where I’m from” belongs inside a conversation. Only a distinct skill or context with enough practice warrants a new stop. Sort by prerequisites and usefulness using the [current route calculation](../js/unit-path.js). Use stable identifiers when the suggested order changes.

| Area | Foundation · A1/A2 | Independent use · B1 | Extended use · B2 |
|---|---|---|---|
| Rencontres et proches | Meet a friend, ask about family | Tell how you met and ask a follow-up | Explain an awkward misunderstanding |
| Corps, sport et santé | Name a pain, plan a run | Describe a setback and change the session | Compare training approaches and justify a compromise |
| Repas et achats | Order and pay | Resolve a wrong order | Negotiate constraints for a group |
| Maison, quartier et services | Describe a place, ask for help | Explain a problem to a landlord | Weigh neighbourhood trade-offs |
| Ville, voyages et nature | Find a landmark, ask about transport | Handle a closed route | Defend an alternative after an objection |
| Études et travail | Describe a routine | Explain a project and a delay | Answer detailed questions and justify priorities |
| Culture, loisirs et liens sociaux | Invite someone, say what you enjoy | Describe a visit and recommend it | Compare interpretations of a film or event |
| Émotions, opinions et société | Name feelings and give a reason | Tell a personal story and react to a friend | Summarize two positions and respond with nuance |

**Two more situations · 1.53.0 trial.** [Visite guidée and Dépannage Internet](BRONZE-GOALS.md#study-imports) fit the culture and everyday services areas. A2 practice changes a booking or reports an ongoing problem. For a later B1 check, explain why the time changed or what you already tried, then handle a new follow-up without choices.

**Travel example · 1.52.0 trial.** [Objets perdus](BRONZE-GOALS.md#lost-property) appears once in *En ville*. Use it to report a lost bag, then change the place or report a theft. A later B1 check should ask what happened without giving a sentence to copy. Reuse this stop for that goal. An extra place or object alone does not need a new stop.

**Practical checkpoints.** These are internal goals for Colombian Spanish. A1 uses short exchanges with help. A2 handles routine plans, including one changed detail. At B1, listen to a new account, tell what happened in your own words, ask a follow-up and agree on a solution. Repeat on a later day with an unfamiliar situation and no model answer. At B2, compare options, answer a counterargument and repair a misunderstanding spontaneously. A satisfactory exchange can contain minor errors. Check speaking and listening independently. For a claim about an overall CEFR level we would also need evidence of reading, writing and wider interaction. A medal cannot certify that.

## How to expand without overwhelming the map

1. **Pilot the vocabulary.** [C03 and C08](FOUNDATION-PILOT.md) have 20 active meanings each in 1.49. The minimum applies to useful categories across all tiers. Keep a small core of immediately useful items. Practise in short batches using the existing word → recall → sentence or dialogue flow. Preview new items before asking for independent recall.
2. **Build the next two contexts.** Try a trail closure and a visit to a pharmacy. Reuse the route, body and time vocabulary. Start with a different conversation pattern from ordering. Describe the issue, ask a clarifying question and respond to the constraint. For example *Me duele la muñeca* permits a question about duration, while *El puente está cerrado* calls for a detour. Add an optional third context, explaining a project at work, to test storytelling. Keep the visual style and reward components shared.
3. **Add 100–200 further meanings in waves of 20–30.** First close the gaps below, then test everyday needs that are missing from the eight areas. Choose by relevance to a real task and potential reuse. Review duplicate identities, ambiguous senses, register, tap translations, French prompts, old saves, map search, mobile cost and coverage after each wave. Stop expansion if a known item is taught as new or a role produces a misleading sentence. Use a translated sentence while a dialogue is unfinished.
4. **Demonstrate B1 transfer before widening to B2.** Try the learner's running story with a new person and a missed bus on a new route. Switch the speaker, facts and order of events. Collect examples of why a reply broke down. Target the word, form or listening task responsible. Avoid requiring an exact script. Later add longer and audio-first challenges.

### Category inventory

The [13 proposals](CONTENT-QUEUE.md) describe goals. The 1.48 baseline had 32 practice topics, 16 broad word families and 104 narrower thematic filters. The 1.49 preview has 106 narrower filters. Counting every filter separately would add 1,445 placements to bring 102 of them up to 20. These overlap and include finite lists like *Compter de 0 à 10*. The following table uses **one current reference list** per proposal. A list can include phrases and verbs. Counts measure distinct bilingual learning keys, an approximation of concepts. A blank means no clean anchor, even if words occur elsewhere.

| Area of the queue | Reference list sizes today | Next move |
|---|---|---|
| C01 numbers, C02 time, C06 food, C07 emotions | 47, 34, 57, 36 | Review practical coverage before adding volume. |
| C03 body, C08 landscape | 20, 20 | Check the new words in real use. |
| C04 family, C09 animals, C10 music | 18, 8, 12 | Gaps of 2, 12 and 8 in these lists. |
| C11 city and transport, C12 everyday expressions | 10, 10 | Check the broader neighbourhood and conversation lists before filling the two gaps of 10. |
| C05 countries and languages, C13 weather | — | Gather existing uses first, then define a useful scope. |

### Four separate decisions per meaning

- **Identity.** Keep one spelling in search and one persistent identity per meaning. *Mango* has three entries, *la mangue*, *le manche d’un outil* and *le manguier*. Today the dictionary joins Spanish, French and class. The catalogue uses explicit IDs or bilingual keys. Give new senses stable opaque IDs, keep a table of old keys and migrate on a copy before switching. Never use the changing order of definitions as an ID.
- **Placement.** Allow several paths, usage tags and settings. *El puente* can remain a city landmark and a hiking meeting point. Its learner evidence follows the same meaning. A meaning can have a suggested reading band, a reviewed spoken use, and a reason to override it for Colombia. Record the source and keep unsupported fields empty.
- **Exercise eligibility.** Filter for a permitted use, part of speech, number, gender and grammar before favouring weaker meanings. A wrist belongs in a pain slot, a doll sharing its Spanish spelling does not. Require a verified French rendering and compatible answers. If the pool is insufficient, offer the matching sentence. Vocabulary and dialogue can be prepared independently.
- **Learning record.** Keep recognition, assisted production, independent recall, weak components and later retention separate from difficulty. A learner can know a common use of *tomar* and still need help with another. Keep medals local. A Gold result in one activity says nothing definitive about overall B2 readiness.

### Two decisions before changing learner data

**Medals.** I recommend retaining earned medals, allowing current coverage to decrease, and showing what is missing, for example “Bronze · 18/20”. Offer a short catch-up. A stricter option reopens a medal only when a genuinely necessary core item was added, preserving the original award in history. Later-tier additions should leave Bronze alone. The current 1.48 trial freezes started lists. With a fresh 20-item list it would allocate 18, 19 and 20 items cumulatively. That formula gives too little depth to Silver and Gold. Test a smaller, explicitly selected foundation and progressively more demanding uses of the same words before changing it.

**Loading.** The dictionary already uses a dynamic import. The active catalogue and some indexes are built early. The service worker downloads the offline files at installation, even when the browser defers parsing. Keep an offline catalogue of titles, aliases, sense IDs and short glosses. Load examples and scenario data on opening a unit, with quick access to the next activity. In a first trial, cache common units and keep optional media separate. Preserve complete offline access to the current catalogue until the trade-off is measured. Compare cold start, bytes, first search, first unit, return visit and opening an unvisited unit in airplane mode on a real phone. Test what happens if assets cannot be fetched. Defer splitting until the measurements show a benefit.

## Evidence and limits

The [activation checks](FOUNDATION-PILOT.md) now cover definite articles, nested paths and the two pre-existing sentence keys. Continue checking real examples such as *del puente* → *du pont* and *el cuello* → *au cou* after *avoir mal*. The [1.48 rehearsal](test-runs/2026-12-22T222911Z-audit.md) is historical. Use the [latest checks](TEST-STATUS.md) for this build.

The [Council of Europe global scale](https://www.coe.int/fr/web/common-european-framework-reference-languages/table-1-cefr-3.3-common-reference-levels-global-scale) and [skill grid](https://www.coe.int/fr/web/common-european-framework-reference-languages/table-2-cefr-3.3-common-reference-levels-self-assessment-grid) describe ability. The [Instituto Cervantes curriculum](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/09_nociones_especificas_introduccion.htm) offers 20 indicative themes and encourages regional adaptation. The eight groups above are a Ruleta proposal. For Spanish grammar see [A1–A2](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/02_gramatica_inventario_a1-a2.htm) and [B1–B2](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/02_gramatica_inventario_b1-b2.htm). For example, compare *tomar un taxi*, *tomar apuntes* and *tomarse la tensión* in the [early](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/09_nociones_especificas_inventario_a1-a2.htm) and [later](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/09_nociones_especificas_inventario_b1-b2.htm) inventories.

See [level evidence and limitations](DATA-ENRICHMENT.md) and [the separate six-branch noun experiment](LEXICAL-SOURCES.md). The original dictionary, the playable collection, and the queue of proposed additions answer different questions.
