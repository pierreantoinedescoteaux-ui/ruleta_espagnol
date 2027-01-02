# Source ledger · isolated study

## What worked

[KayKit Furniture Bits 1.0](https://github.com/KayKit-Game-Assets/KayKit-Furniture-Bits-1.0/tree/96d5930a8dbdb363409bbc2d3341718b00e17c9c) by Kay Lousberg ships over 50 models. This trial verified the [asset license](https://github.com/KayKit-Game-Assets/KayKit-Furniture-Bits-1.0/blob/96d5930a8dbdb363409bbc2d3341718b00e17c9c/addons/kaykit_furniture_bits/Assets/LICENSE.txt), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), and pinned five OBJ meshes, the PNG atlas and the license by SHA-256 in sourcekit.py. Only those five shapes were tested. No third-party download enters the original art pack, cast, map, cabinet or app. The separate [study board](library.webp) includes licensed renders.

[parts.py](parts.py) reads vertex positions, faces and UVs. It converts the vertical axis, preserves the atlas for the comparison and maps known UV cells to our materials for adaptations. It does not execute OBJ materials. The cell mapping and per-model adjustments are specific to this revision. Another kit needs a fresh check.

|Subject|Stock WebP bytes|Adapted bytes|What the phone proof showed|
|---|---:|---:|---|
|armchair_pillows|9,292|7,696 or 8,214|The chair reads in stock form. A palette change with an embroidered cushion works. Adjust the flower against the cushion surface.|
|lamp_table|5,846|7,350|The original shade dominates. A raised, narrower shade reveals the base. Circularize the shade before fitting circular trim.|
|cactus_small_A|9,152|7,610|Pot and stems already read. The gold edge and small blossom make it closer to the other objects.|
|table_small and chair_A|Combined study only|12,248|Reused two pieces for a place setting for two. A local bouquet and cloth carry the distinguishing detail.|
|Local flower and rosette|Original construction|6,426 and 13,584|Reuse a physical detail across plant, upholstery, table and optional collectible. No rank or status baked into the art.|
|Local pickup and consultation|Local construction|11,460 and 9,922|Use the rounded bag, tubular handle and existing studio surfaces. Pharmacy uses a bag, capped bottle and blister strip. Doctor uses a leather case and stethoscope.|
|Restaurant terrace|Rumbo house|18,118|Open the street frontage, keep the tiled roof, outdoor seating, a planted pot and lunch. This venue study replaces no existing file.|

All thirteen are isolated 320 px experiments. The first three stock comparisons use the same geometry and atlas with the Village camera and light, without source normals or vendor-specific shaders. A palette-only replacement worked for the main chair surfaces. The lamp needed shape editing. The plain room assets alone do not capture local architecture, relationships or all of a lesson's intent.

## Shortlist for a missing part

|Subject|First place to look|Evidence and limit|
|---|---|---|
|Buildings|[Local Kenney kit](../../../../scripts/kit/README.md) and Rumbo houses|Four CC0 buildings already in the repo with paint mapping. Reuse the detailed postcard builders first for close streets.|
|Kitchen, cafés, shops|[KayKit Restaurant Bits](https://kaylousberg.itch.io/restaurant-bits)|Creator lists 140+ models and a gradient atlas under CC0. Verify exact files and UV regions before reuse.|
|Groceries|[Kenney Food Kit](https://kenney-assets.itch.io/food-kit), [Quaternius Ultimate Food](https://quaternius.com/packs/ultimatefood.html)|Over 200 and over 100 models respectively on their pages. Both list CC0 for these packs. Kenney direct page returned HTTP 403 in Cloud. Neither imported.|
|Train or platform|[Quaternius Modular Train](https://quaternius.com/packs/modulartrain.html)|15 models listed under CC0. Test one cab before adopting the set. A bus is a style reference only.|
|Sailing|[Original Cartagena sailboat](../../../../scripts/render-postcards.py), then [Kenney Watercraft](https://kenney-assets.itch.io/watercraft-kit)|Original boat reused in the new panorama. Kenney lists 40+ CC0 models. No second import needed for this boat.|
|Doctor or pharmacy|[Medical discovery](https://poly.pizza/search/medical), [stethoscope lead](https://poly.pizza/m/a1ukOFrR9nJ)|No approved model here. Check per-model terms. A health pickup would misrepresent a consultation. Try the local tube helper, furniture and market counter before adding an attribution obligation.|

The [bottle](https://poly.pizza/m/1rtnvryfQZl) and [stethoscope](https://poly.pizza/m/a1ukOFrR9nJ) by Poly by Google both list Creative Commons Attribution. They are leads only. For these simple forms the local tube and rounded box helpers worked with no additional source files or attribution dependencies. The two clinic proofs are new proposals. A model of a clinic or pharmacy interior is still open.

Only the first section describes new hands-on imports. Do not assume a creator's full collection has one license. [Quaternius explains different pack terms](https://quaternius.com/faq). Record rejected matches as well as new sources. A useful result is a specific shape available for a known brief, with predictable rights, cleanup and output.

## Architecture and movement gaps

Use this search sequence for both geometry and choreography. Check the existing object or motion, then the original builder, then creator libraries. Compare at least two plausible sources for a real gap. Record the exact file, usage and redistribution terms, skeleton or units, adaptation effort, mobile proof and decision. Check downloadable source rights separately from rendered output rights. A source listing alone is insufficient to import anything. If no compatible option survives, reuse local parts and add only the missing geometry or motion. Save the new route and a failure example.

|Need|Candidates checked|Decision here|
|---|---|---|
|Unfamiliar facade|[Kenney Modular Buildings](https://kenney-assets.itch.io/modular-buildings) and [Building Kit](https://kenney-assets.itch.io/building-kit) list CC0. Compare with the repository’s [existing kit](../../../../scripts/kit/README.md).|Use the existing Rumbo house for the terrace. For a missing structure, test one bay against local roof, trim, scale and daylight before importing the rest. Neither new kit was downloaded.|
|Salsa or body movement|[CMU subject 60](https://mocap.cs.cmu.edu/search.php?subjectnumber=60) lists a salsa trial. [Quaternius Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html) lists CC0 humanoid clips.|CMU redistribution terms were not verified. Neither source provides a verified match to these specific procedural figures, contacts and instruments. A humanoid clip would require a skeleton and retargeting. The sample reuses local poses, head, wardrobe and instrument builders with new procedural movement. No external capture or rig imported. Reconsider retargeting if many distinct performances justify it.|
|Clock and sound|[Existing app player](../../../../js/audio.js) and [CC0 recording ledger](../../../../docs/SOUND.md)|Choose the classic player or the original [salsa cue and CC0 bank](SOUND-STUDY.md) for review. The movie uses the latter with peak adjustment. App audio is unchanged.|

## Economics

The 500-request test repeats thirteen jobs and proves reuse mechanics. It does not simulate 500 distinct concepts. One warm pass here took 0.69 s and invoked no Blender renders. A damaged cache caused one 4.58 s recovery. Twelve jobs rendered in a 21.56 s batch on this shared CPU, with the terrace already cached. Timings fluctuate with contention. No dollar, labor or token savings are inferred. During a real course expansion record proposal count, share already covered, unique additions, search and repair minutes, failed visual checks, re-renders and delivered bytes. Judge buying or importing a kit by the recurring work avoided after cleanup and licensing.

## New listening and instrument studies

See [the musical references and permissions](SOUND-STUDY.md) and [Orquesta](SPRINT-AUDIO.md). The 16-beat music clips are compact estimates from an original Sound performance. The source WAV, inference model and long exports stay outside Git. The new keyboard, trumpet and rhythm trio are procedural Blender geometry using the local cast and wardrobe. No third-party character data or scene geometry was imported.
