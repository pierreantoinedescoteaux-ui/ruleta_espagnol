# Design

**Approved appearance, 2 January 2027.** [Village 7](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/tree/0051ccf13e2df36732e8cc99d30d056103d656f0/design-plan/) decides palette, icons, layout and placement for new screens. Where the visual details below differ, including the plum palette and the systematic 2×2 grading grid, they describe the current app. Product, accessibility, return and saved-data rules here stay binding. See the [audit](village-audit/REPORT.md) for conflicts and features without a new screen.

**Keep learning choices simple.** [Four learner intentions](LEARNING-DESIGN.md#what-the-learner-sees) guide the next action. Preserve a direct route to a specific exercise and the exact choice on return. Use the existing practice surface for the relevant explanation or contrast. The internal taxonomy does not need a matching set of menus.

**Product quality.** For each change ask whether a tired learner would understand the value and know what to do next without a developer explaining it. Prefer existing defaults, local controls and removal of obsolete steps. Require a reason for each new persistent choice. Review the full [necessity and integration checklist](INTEGRATION.md), including what to retire.

**Reuse first.** Before adding a destination, identify its existing home. Check shared components, art, status indicators, links and common rules. Design the return path and secondary consumers with the first screen. Use the [integration record](INTEGRATION.md).

**Current design gate.** Follow [visual acceptance](VISUAL-QA.md) for sketches, task comparisons, mobile captures and retesting. Aim for one clear next step and up to three common choices. Compare before adding another entry. Preserve the useful functionality behind a consistent customization path. Make first use interactive and skippable, offer replay and keep account setup understandable away from unrelated preferences.

Expose inexpensive, meaningful learning preferences in grouped settings with sensible defaults. Keep the main path usable in one tap. Share the policy across screens, validate imported values, and test defaults, overrides and reset. Keep internal scoring details out of the way.

> Historical brief. Follow [current learner decisions](LEARNER.md) and [roadmap](ROADMAP.md) when guidance differs.

## Showing detail when it helps

The [calendar](GOALS.md#daily-calendar--local-preview-1840) uses three levels of detail. Home offers one immediate next lesson, with time and urgency visible. Tapping the goal bar shows the named work for today. Pick a date only to compare the plan and actual practice. A deadline change happens in the plan editor and never requires moving individual lessons.

For other screens, try this as a design hypothesis. Show the next useful action and its scope. Offer one visible way to change the intention, then optional fine adjustments. For example, let someone resume colours directly, switch to recall or new words under **Changer**, and choose a custom mix only on request. Surface any active restriction near the start button and make it easy to clear. Keep search, correction and exit reachable at any experience level. Test both a quick start and a deliberate detour with a return to the same place.

## Everyday controls

**One decision, one control.** For a few ordered, reversible states, show the current state on one stable target. Advance one step per tap or keyboard activation. Make the next action clear, including how to clear the state. Use symbols plus accessible names and avoid time-sensitive gestures. Preserve focus, hit area and list position. Apply this pattern to [word estimates](ONE-CONTROL.md) and the existing inclusion/exclusion filters. Keep independent actions, destructive operations and incomparable alternatives explicit.

Reserve screen space for practice. Use a top-right magnifier, a plus for new cards and a book for reference. Give icon buttons French accessible names, visible focus and at least 44 × 44 px touch targets. Use a short label where an icon alone could be ambiguous. Show search fields on demand. Avoid a second shortcut for the same action on the same screen. Check 320 px with long labels.

In [1.60](JOURNEYS.md) the five Phosphor icons have matching short visible and accessible French names. Keep the help button separate. Mark the current page with a yellow background and `aria-current`. Keep touch areas at least 48 px tall. In settings, use a switch for a single on/off choice, a native picker for one value and visible pressed states for multiple tenses. Check active states and keyboard focus in light and dark mode. Reference [mobile interaction guidance](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/src/ui-ux-pro-max/data/ux-guidelines.csv).

## World and interface

[La chiva](TOUR.md) keeps adventure alongside the lesson. Reserve taps and sound for deliberate exploration outside a question. Share the same display across XP practice, use a compact view on small phones and let people hide it. Keep reward rules independent of artwork and the scheduler.

Use rounded miniatures, bold façades, Colombian landscapes and restrained motion. A city keeps its landmark across the map, unit header and home. A venue keeps its sign across the plaza, search, home and practice. See [the render guide](IMAGES.md). Keep the sky, water and flag recognizable. Remove blue framing from UI backgrounds, headers, tabs, controls, shadows and desktop gutters.

## Shared palette

Réglages → Application → Apparence follows the device by default. Explicit Clair or Sombre applies on this device only. It is independent of learning data, export and account sync. Inherit the root color scheme in every dialog and form. Use paired background and text tokens. Keep plum text on solid yellow actions in either mode. Check a live system switch with a draft still open using `python3 scripts/smoke.py --only appearance`.

Use the variables in `css/style.css`. Check light and dark modes, narrow screens and a wide browser. Preview a real exercise, its feedback and a dialog alongside the main pages.

| Token | Value | Use |
|---|---|---|
| `--bg`, `--card` | Cream and white, deep plum in dark mode | Page and raised surfaces |
| `--cream` | `#FFF8E9` | Paper and pale contrast |
| `--plum` | `#392039` | Outlines, text on light colors |
| `--sun` | `#FFCB42` | Primary actions, current tab |
| `--berry` | `#AE1646` or `#FF98AC` | High contrast emphasis |
| `--teal-ink` | `#00695C` or `#80EAD5` | Progress, links and success |

Use **Baloo 2** for titles and numbers and **Nunito** for body text. Keep readable labels above illustrations.

## Sounds (WebAudio, no files)
clave = correct · two claves = ok · low conga = miss · cowbell + arpeggio = combo up · brass arpeggio + cowbell = round done.

## UX rules
- One thumb: main actions at the bottom half, 44px+ targets, grade buttons in a 2×2 grid.
- One decision per screen. Spin → answer → reveal → grade → next spin.
- The reveal always shows: the form, the rule, an example, and the full table (collapsed).
- The "chiva" (Colombian painted bus) inspired the striped reel housing.
