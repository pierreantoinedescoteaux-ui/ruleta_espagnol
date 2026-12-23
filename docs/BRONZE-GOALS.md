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
