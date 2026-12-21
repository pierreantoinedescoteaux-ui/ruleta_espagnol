# Mon quartier et mes proches

Theme 28 extends [daily vocabulary coverage](COVERAGE.md) with a common learner goal. Say where you live, introduce someone close to you and suggest a meeting place. The two filters, **Famille et amis** and **Vie de quartier**, share all 35 meanings and 70 bilingual examples with the main topic. The initial set includes 20 meanings. Search for *quartier*, *famille* or *daily life*.

## Trial

- The [topic brief](TOPIC-WORKFLOW.md) found no matches with just *maison ville ami voisin*. Adding *Invitations* and *Repères en ville* surfaced useful supporting expressions such as *¿A qué hora nos vemos?* and *en la entrada del parque*. Avoid treating *el guía* as a family member or promoting an invitation to a core noun.
- The first prompt for *el barrio* asks what you like about your neighbourhood. The second describes a quiet one. Both identify the same sense. An independent example for *el parque* offers a meeting place. The existing practice engine can ask for the word in isolation or in one of two settings. There is no reviewed branching dialogue for this topic yet.
- Keep adjective agreement visible. Compare *un apartamento pequeño* and *una casa pequeña*. For *la gente*, keep the verb singular even when the French gloss uses *les gens*. *El carro* and *el arriendo* introduce everyday Colombian usage.
- The everyday checklist gained 22 noun and 12 adjective headwords. The additional card *la amiga* complements *el amigo*. No estimate of proficiency follows from exposure to these words.

## Art and verification

The neighbourhood tile shows adjoining painted houses with a flowering balcony. Reuse the shared Blender lighting, camera and geometric shapes. The 320 px transparent WebP adds 15,784 bytes. Rebuild with the command below. Use the shared success cue and dance milestones. A custom movement can wait for a more specific action.

```sh
blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/topic-daily.py
node scripts/preview-subject.mjs 'Mon quartier et mes proches' --summary
node tests/daily.test.mjs
```

All 35 senses matched and the preview reported zero review flags. Tests check both filters, the 20 starter meanings, two different translated examples per card, reconstruction of each Spanish answer and available lookup for every Spanish token. Gloss availability still calls for contextual review, especially when a spoken phrase and its literal translation differ.
