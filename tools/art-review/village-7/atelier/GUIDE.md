# From a brief to a Village asset

**Start in the art worktree.** The [visual decisions](DIRECTION.md) describe what to preserve. The [skill](.agents/skills/ruleta-art/SKILL.md) covers execution. The [plan](PLAN.md) defines scope and acceptance. This is a review library. Only a separate authorized change can place it in the app or the shared design system.

## First two minutes

```sh
A=tools/art-review/village-7/atelier
python3 -B "$A/start.py" "asking someone on a date"
python3 -B "$A/gaps.py" "pharmacy" --reason missing
python3 -B "$A/library.py" search restaurant
python3 -B "$A/library.py" index
```

The first two commands need only Python. It prints a short brief, actual paths and likely pitfalls. It uses curated English phrases plus subject IDs. Read its output as suggestions. An ambiguous word or a compound request may need separate searches. The index requires Pillow and Node 24. It reads the actual `topicArt` resolver and writes `../.work/atelier/catalog.json`. Search by one subject, unit ID, role, builder or costume. Additional terms narrow the result. The [proof](library.webp) compares the screen-sized outputs.

At this revision 47 learning batch records refer to 44 distinct unit IDs and 23 different image paths. No unresolved image in that sample. This does not cover every route, course concept or future lesson. The index includes 138 records across local images, outfits, review shots and experimental recipes. A record can be a reuse of an existing file. It is not a new model count.

**Reuse a scene.** [Split an existing Blender source](EXTRACT.md) before looking for new geometry. The 23 curated parts include Medellín terrain and houses, the Cartagena tower, Leticia river props, a Salento cottage and restaurant settings.

