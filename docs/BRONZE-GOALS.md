# Two everyday goals in Bronze

Search for **À la pharmacie** or **Un sentier fermé**. Open the topic and choose **Dialogue**. Each topic has one Bronze conversation with three decisions. Each decision offers two possible answers. The eight paths per conversation are variations of one task. Higher levels remain open work.

| Topic | Reused meanings | New meanings | Practice prompts | Bronze task |
|---|---:|---:|---:|---|
| À la pharmacie | 12 | 16 | 56 | Explain where and since when it hurts, find care, ask for clarification |
| Un sentier fermé | 16 | 10 | 51 | Confirm a closure, choose a departure time, ask how long a detour takes |

Prompt counts include variations on the same card. The first 20 cards in each new topic include every slot used by the dialogue. The [source rows](../data/bronze-topics.json) keep two Spanish examples with French translations per new meaning. Eighteen rows specify an exact [dictionary gloss](DICTIONARY.md) for a sense check. The Colombian *droguería* is a pharmacy here. The competing French gloss *droguerie* would give the wrong instruction.

## Walkthroughs

1. **À la pharmacie**. Try *Me duele la muñeca* (j’ai mal au poignet), then *Me duele desde ayer. ¿Dónde queda el centro de salud más cercano?* (j’ai mal depuis hier. Où est le centre de santé le plus proche ?). Ask the speaker to repeat and expect a street. On another run, ask what happens if the centre is closed and expect an alternative on the square. The dialogue gives directions, with no diagnosis or treatment.
2. **Un sentier fermé**. Confirm *la subida está cerrada* (la montée est fermée). Choose *por la mañana* (dans la matinée) and check that the other speaker remembers both the closure and your departure. Choose a route via the village or refuge, then ask *¿Cuánto tiempo se tarda caminando?* (ça prend combien de temps à pied ?). The reply names the selected route and a walking time.

## Checks for the next subject

- Use a category, context and part of speech to find candidates. Check the exact bilingual sense for each conversational role. Six body parts suit *duele*, five route features can close. A bend in the road stays useful vocabulary without becoming a closure.
- Keep the source meaning attached to every inflected frame. A feminine route takes *cerrada* in Spanish. Check agreement in French separately. Ask about walking with *caminando* in the model so the preparation slide does not assign the body part *el pie*. The equivalent phrasing with *a pie* is accepted.
- Use the [shared scenario engine](../js/scenario-engine.js) with [reviewed roles](../js/bronze-goals.js). Preserve recalled targets through the handoff and preserve the branch after a saved session. An invalid answer must leave the same turn available. Keep rehearsal prompts in [the transfer probe](../scripts/transfer-probe.mjs) separate from live content counts.
- Run `node --test tests/bronze-goals.test.mjs`, `node scripts/check-pilots.mjs` and `node scripts/audit-replay.mjs`. The [focused checks](../tests/bronze-goals.test.mjs) cover both topics, every decision path, both sentence frames and every lead meaning. The preview reuses standard feedback and existing assets. A phone check of spoken alternatives and pacing is still needed.

## Lost property

**1.52.0 trial · R125.** Search *Objets perdus* or open **Carte → En ville → Objets perdus**. The book shows 4 verbs and 25 other cards. Pick **Dialogues → Signaler une perte ou un vol**. This is a guided airport exchange for the travel area in the [intermediate curriculum](INTERMEDIATE.md). Bronze describes this lesson's starting point. It does not certify a CEFR level.

1. **Report a loss.** Start with *Necesito reportar una pérdida*. Choose the missing item and a place offered in this run. Leave your number. Listen for the same item in the reply.
2. **Report a theft.** On another run try *Quiero presentar una denuncia por robo*. You should hear a question about what was stolen. If the backpack appears, try *Me robaron la mochila*. The clerk can say *el morral* for the same bag. Choose a place and return tomorrow. The last reply should direct you back to the counter.
3. **Check the meaning.** Compare *voler (dans les airs)* and *voler (dérober)*. *Volar* and *robar* have separate examples and review histories. *Hurtar* also works in the specific sentence about theft without noticing. That exception doesn't apply to all theft or all uses of *voler*.

**What changed.** [23 original entries](../data/lost-property.json) plus six reused cards give 29 meanings, 20 in Bronze. There are 36 practice rows including variations. The new [four-turn conversation](../js/bronze-goals.js) draws from four items and four locations. Sixteen decision paths cover the two choices on each turn. They are paths through one conversation. The eight possible item and location values link directly to existing study keys. The generic suggestion tool had no suitable role pair for remembering both, so the lesson uses the shared scenario engine with its own paired phrases.

**Measure separately.** Compared with 1.51, the trial has 2,063 cards (+23), 61 topics (+1) and nine contexts with generated Bronze exchanges (+1). The two metadata exports show the same 2,040 previous keys. Only the six shared cards changed, in their context and tag lists. The standalone count rose from 549 to 550 on the same 708-spelling frequency sample, and from 95 to 97 on the same 503-spelling B1 probe. All 547 simple A1–A2 inventory spellings remain represented and the 286 linked uses still validate. A spelling match alone says little about spontaneous use.

**Production record · 23 December 2026.** The time between the draft brief and the compiled inventory was 7 min 25 s for this one topic, including reuse, rules and parallel work. Integration and the later sentence fix were outside that interval. No separate language-review timer ran. This interval cannot establish a rate for a reviewer or savings over manual work. There was no automatic promotion from the 5,000-word experiment.

**Reuse and limits.** Existing objects illustration, shared reward and browser voice playback. No new recording, character or level 2–3 exchange. Browser checks cover both intents, the map, offline search and upgrade. The source comparison verified 75 forms for *volar*, *robar* and *recuperar* across five tenses and five persons against [the pinned reference](VERB-DATA.md). The separate [phone queue](TEST-STATUS.md) covers physical device behavior. The best next language check is one unprompted account of a lost item, with a changed detail and no displayed choices. Capture a valid rejected sentence in *Mes retours*.
