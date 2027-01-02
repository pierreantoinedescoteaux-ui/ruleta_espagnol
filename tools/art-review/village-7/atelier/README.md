# Village 7 · Blender atelier

[Six-city asset sheet](../review/city-parts.webp) · [Blender collection](native/Ruleta-parts.blend) · [Split a Blender scene](EXTRACT.md) · [Individual pieces and bundles](../review/scene-parts.webp) · [Medellín](../review/medellin-kit.webp)

[Transparent component kit](CUTOUTS.md) · [Editable floor](motion/cutouts/plinth.js) · [Sky-free comparison](../review/cartagena-kit.webp) · [Searchable inventory](motion/cutouts/catalog.json)

[Five-person Sprint and mixer](SPRINT-AUDIO.md) · [Team prompts](PROMPTS.md) · [Owners](ROLES.md) · [Motion handoff](MOTION.md) · [Design decisions](DIRECTION.md) · [Workflow and owners](GUIDE.md) · [Source ledger](SOURCES.md) · [Asset study](library.webp) · [Trail colors](trail-comparison.webp) · [Execution plan](PLAN.md)

[Overview](overview.webp) · [Six cities](cities.webp) · [Local study](review.html) · [Art skill](.agents/skills/ruleta-art/SKILL.md) · [Blender entry point](studio.py) · [Checks and offline packaging](check.py)

The original v1 pack remains in [the parent folder](../README.md). This separate direction responds to the subsequent request for an actual dimensional Colombian lottery cabinet, moving words, more detailed people and city settings. Both candidates await human review.

## For the next chat

> Use branch art/village-7-pack. From the repo root run `python3 -B tools/art-review/village-7/atelier/start.py "the requested brief"`. Follow the local skill and DIRECTION.md, open the listed proofs and inspect the existing builder before proposing a new model. Use gaps.py when evidence or coverage is missing. Stay review-only.

A new chat starting at the repository root or on main might not discover this folder automatically. Give it the branch and command above. Inside this review tree AGENTS.md points to the skill.

For coordination, the design references checked were origin/design/plan at 0051ccf13e2df36732e8cc99d30d056103d656f0 and origin/main at ff1a7742d276876ad6c9620f217362b0a990a057. They define the interaction, reference plates and responsibilities. The detail guidance in the skill is proposed art direction.

## Inspect the work

For a longer draw in the offline gallery, increase reel speed and time to first stop while leaving the lever at 680 ms. From the repo root run `python3 -B tools/art-review/village-7/atelier/motion_lab.py` to build and verify Motion.html with twelve presets for the bay, cabinet and new cast. See [the motion settings](MOTION.md) for independent timing, limits and ownership.

Open review.html locally within this checkout. In managed Chromium sessions that block file navigation, check.py embeds the bytes and uses Playwright page.set_content offline. Choose a reel count and draw again. The working view uses an 8° turn and 9° elevation. The stronger oblique view always shows the three-position model. The arched hand-painted roof, staggered floral details and brass sleeves surround physical curved drums. The city selector and reaction buttons independently switch the two Sprint layers. The page has no account, storage, audio, scoring or production dependencies. From the repo root run `python3 -B tools/art-review/village-7/atelier/check.py` for a single-file offline HTML gallery under the ignored `../.work/atelier/` relative to this directory. It includes both font licenses. See the skill for draft and final render commands.

|Output in art/|Dimensions|Bytes|
|---|---:|---:|
|one.webp|1072 × 620|119280|
|two.webp|1072 × 620|129864|
|three.webp|1072 × 620|133414|
|four.webp|1072 × 870|177912|
|angle.webp|1072 × 744|126758|
|lever.webp|1072 × 620|4734|
|knob.webp|1072 × 620|3816|
|cartagena.webp|1080 × 648|167588|
|medellin.webp|1080 × 648|191772|
|salento.webp|1080 × 648|124460|
|cali.webp|1080 × 648|158858|
|bogota.webp|1080 × 648|161654|
|leticia.webp|1080 × 648|148174|
|hold.webp|1080 × 648|109316|
|jump.webp|1080 × 648|112932|
|slip.webp|1080 × 648|108824|
|retry.webp|1080 × 648|108146|

The 17 wordless images total 2,087,502 bytes including the angle proof. The production delta is zero. The seventeen scene and cabinet exports use original geometry and existing Ruleta builders. The shared studio also supports the locally licensed [Kenney city kit](../../../../scripts/kit/README.md). These settings reuse individual postcard and Rumbo parts at landscape scale. The six map tiles are distinct UI assets. Cartagena uses the original postcard sailboat function, tower, rampart and bay. Medellín uses the original cable, auto-colored hillside houses and two mountain layers. Salento has a café, wax palms and coffee rows. Cali uses sunset balconies, Bogotá has Monserrate and brick towers against blue sky, and Leticia looks over the river to stilt homes. The app’s full travel postcards cover three places plus a festival scene. All six have vertical trail backdrops. The stage rebuilds those scenes with a shared camera so their perspective matches the stage. The six foreground characters adapt the market keeper's facial construction and plaza instrument identities. Wardrobe recipes preserve the two leads’ silhouettes while changing hem lift by pose. The dancer wears loose curls and layered tricolor ruffles. Her partner wears a loose ivory shirt and pleated brown trousers. The musicians wear bright street jackets. The source photos are excluded.

## Decisions for design and F

