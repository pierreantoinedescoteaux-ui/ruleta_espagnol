# Cartagena · reusable transparent parts

[Wide and portrait proof](../review/cartagena-kit.webp) · [Inventory](motion/cutouts/catalog.json) · [Layout coordinates](motion/cutouts/layouts.json) · [Floor drawing](motion/cutouts/plinth.js) · [Blender models](cutouts.py)

For the [Medellín layouts](../review/medellin-kit.webp) and other existing models use [the extraction workflow](EXTRACT.md).

**Status.** This is an editable still study for F. It uses the newer five musicians and one linked dance pose. The earlier [animated ensemble](SPRINT-AUDIO.md) still uses aligned wing sheets with the floor baked into their lower rows. Repositioning each moving musician requires isolated animation passes with consistent pivots and a shadow pass. Changing the orchestration or regenerating the music is unnecessary for that work.

## Try it without Blender

From the repository root, set `A=tools/art-review/village-7/atelier`. Run `python3 -B "$A/check_cutouts.py"` with Pillow, Playwright and Chromium on the path. Open `tools/art-review/village-7/.work/atelier/Cartagena.html` offline. It uses local embedded assets and works without a server.

- Drag a component, or focus it and use arrow keys. Use **Large** and **Portrait** to compare two arrangements. Changing format resets positions. Use **Exporter JSON** before switching or closing the file. Restore a local file with **Importer JSON**. There is no automatic saving, server or account sync.
- **Recover an earlier layout.** If the previous study is still open, copy the JSON from **Positions**. In the new study, open **Positions**, paste under **Coller des positions enregistrées** and choose **Appliquer**. The file and paste paths check a fixed schema, both supported formats, known asset IDs, bounds, platform parameters, visibility and color settings. Invalid input leaves the composition untouched. The import limit is 32 KiB.
- **Eau** hides water. **Décor** controls all scenery. **Estrades** toggles supports. In **Individuelles**, each player and the couple have their own support. In **Par groupe**, three bases can be positioned independently. Use **Modifier** to choose one. Change material, width, depth and roundness. Choose **Cercle** or **Ovale** for exact plan proportions. Adjust the two veils and couple size independently. Use **Rétablir** to return to the starting layout.
- A physical circle with the default camera looks elliptical. In [plinth.js](motion/cutouts/plinth.js), call `drawPlinth(canvas, {width:120, depth:120, roundness:100, projection:0.30, surface:'grass', seed:2})` on a dedicated empty canvas. Use projection 1 for a face-on circle. The return value gives the width, height and distance from the lower edge to the support center. Keep feet on this center. Cache the canvas while the shape stays constant. The 1,932-byte helper draws only on a geometry or material change. No extra texture or 3D runtime is required.

## Layout and library contract

The local catalog is an inventory of stills. It is separate from the shared v1 role manifest. Resolve only registered local WebPs relative to the collection folder. Do not load scripts from metadata. Each entry lists source dimensions, bytes, search terms, consumer and bottom-center anchor. The [layouts](motion/cutouts/layouts.json) use a reference canvas with x increasing rightward and y downward. Each part has [center x, bottom y, width] in layout pixels. Use intrinsic proportions. The wood entries describe optional procedural supports. Keep clouds behind the skyline, the boat over water, supports beneath feet and the couple in front. Camera, pose, dress and instrument are part of the artwork. F owns placement, theme, interaction, accessibility and motion preferences.

The twelve Blender images total 130,986 bytes. The editable scene uses eleven images totaling 124,716 bytes. A 6,270-byte fixed wood fallback is optional. The 11 images occupy roughly 2.24 MiB at four bytes per decoded pixel before browser and canvas overhead. Additional independent pieces can increase request count and memory. Reuse decoded files across layouts. Measure a physical phone before adoption. Keep a usable fallback with optional scenery missing. Compare the visual weight of the coupled pose and hands on both themes. The controls permit experiments, including overlaps. The proposed default is a 22% scenery tint and a 31% floor tint. Tests cover the shipped defaults.

**Keep overlapping objects solid.** Mix each scenery or base RGB channel toward the theme surface in sRGB, preserving the original alpha. The editor uses inline SVG component transfers with a shared filter per tint setting. Keep the cast outside these filters. Reducing group or layer opacity can make the sea show through solid wood. To check a new treatment, compare the same opaque pixel alone and over a contrasting object at maximum tint. Its color should stay the same. A transparent margin must still reveal the background. [The offline browser check](check_cutouts.py) samples the shore over water and one platform over another in both themes. It also verifies JSON round trips and rejects altered settings.

## Add a useful part once

1. Run `python3 -B "$A/library.py" search cutout sailboat` or another subject. Reuse stable IDs across lessons. Start with the approved model or follow [source and rights checks](GUIDE.md) when missing.
2. Use the smallest independently meaningful grouping. Export a boat, cloud, tree cluster, musician or shopfront separately when it could move, change, disappear or serve another lesson. Keep held items attached where the pose requires it. Save source and a transparent asset where rights allow. Keep a scene recipe and a phone proof. Leave sky to the host. Water or jungle may remain a single removable group. Do not export every leaf.
3. For a new collection add a folder under `atelier/motion` with [parts.json](motion/cutouts/parts.json) as the template. Register a unique collection, rights, local builder, subjects, consumers, tags and anchors. Use lowercase IDs. Generate catalog.json with `inventory.records(folder)` in the packer. [inventory.py](inventory.py) checks every WebP, alpha margins, anchor, builder, size and local path. The library discovers these collections automatically. Never commit restricted source files. Register a reference and retrieval instructions if redistribution is unavailable.
4. Add a cold-start search in [routes.json](routes.json) and [test_routes.py](test_routes.py). Run `python3 -B "$A/library.py" index` and the relevant fit check. Compare both orientations, missing decor, fingers, feet, instrument edges, ground contact, live text and input clearance. Include file and decoded costs in handoff. Ask for visual confirmation before promoting any new direction.

## Rebuild artwork

Blender 4.3.2 uses the local Rumbo, postcard, plaza and wardrobe builders. Only the isolated review directory receives files. Omit the last name in both of the first two commands to rebuild everything. A single-part refresh assumes the rest of the collection is present.

```sh
A=tools/art-review/village-7/atelier
blender -b -t 4 --factory-startup --python-exit-code 1 -P "$A/cutouts.py" -- sail
python3 -B "$A/cutouts.py" pack sail
python3 -B "$A/check_cutouts.py"
python3 -B "$A/library.py" search cutout sailboat
python3 -B "$A/test_routes.py"
```

Source references remain in the Ruleta repository. These local studies do not grant new redistribution rights or change the live app.