**Register every reusable asset.** Follow [the collection checklist](CUTOUTS.md#add-a-useful-part-once). Use transparent pieces, separate cloud and host-controlled supports by default. A final composite is a review reference. The twelve new Cartagena assets are indexed alongside prior subjects. Run `python3 -B "$A/library.py" search cutout` for their names and local paths.

## Triage gaps

Run `python3 -B "$A/gaps.py" "requested object" --reason style` and substitute missing, meaning, rights, geometry, small, place, motion, budget or offline as appropriate. Search suggestions are queries for human or agent research, not verified assets. Also test changed context, such as calendar date versus dinner date. For an unknown setting or intent, choose search terms for tangible parts first. Mention every required object in the brief, then check coverage for each. Run the gap command explicitly for any unmentioned object even when a place or related part matched.

## Choose the cheapest credible solution

1. **Write one sentence of intent.** Identify the learning action, destination, physical size, fallback and one easily confused neighbor. For instance, an invitation for two must differ from ordering lunch. Start at 56 px for a unit and use the actual aspect ratio for a scene.
2. **Look up the whole thing first.** Open the nearest existing output, then its source. Reuse an acceptable file unchanged. Repeated vocabulary across units needs a shared mapping. Do not produce token variations to fill a grid.
3. **Then look up pieces.** In a new scene keep the model and change placement, camera and density. The sailboat comes from render-postcards. Wardrobe uses six looks in wardrobe.py. A new pose reuses them. A new city reuses the foreground and never rebakes the cast for each place. Keep a separate background for each visually meaningful crop.
4. **Check outside sources for missing parts.** Consult [the sourcing ledger](SOURCES.md) and routes.json. Search the creator's own catalog and one alternative for the specific object. Check exact redistribution, commercial use and modification rights, asset revision, attribution, bundled textures and dependencies. Do not import scripts, live links or untrusted Blender startup data. Store downloads in ignored scratch space. Unverified results remain leads. Use a license-compatible primitive or an existing fallback while blocked.
5. **Compare before investing.** In one studio, render the intact source, a small adaptation and a second use. Prefer a shared scale, material or bevel correction that helps the family. Reject cleanup that repeatedly costs more than a local part. Record actual cleanup effort separately from machine time. Only build new geometry when reuse fails or a distinctive local detail warrants it. Extract the smallest reusable piece and prove it in two settings.
6. **Close the gap permanently.** Add a keyword route, near-miss example and test in start.py, routes.json and test_routes.py. Pin accepted inputs and their licenses in sourcekit.py. Give a new builder an explicit name in parts.py, parameter values in recipes.json and a cache dependency in library.py for each additional source. Record the phone proof, bytes, repairs and unresolved decisions in the checkpoint. Missing assets must not break the exercise.

### Request one part from a venue

> From restaurant.py, isolate the soup bowl for a small lesson on ordering lunch. Show the complete object on transparent ground at 320 px and check it at 56 px in both themes. Keep text in the host. Reuse a matching export first.

The terrace uses the Rumbo house plus named builders for awning, chair, table, bowl, drink and planter. The [source](restaurant.py) records their local origins. Call the requested function alone in a new approved recipe and frame it using the same studio. The bowl and drink use tabletop coordinates. Recenter them before framing. The scene WebP is flat. For a menu, verify an actual model first. The current terrace has no menu. Record a missing piece if absent, then make it reusable once when requested.

For new venues, keep the building, street furniture and likely teaching props separately callable with a stable origin and scale. Record the frontage, entry point and footprint if future layouts may need them. Keep the full location for orientation and use an isolated prop only when it clarifies the subtask. Avoid pre-rendering unused permutations. Look up the existing export first, then a named part, then a recomposition. Budget unfamiliar modeling, rights research and visual revision separately from automated render time.

### Worked example · invitation

For a venue start from restaurant.py and the terrace job. The old burger is a baseline for comparison. Reuse the house and awning and adjust the table props. For an invitation, two angled chairs, two settings and a small bouquet suggest the occasion without a heart or face icon. [The comparison](library.webp) includes both. The five tested external meshes include a square table and dining chair. The dinner recipe reuses that chair twice, covers the table in curved linen and instantiates a local flower four times. The same flower construction appears in the pot, the cushion and a reward study. Test the smallest view with the label hidden, then restore the accessible name in the host. If the dinner reads only as a restaurant, keep the name explicit and use the larger illustration in the header. These trials do not establish comprehension by learners.

## Build, inspect, repeat

Use Blender 4.3.2 on CPU. Run from the repo root. The first group works without third-party trial downloads.

```sh
python3 -B "$A/test_routes.py"
python3 -B "$A/library.py" plan hold cartagena three
python3 -B "$A/library.py" build bloom rosette --draft
python3 -B "$A/library.py" build bloom rosette
python3 -B "$A/boat.py"
python3 -B "$A/check.py"
python3 -B "$A/clip.py"
```

The optional furniture study has an explicit network step. The app and gallery never fetch models. The last command creates the searchable standalone Library.html and comparison board.

```sh
python3 -B "$A/sourcekit.py" fetch
python3 -B "$A/sourcekit.py" verify
python3 -B "$A/library.py" build dinner chair lamp cactus --draft
python3 -B "$A/verify_library.py"
```

Scratch path is `tools/art-review/village-7/.work/atelier/`. Library outputs land in drafts or renders beneath it. Stage and cabinet drafts go directly under scratch. Their final renders go to the review-only atelier/art folder. A clean checkout initially lacks build receipts. Plan assumes a render until the first local verification. Once built, changing a recipe only invalidates that job. A shared Python source invalidates its dependent family conservatively. Stage colors are keyed by city. Inputs, Blender version, draft mode, output dimensions, alpha and checksum determine cache hits. Use `--force` after a toolchain change or when testing reproducibility. Run one build writer at a time in a worktree. Never run the original city, trail or postcard exporter directly from this workflow.

The regression test requests 500 uses of thirteen recipes. It validates deduplication, a warm cache, a damaged image, a missing image, a changed paint recipe, dry runs, repeatability, local source checks and the offline catalog. The three-reel UI and Sprint tests are separate. The workbook is a local inspection surface and supplies no production resolver.

## Palette and lighting

- [Product tokens](../../../../docs/DESIGN.md#shared-palette) govern interfaces. Paired colors, shape cues and AA contrast apply to labels and controls. Preserve cream #FFF8E9, plum #392039, sun #FFCB42 and theme-aware ink tokens in their intended roles. The unused flat token prompt in docs/IMAGES.md has a different purpose.
- **Sculpture.** Use [Rumbo](../../../../scripts/render-rumbo.py) material colors as a starting family. Cream #FFF1CF, yellow #FFBF18, coral #FF503B, berry #CB154D, ink #322141, sea #00BCAF and foliage #00774E to #BDDB26. Start with a broad disk key, soft contact shadows, physically beveled edges and Khronos PBR Neutral. A material swatch is a lighting input. Inspect the rendered result beside the reference before accepting it.
- **Places.** [palette.json](palette.json) contains the stage sky stops from horizon to zenith, ground and hill families, plus the Bogotá trail trial. Keep saturated local identifiers, a lighter distant layer, distinct foreground silhouettes and a quieter area behind faces. Review at least two neighboring cities side by side. A map miniature, repeating path, still panorama and concert stage have different jobs. Never drop the entire miniature on the horizon.
- **Bogotá trail.** The [comparison](trail-comparison.webp) shows current, image only, and image with an optional coordinated base. The 560 × 1120 trial replaces eight material colors using the original camera, random seeds and repeat geometry. 75,228 bytes versus 72,182 bytes, a possible increase of 3,046 bytes. The third column proposes #C1F1EB and #1C4651 for the host base. It reproduces the existing CSS wash and mask. This checks only backgrounds. F still needs to inspect route lines, buffers, tokens and labels before any adoption. The previous image and base remain the fallback.

```sh
blender -b -t 4 --factory-startup --python-exit-code 1 -P "$A/trail.py"
python3 -B "$A/compare_trail.py"
```

## Ownership and scale

Start with [ROLES.md](ROLES.md) for the ownership table and the [role-specific prompts](PROMPTS.md). Use [MOTION.md](MOTION.md) before composing any scene, character, interactive prop or background that might move. Decide on clean plates, stills and attachment points while geometry is still open. The shell, cast and bay demonstrations support code-only timing edits.

|Trigger|Owner and output|
|---|---|
|New course concept or ambiguous visual|Course B confirms purpose and near neighbors with A for meaning. Art records the reusable subject and target size.|
|New model, wardrobe, material or place|Art maintains editable recipes, license evidence and native and small proofs. Design reviews family, use, crop and local identity.|
|New map shape, stage grouping, nameplate or motion|F owns layout, anchor interpretation, controls, accessibility, event timing and fallbacks. C checks interaction consequences. Keep the current adapter until explicitly approved.|
|New weight, package or cache impact|G measures actual offline and first-use effects. X coordinates release and cross-area review. A passing gallery does not change defaults.|

The shared design library should eventually contain approved previews, role, variant, crop, pivot, fallback, theme, status and a link to the exact source revision. Keep meshes, textures, rights and builders in the art source library. Keep use-specific mappings outside geometry. A replacement must preserve old identifiers and fallback until all consumers migrate.

Batch by repeated concept and common construction. Start with one sample and a counterexample per family. Audit identity coverage, rejected imports, manual minutes, render seconds, bytes per new download and fixes after review. Budget distinct silhouettes and scenes. The 6 × 4 Sprint grid uses ten exports. One extra city costs one additional background and four visual checks. Outfit changes affect the four static ensemble renders and the motion sheets featuring the changed performer. Reuse approved sheets for timing edits. Only split the rig further when recurring work justifies the added complexity.
