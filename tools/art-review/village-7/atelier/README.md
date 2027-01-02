# Village 7 · Blender atelier

[Overview](overview.webp) · [Six cities](cities.webp) · [Local study](review.html) · [Art skill](.agents/skills/ruleta-art/SKILL.md) · [Blender entry point](studio.py) · [Checks and offline packaging](check.py)

The first pack remains in [the parent folder](../README.md). This separate direction responds to the subsequent request for an actual dimensional Colombian lottery cabinet, moving words, more detailed people and city settings. Both candidates await human review.

## For the next chat

> On art/village-7-pack, read tools/art-review/village-7/atelier/.agents/skills/ruleta-art/SKILL.md. Start with the closest existing builder and its approved reference. Use the isolated studio and show a mobile proof before considering any production change.

The skill is scoped to the review folder. From elsewhere, give the full path. No repo-wide agent settings changed. For coordination, the design references checked were origin/design/plan at 0051ccf13e2df36732e8cc99d30d056103d656f0 and origin/main at ff1a7742d276876ad6c9620f217362b0a990a057. They define the interaction, reference plates and responsibilities. The detail guidance in the skill is proposed art direction.

## Inspect the work

Open review.html locally within this checkout. Choose a reel count and draw again. The oblique view always shows the three-position model. The city selector and reaction buttons independently switch the two Sprint layers. The page has no account, storage, audio, scoring or production dependencies. From the repo root run `python3 -B tools/art-review/village-7/atelier/check.py` for a single-file offline HTML gallery under the ignored `../.work/atelier/` relative to this directory. It includes both font licenses. See the skill for draft and final render commands.

|Output in art/|Dimensions|Bytes|
|---|---:|---:|
|one.webp|1072 × 620|117318|
|two.webp|1072 × 620|119564|
|three.webp|1072 × 620|122206|
|four.webp|1072 × 870|147070|
|angle.webp|1072 × 744|115768|
|cartagena.webp|1080 × 648|220838|
|medellin.webp|1080 × 648|217016|
|salento.webp|1080 × 648|235034|
|cali.webp|1080 × 648|221944|
|bogota.webp|1080 × 648|193334|
|leticia.webp|1080 × 648|223422|
|hold.webp|1080 × 648|118064|
|jump.webp|1080 × 648|114268|
|slip.webp|1080 × 648|117794|

The 14 wordless images total 2,283,640 bytes including the angle proof. The production delta is zero. All source materials are existing Ruleta artwork, original Blender geometry and the locally licensed [Kenney city kit](../../../../scripts/kit/README.md). The landmark builders use their original meshes and paint without the map plinth. The stage rebuilds those scenes with a shared camera so their perspective matches the stage. The six foreground characters adapt the market keeper's facial construction and plaza costume and instrument identities.

## Decisions for design and F

- **Roller windows.** A transparent nine-slice border cannot locate the new rigid drums. This study uses an opaque body with transparency around the silhouette. It leaves the v1 manifest alone. If approved, consider a distinct optional cabinet adapter using contain plus one normalized rectangle per reel. The local `settings.layouts` fixture stores center x, center y, width and height as percentages. Divide by 100 for fractions. Keep all words, language, focus, timing and hit targets outside the image. The lever is decorative. Preserve all three verb reels. Use CSS when fit or text scale requires it.
- **Readability.** The demo keeps a separate text summary that scales with font preferences. The in-window words scale with the image. At 320 px they are small. An actual practice renderer must keep the larger, reflowable reading surface. Test whether the cabinet leaves enough room for a keyboard and feedback. The fixed cabinet requires more vertical room than the first trim.
- **Contact and timing.** Six city scenes and three transparent foregrounds yield 18 combinations. The floor, cast and shadows are rendered together from the same 17° camera. The duo raises both feet at the success apex, shifts weight for a missed step and holds hands at rest. These are pose studies with the full group. They do not replace timed individual performer entrances or the existing sheets. Keep those sheets and the CSS stage as the fallback until any future rig decision. The v1 stage role can vary by city. A combined ensemble layer would need separate opt-in handling. Review face contrast, instrument spacing and scenery density on small phones.
- **Local verification.** Chromium exercises four layouts at four draws in two themes and two viewports, interrupted motion, reduced motion, a 200% summary, missing foreground and missing cabinet. For every city and pose, compare pixels in the performer area before and after drawing the cast. A color filter initially brought the background to the front while the cast still passed a DOM visibility check. Explicit stacking and this pixel test guard against recurrence. Only the word strips animate. Actual device use and live routes remain untested.

## Reuse and render cost

Building the cabinet once per geometry lets new words use it without another render. Separating the floor and cast from the setting needs nine exports for 18 combinations. A changed pose requires one render. A changed city requires one render. The draft switch uses a quarter of the pixel count. The city pass enables [Cycles adaptive sampling](https://docs.blender.org/manual/en/4.3/render/cycles/render_settings/sampling.html) with 8–22 samples. Figures use 42 and the cabinet uses 22. Blender 4.3.2 on this Cloud host reported no OpenImageDenoise support in an isolated probe. Denoising is disabled. No speedup benchmark is claimed.

The repo already provides fitting meshes and builders. [Kenney's CC0 platformer assets](https://github.com/KenneyNL/Starter-Kit-3D-Platformer/blob/main/README.md) were considered from their documentation only. They do not establish a match for the existing cast identities, grips and poses. No external asset or new runtime dependency was added.
