# Ruleta · Spanish practice for French speakers

## Our north star

**Teach new Spanish words and patterns. Help learners combine them with what they already know to say something new.**

**[Research wave 3 · start or resume a Goal](research/waves/README.md)** · [Outcomes, failures and next tests](research/waves/EVIDENCE.md). This shared research checkout includes three earlier prototypes. It is separate from the deployed app.

You know *las botas rojas*. Today you learn how the thing you like changes the verb, as in *me gusta el abrigo* and *me gustan las botas*. Then someone asks *¿Qué vas a ponerte si llueve mañana?* Can you put those pieces together to answer, then adapt when the situation changes?

| What you want to say | One way to say it |
|---|---|
| Describe the boots | Las botas son rojas. |
| Explain a preference | Me gustan más las botas rojas que las negras. |
| Make a plan and give a reason | Si mañana llueve, voy a ponerme las botas rojas porque me gustan más que las negras. |
| Reuse that pattern at the market | Voy a comprar la manzana roja porque me gusta más que la verde. |

**Two questions guide us.** What did you learn today? Can you use it a few days later in another unit, without seeing the answer?

[Open Ruleta](https://pierreantoinedescoteaux-ui.github.io/ruleta_espagnol/) · [Install for offline practice](docs/OFFLINE.md) · [Read the learning principles](docs/LEARNING-DESIGN.md#north-star)

[How the curriculum, adaptive practice and sentence generation fit together](docs/ARCHITECTURE.md#learning-systems) · Design proposal

[Find an area, its history and its dependencies](docs/areas/README.md) · [Independent research Goals](docs/RESEARCH-GOALS.md)

## What works today

Ruleta teaches Latin American Spanish through a French interface, with a focus on Colombia. Follow the map and your daily plan, choose a verb and tense, practise vocabulary, revisit mistakes or try a guided dialogue. Those choices stay valuable. The curriculum gives you a destination, focused practice helps with a sticking point, and conversations give you a reason to use it.

On Android, open the app in Chrome and choose **Install app** or **Add to home screen**. Check **Réglages → Hors ligne** before travelling. Progress is saved on your device. You can export a backup in **Réglages**. Speech features depend on your device and browser.

## What we’re exploring next

We want the same small patterns to work together across units. New vocabulary should open up new things to say in activities you already use. You should be able to keep tapping [Continuer](docs/LEARNING-DESIGN.md#what-continue-means) as the path introduces new words, meanings and patterns, brings earlier material back and moves you forward after review. The engine should decide how much to combine, when to isolate a difficulty and when to let you try again in a fresh situation.

- **Meaning guides the choices.** Rain makes boots a likely suggestion. A dress in the rain is still possible. A surprising answer can be grammatical and useful.
- **Feedback follows what you showed.** If you say *me gusta las botas rojas*, you got the color right. The next prompt should check whether you can use *gustan* with a different plural subject.
- **The next research question** is whether we can discover and reuse those relationships with less hand-editing. The [offline prototype](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/raw/refs/heads/main/docs/Ruleta-atelier.html) still uses hand-picked combinations. Automatic discovery and adaptive practice across the curriculum remain open work.

[How we teach](docs/LEARNING-DESIGN.md#learning-something-new) · [Types of questions](docs/LEARNING-DESIGN.md#choosing-the-question) · [Research index](docs/ENGINE-RESEARCH.md#research-index) · [Evidence and open questions](docs/ENGINE-RESEARCH.md#evidence-for-the-north-star) · [Roadmap](docs/ROADMAP.md)

## Working on Ruleta

Read the [project instructions](AGENTS.md) and [current handoff](docs/RESUME.md) first. For any learning change, identify what is new, what the learner can reuse and what a response in a changed situation actually demonstrates.

Run the app locally with plain HTML, CSS and JavaScript modules. From the repository root, run the following command and open [localhost:8000](http://localhost:8000).

```bash
python3 -m http.server 8000
```

[Design](docs/DESIGN.md) · [Architecture](docs/ARCHITECTURE.md) · [Testing](docs/TESTING.md) · [Artwork](docs/IMAGES.md)

<details>
<summary>Earlier releases and design history through 1.79.0</summary>

These notes describe past builds. For current priorities, see the [roadmap](docs/ROADMAP.md). The [original vision](docs/VISION.md) and [early feedback](docs/CONTEXT.md) are preserved for context.

**[Rumbo 1.79.0 · Offline installation](docs/OFFLINE.md)** · Open the installed icon online once. Look for **Réglages → Hors ligne → ✓ Prêt hors ligne** before travelling. Use the same [app link](https://pierreantoinedescoteaux-ui.github.io/ruleta_espagnol/) for friends.

**[Rumbo 1.78.0 · Conversation choices](docs/DIALOGUE-EXPANSION.md)** · Try different goals within one medal, answer in more ways and explore nearby words. Open Heure et durée → Dialogues to compare all three levels.

**[Rumbo 1.77.1 · Difficult words](docs/FEEDBACK-177.md#difficulty-flags--1771)** · Hold the flag for a hint. Tap to add extra memory practice. After three successful spaced recalls, normal scheduling resumes.

**[Rumbo 1.77.0 · Finishing a unit](docs/FEEDBACK-177.md)** · Learn at your chosen pace, flag a hard word for later and follow your medal to the next stop.

**[Rumbo 1.76.0 · Curriculum placement](docs/CURRICULUM-PLACEMENT.md)** · New subjects find a chapter and new cards enter an appropriate tier while saved progress stays intact.

**[Rumbo 1.75.0 · La chiva](docs/TOUR.md)** · Earn souvenirs on a six-city trip, change the paint and hear a line of Spanish at each night stop.

**[Rumbo 1.74.0 · Grammar on the path](docs/GRAMMAR-PATH.md)** · Six new lessons, a second conversation for each adaptive pattern, custom pace and exact resume.

**[Rumbo 1.73.0 · One tap per mark](docs/ONE-CONTROL.md)** · Change how often a word comes back, [use prepositions in conversation](docs/GRAMMAR-PRACTICE.md#second-learner-walkthrough--1730), and check [which meanings can be practised](docs/LEXICAL-REUSE.md).

**[Rumbo 1.72.0 · Grammar in context](docs/GRAMMAR-PRACTICE.md)** · Practise 80 sentence decisions, find [104 new standalone meanings](docs/LEXICAL-LIFT.md) across 22 units and revisit [weak supporting words](docs/CONTEXT-PRIORITY.md) in suitable sentences.

**[Rumbo 1.71.0 · Learning controls](docs/LEARNING-CONTROLS.md)** · Choose a mix, double the time between successful reviews or pause familiar vocabulary in bulk.

**Rumbo 1.70.0** · [108 practice targets in nine units](docs/CONVERSATION-BRIDGE.md) · [Fairer review rotation](docs/LEARNING-TRIALS.md) · [Verb meaning or conjugation?](docs/DIAGNOSIS.md)

**[Rumbo 1.69.0 · Vocabulary placement](docs/WORD-START.md)** · Mark familiar vocabulary by unit or type, keep exceptions and choose whether mastered words return for review.

**[Rumbo 1.68.0 · Mes acquis](docs/VERB-CATCHUP.md)** · Tell Verbes which tenses you already know. Preview the next lesson and keep your actual scores and missed forms.

**[Rumbo 1.67.0 · Recall settings](docs/WORD-LESSONS.md)** · Choose the number of independent recalls for a new word, ✓ or ✓✓ in Réglages → Pratique → Rappels par mot.

**[Rumbo 1.66.0 · Simpler routes](docs/SCREEN-AUDIT.md)** · Keep the next lesson one tap away, find a theme by name and combine practice formats in a unit.

**[Rumbo 1.65.0 · Mots](docs/WORD-LESSONS.md)** · Start a compact vocabulary lesson, learn verb meanings together and move from quiz to independent recall automatically.

**[Rumbo 1.64.0 · Practice audit](docs/PRACTICE-AUDIT.md)** · Recall each meaning once per answer, separate verb choice from inflection and revisit real mix-ups in **Mots proches**.

**[Rumbo 1.63.0 · Mon voyage](docs/VOYAGE.md)** · Unlock three Colombian destinations through practice. Follow Spanish clues to light the village for Noche de las Velitas.

**[Rumbo 1.62.0 · Mots proches](docs/WORDS.md)** · Tell similar spellings apart, search themes and see the next lesson. Independent recall and dialogue now contribute to the same short break.

**[Rumbo 1.61.0 · Daily goals](docs/GOALS.md)** · Tap the home bar for answers, new words by theme or a dated course goal.

**[Rumbo 1.60.0 · Daily practice](docs/JOURNEYS.md)** · Compare home screens, find the shortest routes and check [how scores and recommendations work](docs/MECHANISMS.md).

**[Review requests and fixes](docs/REVIEW.md)** · Find a change, check where to try it and reply with its ID.

**[Older features and decisions](docs/OLDER-FEATURES.md)** · [Phone checklist](docs/TEST-STATUS.md#à-tester-sur-le-téléphone) · [Atlas trial guide](docs/ATLAS.md)

**[Test status by feature](docs/TEST-STATUS.md)** · [Requirements](docs/FEATURES.md) · [Run the tests](docs/TESTING.md)

**[Meaning links · 1.54.0](docs/MEANING-MAP.md)** · Find related words, read Spanish equivalents and try new wording in two dialogues.

**[Guided visit and internet support](docs/BRONZE-GOALS.md#study-imports)** · Try two conversations that change with your answer. [See how a meaning links to alternatives](docs/WORD-PIPELINE.md#linked-meanings-in-practice).

**[Objets perdus](docs/BRONZE-GOALS.md#lost-property)** · Try the two reports and check [which alternatives count](docs/WORD-PIPELINE.md#where-synonyms-help).

**[Install Ruleta](https://pierreantoinedescoteaux-ui.github.io/ruleta_espagnol/)**

Open the link in Chrome on Android and select **⋮ → Add to Home screen → Install**. In Safari on iPhone, select **Share → Add to Home Screen**. Open the icon online and wait for **Prêt hors ligne** in Réglages.

**Report a problem or a useful feature** · Tap **?** or the exercise menu **☰**, then **👎** or **👍**. Add a note if useful. The rating and edits save immediately on this device, even offline. Tap **Terminé** to return. From **Réglages → Mes retours**, search by word, topic or ID. Tap a report to edit or remove it. Expand **Repères** to see the page and available exercise identifiers. **Télécharger** exports the visible reports as one text file. Clear the search to export everything. **Copier** and, on supported phones, **Partager** are also available.

Reports stay in this browser until you choose to share them. The export includes the date, app version, rating, screen, available exercise cue and note. Review the text for personal content before sharing. There is no automatic upload. Reports are separate from progress backups and can be lost if site data is cleared.

Progress stays in the current browser on this site. To move from a private preview, use **Réglages → Sauvegarde → Exporter** there, then **Importer** on this site. Back up any existing progress first. Import replaces progress and turns off automatic microphone activation.

**v1.12.0 candidate** · `feature/relieve` uses warm surfaces and [reusable 3D artwork](docs/IMAGES.md). Open **Carte** for six Colombian landmarks or **Lieux** for four practice venues.

**v1.11.2** · `feature/minimal` uses icon-only navigation with a gear for settings and a magnifier for search. In Lexique use **Partout** to search across Ruleta. The build includes a personal vocabulary notebook, editable [dictionary suggestions](docs/DICTIONARY.md), bullet notes and category jumps. Open **Lexique → ＋**. Save a backup through **Réglages** before switching devices. The adapted dictionary data is separately licensed under CC BY-SA 4.0.

**v1.10.2 candidate** · `feature/themes` keeps global search focused on a few topics and activities. Try **Chercher → verbes émotions** for a filtered round or **gym** for practice and vocabulary.

**v1.10.1 candidate** · `feature/reprise` keeps your place when looking up words in a conversation. Try **Chercher → dialogue gym** or **phrases salsa**.

**For Codex and Claude** · [Resume](docs/RESUME.md) · [Learner decisions](docs/LEARNER.md) · [Simulated learner checks](docs/PLAYTEST.md). Run `python3 scripts/checkpoint.py` for the branch and handoff or add `--check` to verify integration. Use `python3 scripts/acceptance.py run` for the full pass with dated evidence. These checks use Python 3.11+, Git and Node 24. Mobile tests also use Python Playwright and Chromium.

**v1.10 candidate** · `feature/boussole` adds global search, two independent learning paths, illustrated vocabulary categories and social gym practice. [Current roadmap](docs/ROADMAP.md) · [Prioritized backlog](docs/BACKLOG.md) · [Adding searchable content](docs/ARCHITECTURE.md#search-and-navigation)

**v1.9 candidate** · `feature/pratique` starts practice from Accueil, unlocked map stops or any plaza location. The book opens the reference. Swipe the verb table to change tense. See [lesson design and source notes](docs/LESSONS.md).

**v1.8 candidate** · `feature/repaso` adds spoken or typed vocabulary recall. Open **Lexique → Mes mots → De mémoire** with even one saved word. See [the review schedule and migration notes](docs/project.md).

**v1.7 preview** · `feature/aventura` includes a six-city grammar map and an open 3D plaza. Open **Réglages** to check the version and turn on world music, quiet lesson music or automatic speech input. Browser speech recognition may transmit audio to the browser provider.

Read [the handoff](docs/project.md) and [test priorities](docs/ROADMAP.md). Use `python3 -m http.server 8000` to serve the repository locally. No build step is required. Run `python3 scripts/acceptance.py run` before release to check the whole app and record results.

**Design history** · [Cartagena pilot](docs/NEXT.md) · [Sources and reuse checks](docs/REUSE.md) · [Fiches de langue](docs/WORD-BUILDING.md)

**v1.4** · [Lexique](https://pierreantoinedescoteaux-ui.github.io/ruleta_espagnol/#lexique) includes French and Spanish lookup and optional selection quizzes. See [using Ruleta alongside Speak](docs/SPEAK.md).

**v1.3** · Open [Carte](https://pierreantoinedescoteaux-ui.github.io/ruleta_espagnol/#carte) for a six-unit grammar path. Tap any stop to preview its tables. Optional browser speech recognition checks transcripts and may send audio to a transcription service. Manual practice and keyboard checks work offline.

</details>
