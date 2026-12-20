# Images (Phase 4: collectible tokens)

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
