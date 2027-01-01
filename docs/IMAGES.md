# Reusable 3D art

## City routes · 1.96.2 candidate

The geographic overview stays unchanged. The [route studio](../scripts/render-trails.py) shares Rumbo’s materials, palms, buildings and modelling tools. It exports six 560 × 1120 WebPs (483,650 bytes total). The camera and repeated geometry join the upper and lower edges. Keep the middle open for stops and turn down contrast behind them in both themes. The paths remain live HTML and SVG. Scenery carries no targets or progress.

Run `blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/render-trails.py -- cartagena` from the root. Repeat with medellin, salento, cali, bogota and leticia. After the final export run `python3 scripts/offline_integrity.py`. Check a full repeat, a short filter and the extra verbs with the map open offline.

## La chiva · 1.75.0

[Original 3D artwork](../assets/tour) for the [bus trip](TOUR.md). [The Blender script](../scripts/render-chiva.py) reuses the village studio from render-rumbo.py. Run `blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/render-chiva.py -- mango` from the repository root. Replace mango with laguna or pitaya for a different paint, or drum, flowers, coffee, maracas, guitar or macaw for the roof pieces. The nine transparent WebP renders total 169,010 bytes. The existing city miniatures and landscape images provide the rest of the scene.

## Mon voyage · 1.63.0

[Salento](../assets/salento.webp), [Medellín](../assets/medellin.webp), [Cartagena](../assets/cartagena.webp) and [Noche de las Velitas](../assets/velitas.webp) are original Blender 4.3.2 scenes from [render-postcards.py](../scripts/render-postcards.py). They share the original village geometry and lighting tools, with a custom jeep, coffee hills, athletics track, runner, seaside, lanterns and candles. The four new 1100 × 640 WebPs total 749,656 bytes. They work offline without a 3D runtime. The yellow butterflies and fireflies use CSS. The five route icons reuse the existing city models.

