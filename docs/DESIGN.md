# Design

> Historical brief. Follow [current learner decisions](LEARNER.md) and [roadmap](ROADMAP.md) when guidance differs.

## Everyday controls

Reserve screen space for practice. Use a top-right magnifier, a plus for new cards and a book for reference. Give icon buttons French accessible names, visible focus and at least 44 × 44 px touch targets. Use a short label where an icon alone could be ambiguous. Show search fields on demand. Avoid a second shortcut for the same action on the same screen. Check 320 px with long labels.

Main navigation uses five Phosphor icons with French accessible names. Mark the current page with a yellow background and `aria-current`. Keep touch areas at least 48 px tall. In settings, use a switch for a single on/off choice, a native picker for one value and visible pressed states for multiple tenses. Check active states and keyboard focus in light and dark mode. Reference [mobile interaction guidance](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/src/ui-ux-pro-max/data/ux-guidelines.csv).

## Vibe
Travelling through Colombia: **coffee-region nature** (green hills, wax palms, coffee cherries) + **vibrant cultural
colours** (flag yellow/blue/red, Caribbean turquoise, fuchsia) + **Cali salsa** energy. Playful, chunky, bright. Never cringe.

## Tokens
| Token | Value | Use |
|---|---|---|
| `--y` | `#FFCD00` | flag yellow: main buttons, the "chiva" reel housing |
| `--b` | `#0A3A8C` | flag blue: header, secondary buttons, reel frames |
| `--r` | `#D7193A` | flag red: streak, "Raté", pretérito |
| `--t` | `#00A3A1` | Caribbean turquoise: "Bon mais à revoir", ir a + inf |
| `--m` | `#E6007E` | fuchsia: combo toasts |
| `--g` | `#1F8A5B` | coffee leaf green: correct answer, "Facile" |

Fonts: **Baloo 2** (titles, numbers, big buttons) + **Nunito** (text). Light by default, dark follows the phone.

## Sounds (WebAudio, no files)
clave = correct · two claves = ok · low conga = miss · cowbell + arpeggio = combo up · brass arpeggio + cowbell = round done.

## UX rules
- One thumb: main actions at the bottom half, 44px+ targets, grade buttons in a 2×2 grid.
- One decision per screen. Spin → answer → reveal → grade → next spin.
- The reveal always shows: the form, the rule, an example, and the full table (collapsed).
- The "chiva" (Colombian painted bus) inspired the striped reel housing.
