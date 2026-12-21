# Mon quartier et mes proches

Theme 28 extends [daily vocabulary coverage](COVERAGE.md) with a common learner goal. Say where you live, introduce someone close to you and suggest a meeting place. Five filters share 81 meanings, 162 authored examples and 28 additional prompts from the introductions role. Search *quartier*, *famille*, *préférences*, *repas* or *routine*. The initial set contains 28 meanings on new starts. Existing learners with a started 20-word foundation retain that selection.

## Palabras trial

- **Vocabulary and classification.** Added 46 original cards with French and English meanings to the original 35. Nouns retain their Spanish articles. *El idioma* is masculine. *La mañana* and *la tarde* are time periods, while *mañana* and *tarde* also work as adverbs. *Bajo* in *bajo la lluvia* is a preposition. Keep *Repas entre amis* separate from the existing *À table* category to preserve both targeted views. Both belong to *Repas et boissons*.
- **Practice.** Use the same translated example builder on the topic, child lists and Mémoire. When a reviewed example needs a specific present-tense form, set its index in the card’s optional `examplePersons` array, in example order. The shared resolver supplies the actual form. Test *Me gusta bailar salsa* against *Me gustan los conciertos*, *¿Quedamos en el parque?* against *Podemos quedar a las cinco*, and *duele* against *duelen*. Preserve the two-field example format. All six added verbs have tables. The brief found no missing targets. The existing role proposals for theme 28 remain empty, so introductions dialogue still needs editorial work.
- **Review.** Theme 17 gained five suggested supporting terms for café visits. *La mesa* and *el precio* are relevant to ordering and paying. Neither belongs in the drink slot. The drink exchange still accepts *un tinto* and proposes another choice such as *un jugo*. Theme 28 still links to invitations and landmarks. *¿A qué hora nos vemos?* and *en la entrada del parque* make a plausible exchange. Both previews reported zero review flags.
- **Presentation.** Reuse the existing neighborhood miniature, shared action, music, playback, and celebration hooks. No new scene or recording ships with these cards. The content stays in the cached daily module. Exercise and pronunciation behavior remain shared.

## Original trial

- The [topic brief](TOPIC-WORKFLOW.md) found no matches with just *maison ville ami voisin*. Adding *Invitations* and *Repères en ville* surfaced useful supporting expressions such as *¿A qué hora nos vemos?* and *en la entrada del parque*. Avoid treating *el guía* as a family member or promoting an invitation to a core noun.
- The first prompt for *el barrio* asks what you like about your neighbourhood. The second describes a quiet one. Both identify the same sense. An independent example for *el parque* offers a meeting place. The existing practice engine can ask for the word in isolation or in one of two settings. The Palabras update adds a [shared introductions dialogue](GENERATOR-AUDIT.md) for seven relationships. Search *conversation famille* or *conversation quartier*.
- Keep adjective agreement visible. Compare *un apartamento pequeño* and *una casa pequeña*. For *la gente*, keep the verb singular even when the French gloss uses *les gens*. *El carro* and *el arriendo* introduce everyday Colombian usage.
- The everyday checklist gained 22 noun and 12 adjective headwords. The additional card *la amiga* complements *el amigo*. No estimate of proficiency follows from exposure to these words.

## Art and verification

The neighbourhood tile shows adjoining painted houses with a flowering balcony. Reuse the shared Blender lighting, camera and geometric shapes. The 320 px transparent WebP adds 15,784 bytes. Rebuild with the command below. Use the shared success cue and dance milestones. A custom movement can wait for a more specific action.

```sh
blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/topic-daily.py
node scripts/preview-subject.mjs 'Mon quartier et mes proches' --summary
node tests/daily.test.mjs
```

All 81 senses matched and the preview reported zero review flags. Tests check all five filters, new and previously started foundations, two different translated examples per card, reconstruction of each Spanish answer and available lookup for every Spanish token. Gloss availability still calls for contextual review, especially when a spoken phrase and its literal translation differ.
