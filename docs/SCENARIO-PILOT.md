# Se revoir • one pilot, four levels

Open **Parler → Se revoir** or search for **rendez-vous**. Choose **5** for a direct comparison. Try the same decisions twice, then close midway and start again. The opening activity, day, hour and proposed places rotate on start. A choice can still lead back to a previous suggestion.

| Level | Try this with five replies |
|---|---|
| Débutant | Accept the suggested time, choose a place, respond to a social suggestion and confirm the plan. |
| Intermédiaire | Propose a time yourself. When the partner suggests moving somewhere less crowded, agree or insist on the original place. |
| Maîtrise | Negotiate when the partner says it is too far. Catch the wrong day or time and correct it. |
| Libre | Change the activity at the invitation or renegotiate it during the correction. Check that the final confirmation follows your last choice. |

Three replies keep only the essential decisions. Eight add arrival, a delay and a way to get in touch. The means of transport changes the obstacle. The partner can bring up a social question or object to the meeting place. **Choix** shows examples, **Comparer** lets the learner choose the nearest reviewed meaning, and 👋 exits early. Libre recognizes reviewed variants. It cannot interpret arbitrary Spanish.

## Author another outing

Generate the portable six-run comparison with `node scripts/dialogue-demo.mjs > conversations.html`. The [running sample](../scripts/outing-sample.mjs) is data only. These 48 precomputed five-turn examples demonstrate the engine. The in-app pilot draws live details when the learner starts.

1. In [meeting-engine.js](../js/meeting-engine.js), pass `outingScenario` two or more paired Spanish and French activities in the infinitive, two or more places including prepositions, and at least one decision. Each decision has a bilingual prompt, French instruction, options with optional spoken variants and one partner reaction per option. See the [data-only running fixture](../scripts/outing-sample.mjs).
2. The returned factory accepts `{level,length,previous,random}`. Persist only `indices` as the next `previous` at start, keyed by scenario. Use the shared exchange renderer. Keep typed and spoken replies out of storage. Partner lines count as exposure, choices as guided practice and recognized unaided words as contextual evidence.
3. Test short and long branches, disagreements, answer variants, glossary coverage and a restart with fixed randomness. Use `node --test tests/meeting.test.mjs`. Run the [topic workflow](TOPIC-WORKFLOW.md) before publishing a separate group.

This factory generates plans for an outing. A different objective such as returning a purchase needs a different sequence of decisions. It can reuse slot rotation, `exchangeSequence`, language support and the same conversation controls. The pilot reuses the meeting tile and speech controls. A separate vocabulary group, public running variant and scenario mastery badges are deferred pending feedback.