Rebuild one image with `blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/render-postcards.py -- salento`. Substitute `medellin`, `cartagena` or `velitas`. Append `preview` for a smaller test in the temporary directory. Follow [the art and coordinate checks](VOYAGE.md#how-to-change-it) after changing a model.

## Rumbo · 1.60.0

[The new home village](../assets/rumbo.webp) uses original procedural geometry, materials and lighting. A chiva, bridge and cable cars connect the hillside houses. Rebuild with Blender 4.3 from the project root using `blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/render-rumbo.py`. Append `-- preview` for the trial image. The shipped 1100 × 640 WebP is 179,202 bytes and cached offline. Only the static render is needed for the home screen. The previous animated scene is available for rewards. [See both home screens](JOURNEYS.md).

## Au marché · 1.48.0 trial

[Market seller](../assets/topics/market.webp) is an original Blender model rendered with the shared studio by [topic-market.py](../scripts/topic-market.py). Rebuild from the project root with `blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/topic-market.py`. The 15,040-byte WebP doubles as the optional reward after five correct answers. The browser check `batch_orders` includes reduced motion. Use an existing image for plain categories. Separate buildings remain a future choice.

## Relieve · 1.12

The map uses a transparent relief with separate clickable illustrations. Geographic pins keep the Natural Earth coordinates. Bigger buttons sit in open space around the pins. The terrain, trees, streams and city buildings are stylized. The scenery is illustrative and unsuitable for navigation.

The map and practice screens use WebP renders of Blender models. The plaza still uses live Three.js. Static exports keep the additional views available offline and avoid competing for WebGL resources. All runtime images are committed. Blender is optional for development.

| Destination | Reusable visual cue |
|---|---|
| Cartagena | Torre del Reloj and palm trees |
| Medellín | Metrocable above a hillside neighborhood |
| Salento | Wax palms and a colorful coffee house |
| Cali | Congas and musical notes |
| Bogotá | Monserrate above the city |
| Leticia | Riverfront shelter, palms and canoe |
| Café, Gym, Salsa, Transports | Cup and awning, dumbbell, music club, yellow bus |

### Regenerate

Use Blender 4.3 with Cycles on CPU, from the project root. The first command exports all landmarks and venues. The second shows how to rebuild just one venue. Each venue produces both a tile and a portrait practice scene. Keep the model and its color choices in one builder. The GLB parts are in [scripts/kit](../scripts/kit/README.md).

```sh
blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/render-cities.py
blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/render-cities.py -- gym
blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/render-terrain.py
```

- Reuse `block(style, x, y, width, color)` for Kenney buildings A–D. The recipe also provides palms, pitched roofs, doors and flower beds. For a new venue, match the builder name to the catalog slug, register it with the exporter and specify its neighbors and camera in `street`. Update `css/contexts.css` for the scene and `sw.js` for both files. Check labels and the crop behind a practice card.
- A city uses its own slug in `js/map.js`. Put its render under `assets/cities/`. Keep the true pin separate from the illustration center. Update the course, progress limits, cache manifest and tests together when changing the number of cities.
- The terrain source is the simplified public-domain [Natural Earth outline](../assets/colombia.svg). The Blender script smooths the coastline and compensates for camera inclination. A different country needs a new projection and art layout.
- Use `python3 scripts/render-plaza.py` for the interactive plaza fallback only. Run `python3 scripts/checkpoint.py --mobile` after asset changes.

## Historical ideas

### Collectible tokens

Not used yet. When generating, save files here and wire them in Phase 4.

- Location: `assets/tokens/<slug>.webp` (512×512, transparent background, < 80 KB each).
- Add each file to `FILES` in `sw.js`.

## Prompt pack (one style for all)
> Flat vector sticker of a {ANIMAL}, Colombian folk-art style inspired by painted "chiva" buses and
> Wayuu mochila patterns, bold rounded shapes, thick dark-navy outline (#1B1B2F), limited palette:
> yellow #FFCD00, blue #0A3A8C, red #D7193A, turquoise #00A3A1, fuchsia #E6007E, leaf green #1F8A5B.
> Cheerful, slightly chubby, facing 3/4 left, centred, transparent background, no text, no shadow.

Tokens (slug: animal):
`condor`: Andean condor · `colibri`: hummingbird · `tucan`: toucan · `rana`: golden poison frog ·
`oso`: spectacled bear · `delfin`: pink river dolphin · `jaguar`: jaguar · `guacamaya`: scarlet macaw ·
`tortuga`: sea turtle · `perezoso`: sloth · `capibara`: capybara · `ballena`: humpback whale
Generated Cocora Valley landscape with a painted chiva, exported as assets/cocora.webp for home and practice. Keep text and controls separate.
Generated stop1–4 WebP scenes in route order for Salento, Cali, Medellín and Cartagena. CSS selects the art via data-stop. Cache each file offline.

## Ritmo 1.13

The running shoe, heart and coffee cup are separate transparent 320 px objects. They use the same light, camera, palette and rendering helpers as the city kit. Regenerate with `blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/topics.py`. Append `-- run` for one object. The three WebPs total about 30 KB. Reuse existing forms where appropriate. Each distinct silhouette still needs art direction, a small-size check and an accessible text label.

The Gym and Sprint performances use the original plaza rig. Use the [topic workflow](TOPIC-WORKFLOW.md) and scripts/render-reward.py to preview lift, pair or band outside the checkout. These are offline sprite sheets. They require no extra live WebGL scene. Verify the lifting pose, solo, duet, turn, hold, reduced motion and service worker manifest.

## Mosaico topic miniatures

The 23 new transparent 320 px WebPs are original Blender renders using the shared studio from `scripts/topics.py`. They add 238,460 bytes. Together with three earlier objects and four venue renders they cover the entire 30-tile shelf. Rebuild a set from the repository root with Blender 4.3.

```sh
blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/topic-language.py
blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/topic-people.py
blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/topic-world.py
```

Check the silhouette at 56 px on plum and cream. Inspect margins inside the level ring. Add the model slug to `js/topic-art.js` and its file to `sw.js`. Keep each render independent of lighting or motion in the live plaza.
