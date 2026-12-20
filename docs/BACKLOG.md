# Ruleta backlog

[Current roadmap](ROADMAP.md) · [Design history](DESIGN.md) · [Source audit](REUSE.md)

## 1. Inland city prototype

- Keep the progression map rooted in Colombia. Lead from country to city to street to venue. Retain direct access through search and the open Situations path.
- Prototype one walkable or swipeable block with different façades, roofs, heights and signs. Include a gym, café, dance venue, transit stop and lush local scenery. Aim for a colorful, rounded, slightly surreal world. Carry over the learner’s reference palette and apply the upcoming design notes before producing a full set of art.
- The current plaza uses Three.js and custom geometry in `js/plaza.js`. Compare modular building assets from Quaternius and Kenney with the existing generator. Check individual redistribution terms, visual fit, recoloring, download size, phone performance and fallback imagery. Keep assets and lighting reusable between cities. Nothing in this item has been imported yet.
- Acceptance check: a learner recognizes three destinations without reading a menu, opens one exercise, then returns to the same street. Reduced motion and the offline fallback remain usable.

## 2. Topic practice and talking to people

- Follow [the shared feature brief](TOPIC-PRACTICE.md) for search, browsing, recognition, recall, sentence variation and grammar support. Keep topic practice available without building a progression for every group.
- Add reviewed vocabulary for countries and languages. Keep *pays* distinct from *paysages*. Version 1.10.2 routes *food* to Repas et boissons and *verbes émotions* to filtered practice. Validate discovery of word-class filters.

- Make small talk a peer of task-based lessons. Extend dancing, practicing a sport, meeting up, feelings, opinions and invitations. Include a natural follow-up beyond the original topic. Reuse reviewed phrase templates and a few acceptable answer variants.
- Prioritize running, hiking, music, culture, introductions, family and respectful dating. Later cover Montréal and bagels, Bogotá and city planning, technology, affordable community housing and local history.
- Use tags to draw relevant cards into several contexts. Keep core words short and optional vocabulary available in the book. Add words based on missing conversational needs. Expand French–Spanish pattern practice and the reverse word-building exercises.

### Personal vocabulary follow-ups

- Prioritize reviewed regional coverage. Check missing Colombian words such as *parcero*, evaluate licensed sources by meaning and regional context, and keep provenance. Imported entries should stay editable. Explore optional suggestions for topic, register, region and gender when there is evidence. Word count alone cannot classify expressions.
- Later, let a learner dictate several fields into one box using their keyboard or an optional mic. Parse explicit cues for the word, meaning, word class, situation, category, tags and notes locally. Preview a normal editable draft with uncertainty left blank. Never save from speech alone. Keep typing available and avoid storing the recording.
- Consider personal category management and optional icon selection after testing the typographic tiles. Keep personal words out of automatic sentence generation until their usage and grammatical constraints can be verified.

## 3. Interaction and rewards

- Test real microphone recognition on the learner’s phone, especially short replies, opt-in automatic listening and returning from search. Preserve manual input.
- Trial licensed expressive Colombian voices with French captions. Expand adaptive salsa, bachata and merengue arrangements. Use a small movement during practice and a larger dance finale at a unit gate. Always support quiet play.
- Explore interchangeable characters, city-specific props and additional countries once one city works well.

## Ongoing

- Make every new destination searchable, tag every new card and test Back. Keep backup compatibility, offline checks and licensing records. Use the [search checklist](ARCHITECTURE.md#search-and-navigation).