- **Roller windows.** A transparent nine-slice border cannot locate the new rigid drums. This study uses an opaque body with transparency around the silhouette. It leaves the v1 manifest alone. If approved, consider a distinct optional cabinet adapter using contain plus one normalized rectangle per reel. The local `settings.layouts` fixture stores center x, center y, width and height as percentages. Divide by 100 for fractions. Keep all words, language, focus, timing and hit targets outside the image. The two lever layers are decorative. Their motion and speed are client-controlled. See MOTION.md for pivot units, browser-only control and the separate city example. Preserve all three verb reels. Use CSS when fit or text scale requires it.
- **Readability.** The demo keeps a separate text summary that scales with font preferences. The in-window words scale with the image. At 320 px they are small. An actual practice renderer must keep the larger, reflowable reading surface. Test whether the cabinet leaves enough room for a keyboard and feedback. The fixed cabinet requires more vertical room than the first trim.
- **Contact and timing.** Six city scenes and four transparent foregrounds yield 24 combinations. The floor, cast and shadows are rendered together from the same 17° camera. The duo raises both feet at the success apex, shifts weight for a missed step and holds hands at rest or during a disappointed retry. These four images are static studies with the full group. See [the separate animated performance](MOTION.md) for solos, the turn, the seated stumble and four independent musicians. They do not replace timed individual performer entrances or the existing sheets. Keep the existing app fallback available during review. The v1 stage role can vary by city. A combined ensemble layer would need separate opt-in handling. Review face contrast, instrument spacing and scenery density on small phones.
- **Local verification.** Checks sample the stationary caption plates and the drum backgrounds under live text for at least 4.5∶1 nominal contrast with the ink. Chromium exercises four layouts at four draws in two themes and two viewports, interrupted motion, reduced motion, a 200% summary, missing foreground and missing cabinet. For every city and pose, compare pixels in the performer area before and after drawing the cast. A color filter initially brought the background to the front while the cast still passed a DOM visibility check. Explicit stacking and this pixel test guard against recurrence. The labels sit on fixed brass and enamel plates. Words rotate in 60° sectors about a shared axis in CSS 3D, with staggered stops and a small rebound. Checks compare header coordinates and opposing tilts mid-spin. The cabinet is a pre-rendered WebP. Actual device use and live routes remain untested.

## Reuse and render cost

Building the cabinet once per geometry lets new words use it without another render. Separating the floor and cast from the setting needs ten exports for 24 combinations. A changed pose requires one render. A changed city requires one render. The draft switch uses a quarter of the pixel count. The city pass enables [Cycles adaptive sampling](https://docs.blender.org/manual/en/4.3/render/cycles/render_settings/sampling.html) with 8–22 samples. Figures use 42 and the cabinet uses 22. Blender 4.3.2 on this Cloud host reported no OpenImageDenoise support in an isolated probe. Denoising is disabled. No speedup benchmark is claimed.

For an optional silent walkthrough after checking the gallery use `python3 -B tools/art-review/village-7/atelier/clip.py` with FFmpeg installed.

### Motion package

See [the playback and rebuild guide](MOTION.md) and [copyable prompts](PROMPTS.md). Orquesta-Mobile.html and Orquesta.html support [six locations and two surfaces](MOTION.md#home-city-backdrops). Orquesta-Sprint-7.mp4 shows the Cartagena performance. The earlier Salsa.html and Salsa-V5.mp4 compare the four-person cast, alternate endings and separate [sampled score](SOUND-STUDY.md). Select Classic for the old player. All review files are local. The timing, sheet mapping and crop are private review fixtures. The v1 contract and production fallbacks are unchanged.

|Motion WebP|Bytes|
|---|---:|
|[apron.webp](motion/apron.webp)|6,002|
|[harbor.webp](motion/harbor.webp)|28,488|
|[band.webp](motion/band.webp)|651,556|
|[bay.webp](motion/bay.webp)|143,878|
|[deck.webp](motion/deck.webp)|14,582|
|[flag.webp](motion/flag.webp)|39,900|
|[gull.webp](motion/gull.webp)|23,628|
|[join.webp](motion/join.webp)|452,138|
|[keys.webp](motion/keys.webp)|261,728|
|[raise.webp](motion/raise.webp)|115,948|
|[rest.webp](motion/rest.webp)|116,084|
|[Meadow deck](motion/meadow/deck.webp)|16,302|
|[Meadow keys](motion/meadow/keys.webp)|284,006|
|[Meadow salute](motion/meadow/raise.webp)|124,602|
|[Meadow rest](motion/meadow/rest.webp)|124,264|
|[Meadow rhythm](motion/meadow/ritmo.webp)|345,756|
|[ritmo.webp](motion/ritmo.webp)|324,246|
|[sail.webp](motion/sail.webp)|9,548|
|[solos.webp](motion/solos.webp)|453,030|
|[stumble.webp](motion/stumble.webp)|1,091,206|
|[turn.webp](motion/turn.webp)|1,252,530|

The 21 movement files total 5,879,422 bytes. Together with the 17 static exports and optional 75,228-byte trail, this study totals 8,042,152 bytes of WebP. The [note bank](sound/instruments.json), [percussion and audience additions](sound/accents.json) and the first 38,924-byte audience excerpt together add 653,170 bytes. The [Orquesta loop bank](sound/loop/loop.json) adds 849,244 bytes. Combined art and sound in this accounting total 9,544,566 bytes. This excludes the separate 130,986-byte [transparent still kit](CUTOUTS.md), earlier pack, trials, code and review material. Delivery cost to the app is zero. The offline gallery embeds sound and pictures for convenience. Do not preload the gallery or all sheets into the app. Before integration measure memory on devices, inspect atlas decoding and choose which clips to load.

The optional [object studies](SOURCES.md) are independent of these seventeen images. Their fetch is explicit and the app has no new runtime dependencies.
