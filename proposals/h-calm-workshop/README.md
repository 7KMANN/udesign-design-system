# Calm Workshop (h-calm-workshop)

**Status: archived.** Kaleb chose A (D-69). This overlay was drawn on the v3.10.0 base and no longer renders as designed on v4.0.0; it stays as history.

Status: proposal for ECH-527, recommended. Not released; no product may adopt it (see `../README.md`).
Source: `docs/research/2026-12-ops-reskin/synthesis.md` section 4.

**Pitch:** one white work panel on warm stone, 4/6/8 corners, light lines, 36px controls on a mouse, and a density setting from compact rows to the press.

## Who it is for

The owners and staff who spend the day in operations tools: GlobalVision (leads, finance, SHOP OS), ECHELON, the Boutique organizer and the Pages admin on a desktop with a mouse, plus the same screens on a phone or tablet on the shop floor. It answers the owner's "too much": no box around every container, no hard corners, no mono figures, more air around 14px text, while keeping UDesign's warm stone, Geist and brass-only-for-commit.

## How to view it

Run the showcase and open `?proposal=h-calm-workshop` (or pick "Calm Workshop" in the Proposal control) with the operations profile. Pages that show it best: ops-queue (list and peek), ops-record, ops-table (use its density control), ops-floor.

## The look

- **Structure (A):** the canvas holds the sidebar, which has no edge and the canvas colour. One work panel, white in light and `#191714` in dark, sits 8px inside the window on top, right and bottom, with 8px corners and one light line around it. Below md the panel is full bleed.
- **Lines:** presentation's light divider (`#e4ded0` / `#474036`) at the panel edge, the list and peek seam, table rows and the toolbar. Inputs keep the stronger field border. Cards inside the panel lose their frame and become a well one fill step off the panel.
- **Shape:** radius 4 / 6 / 8 by role, the panel 8, pills stay pills.
- **Size:** controls 36 (default) and 32 (compact) on a mouse, 44 on touch. Rows by density: compact 36, default 44, comfortable 48, floor 56.
- **Type (Geist):** body 14/20, secondary 13/18, label 12/16, h3 15, h2 18, h1 22, display 24, all at 600 at most. Figures in Geist with tabular numerals; mono stays only for codes.
- **States:** hover is a quiet fill step, pressed one step deeper, selection a warm fill with the 2px brass bar where the component draws one.

## Spec

Every value is scoped to the operations profile. Presentation is untouched. `ud-*` names are the base palette.

### Colour and surfaces

| Token | Light today -> proposal | Dark today -> proposal |
|---|---|---|
| `--sidebar` | `#ffffff` -> `#f4f1ea` (the canvas) | `#13110f` -> `#11100e` (the canvas) |
| `--sidebar-border` | `#d6cdb9` -> transparent | `#524a3e` -> transparent |
| `--sidebar-accent` (current nav item) | `#efe9dd` -> `#ffffff` | `#25211c` (unchanged) |
| `--secondary` | `#efe9dd` -> `#f4f1ea` at root, `#efe9dd` in the panel | `#25211c` (unchanged) |
| `--muted-foreground` | `#706759` -> `#6a6153` | `#c4b9a8` (unchanged) |
| `--border-color` (dividers) | `#d6cdb9` -> `#e4ded0` | `#524a3e` -> `#474036` |
| `--border-strong` (fields) | unchanged | unchanged |
| `--interactive-hover` | `#e4ded0` -> `#efe9dd` on canvas and sidebar, `#f4f1ea` in the panel | `#322d26` -> `#211e1a`, `#1b1916` in the sidebar |
| `--interactive-pressed` | `#d6cdb9` -> `#e4ded0` | `#38322a` -> `#2b2722` |
| `--interactive-selected` | `#f3ead9` (unchanged) | `#382f25` (unchanged) |
| `--shell-panel` | transparent -> `var(--card)` `#ffffff` | transparent -> `#191714` |
| `--shadow-3` (overlays) | no ring -> adds a 1px ring `rgba(27,27,27,0.06)` | adds a 1px ring `rgba(244,241,234,0.08)` |
| New: `--sidebar-hover` | `#efe9dd` | `#1b1916` |
| New: `--shell-panel-hover` | `#f4f1ea` | `#211e1a` |
| New: `--shell-panel-secondary` | `#efe9dd` | `#25211c` |
| New: `--shell-panel-well` (a card in the panel) | `#f8f6f1` | `#141210` |

### Type, shape, space and size (both themes)

| Token | Today -> proposal |
|---|---|
| `--font-numeric` | JetBrains Mono -> Geist (`--font-body`), tabular numerals; `--font-data` stays mono for codes |
| `--text-display` / `--text-h1` / `--text-h2` / `--text-h3` / `--text-body` | 24 / 20 / 17 / 15 / 14 -> 24 / 22 / 18 / 15 / 14, fluid sizes pinned to them |
| `--text-sm`, `--text-sm-leading` | 14/20 -> 13/18 |
| `--text-xs`, `--text-xs-leading` | 12/16 (unchanged, the text floor) |
| `--radius-sm` / `--radius` / `--radius-lg` | 0 / 0 / 0 -> 4 / 6 / 8 |
| `--surface-padding` | 12 -> 16 |
| `--control-height` / `--control-height-compact` | 44 / 36 -> 36 / 32 on a fine pointer, 44 / 44 on touch |
| `--touch-target-min` | 44 -> 36 on a fine pointer, 44 on touch |
| `--sidebar-width` | 14rem -> 15rem (240) |
| `--sidebar-border-width` | 1px -> 0 |
| `--toolbar-height` | 44 (control height) -> 44 on a mouse, 52 on touch |
| `--toolbar-padding-x` | 16 (unchanged) |
| `--shell-inset` / `--shell-radius` | 0 / 0 -> 8 / 8 |
| `--row-height` | 44 -> 44 (default density) |
| `--cell-padding-x` / `--cell-padding-y` | 16 / 12 -> 16 / 8 (the row height sets the height) |
| `--control-padding-x` / `--control-padding-x-compact` | 16 / 12 -> 14 / 10 |
| `--nav-item-height` | 44 -> 32 on a mouse, 44 on touch |
| `--content-max` | none -> 64rem |
| `--peek-width` | 20rem -> `clamp(20rem, 30vw, 28rem)`: 24rem at 1280, 28rem from 1500 |

### Density (`data-density` on a region)

| Step | Mouse | Touch | Other changes |
|---|---|---|---|
| `compact` | rows 36, cell padding-y 4 | rows 44, padding-y 8 | inline padding stays 16 so columns keep the title's edge |
| default | rows 44 | rows 44 | |
| `comfortable` | rows 48 (ECHELON's row) | rows 48 | |
| `floor` | rows 56, controls 56 / 48, nav 48, toolbar 56 | rows 64, controls 56, toolbar 64 | text body 16, secondary 15/22, label 13/18, h3 17, h2 20, h1 24, display 28 |

### The task scenario folded in

Under operations, `--task-radius` reads `--radius` (6, the md step) and `--task-row-height` is 48, the comfortable step. The values do not change; they now come from the base scale, which is the first step of D-68.

## What it supersedes

As the synthesis records for the hybrid (section 3.5 plus the parts it takes from A, B and C), to be written as D-67, D-68 and D-69 if approved:

- **Supersede:** D-11 (needs Kaleb's own words), D-19 items 2 (0px radius) and 4 (mono figures), D-27 items 1 and 2 including "Rejected: 16px", D-28 (rows move to `--row-height`).
- **Amend:** D-20 (inset work panel, sidebar without an edge, panes no longer butting on the frame), D-33 and the wording of ban 20 (36 / 32 on a fine pointer everywhere, not only from md; touch keeps 44), D-41 / delta-25 (close-button room must be recomputed for 36px controls), D-22 (density becomes a per-view setting), D-65 departures 1, 5 and 11 (ECHELON's 6px radius and 48px rows become base steps).
- **Keep:** D-02, D-07/D-08, D-09 (brass only on commit and selection), D-21, D-23 (warm stone, no cool base), D-35/36/42, D-50, bans 7, 10, 12 and 24, motion tokens.

## Contrast

WCAG 2 relative luminance, computed by a script for every text and surface pair the overlay changes. Failures: 0.

### Text (need 4.5:1)

| Text | Light: lowest pair | Light: on panel / well / canvas | Dark: lowest pair | Dark: on panel / well / canvas |
|---|---|---|---|---|
| foreground | 12.84 on pressed `#e4ded0` | 17.22 / 15.95 / 15.27 | 11.62 on selected `#382f25` | 15.86 / 16.57 / 16.86 |
| muted-foreground | 4.54 on pressed (`#6a6153`) | 6.09 / 5.64 / 5.40 | 6.78 on selected | 9.24 / 9.66 / 9.83 |
| primary text | 5.21 on pressed | 6.99 / 6.48 / 6.20 | 7.89 on selected | 10.77 / 11.25 / 11.45 |
| warning text | 6.08 on pressed | 8.15 / 7.54 / 7.22 | 7.83 on selected | 10.68 / 11.16 / 11.35 |
| danger text | 6.22 on pressed | 8.34 / 7.72 / 7.39 | 6.60 on selected | 9.01 / 9.41 / 9.58 |
| success text | 5.40 on pressed | 7.25 / 6.71 / 6.42 | 7.46 on selected | 10.17 / 10.63 / 10.82 |

Light surfaces checked: canvas `#f4f1ea`, panel and card `#ffffff`, well `#f8f6f1`, hover `#f4f1ea` and `#efe9dd`, pressed `#e4ded0`, selected `#f3ead9`, secondary, muted, sunken and the current nav item. Dark: canvas `#11100e`, panel `#191714`, well `#141210`, popover and hover `#211e1a`, sidebar hover `#1b1916`, pressed `#2b2722`, selected `#382f25`, secondary `#25211c`, sunken, overlay.

### Focus ring (need 3:1 against what it sits on)

| Ring | Lowest | Highest |
|---|---|---|
| Light `#9e7545` | 3.08 on pressed `#e4ded0` | 4.13 on white |
| Dark `#dec5a6` | 7.89 on selected | 11.45 on the canvas |

### State ladders (need 1.03:1 between floor, hover and pressed)

| Scope | Floor -> hover | Hover -> pressed | Other |
|---|---|---|---|
| Light, in the panel | `#ffffff` -> `#f4f1ea` 1.128 | -> `#e4ded0` 1.189 | secondary `#efe9dd` vs hover 1.072, vs pressed 1.109; selected vs hover 1.059 |
| Light, card well in the panel | `#f8f6f1` -> `#f4f1ea` 1.044 | -> `#e4ded0` 1.189 | well vs panel 1.080 |
| Light, canvas and sidebar | `#f4f1ea` -> `#efe9dd` 1.072 | -> `#e4ded0` 1.109 | current nav white vs canvas 1.128, vs hover 1.209 |
| Dark, panel | `#191714` -> `#211e1a` 1.078 | -> `#2b2722` 1.119 | secondary vs hover 1.038, vs pressed 1.078 |
| Dark, well | `#141210` -> `#211e1a` 1.126 | 1.119 | well vs panel 1.045 |
| Dark, sidebar | `#11100e` -> `#1b1916` 1.084 | current `#25211c` 1.097, pressed 1.078 | |
| Panel vs canvas | light 1.128 | dark 1.063 | the 1px divider carries the edge: 1.34 light, 1.75 dark |

## Needs a component change

Things the overlay cannot reach with tokens, listed instead of patched with page selectors:

1. **Tabs.** `TabsList` is a stone pill and the active trigger a box with the brass selected border. The direction wants a quiet fill or the 2px bar. Tabs have no `data-slot` and no tab tokens; give them an underline variant or `--tab-*` roles.
2. **Secondary button hover.** Ghost and secondary share `--interactive-hover`, so in the light panel the secondary fill `#efe9dd` hovers lighter (`#f4f1ea`). It passes the ladder (1.072) but steps the wrong way. Button secondary should read its own `--secondary-hover` and `--secondary-pressed`.
3. **Badge type.** Badge sets its own line height and `font-semibold`, so `--text-xs-leading` and the 500 label weight do not reach it.
4. **AppShell edge and clip.** The work panel's outline and the corner clip are done in the overlay (see below). `--shell-inset` should switch them on inside the component.
5. **The ECHELON task tool** draws its frame and sidebar edge from `--border-color` (`task-tool.css` lines 41 and 62), so it keeps a boxed frame and a sidebar edge instead of the inset panel. It needs the shell hooks. Its check target `--task-hit` follows `--touch-target-min`, so it is 36 on a mouse under this proposal: confirm that is wanted.
6. **Showcase pages that read `--font-data` directly:** the dashboard metric figures (`showcase/src/index.css` line 834) stay mono. They should read `--font-numeric`.
7. **Queue rows (showcase page).** Rows are always two lines, so `--row-height` cannot make them 36; their radius and the 2px selection bar are fixed; the lockup row sits about 4px off the toolbar title's centre.
8. **Dialog and sheet close-button room (D-41, delta-25)** was computed for 44px controls and is not re-verified at 36.
9. **Pre-existing, not caused by this overlay:** the login card touches the right edge at 375 (same in the baseline); the dashboard search field's placeholder looks cool grey.

## Becomes a token at release

Rules in `tokens.css` that target `data-slot` attributes or `ud-*` helpers because no token exists yet. Each should become a token or a component default when the proposal is adopted.

| Rule (section) | What it does | Release form |
|---|---|---|
| Sidebar scope (3) | `[data-slot="app-shell-sidebar"]` re-points `--interactive-hover` to `--sidebar-hover` | `--sidebar-hover` read by nav items |
| Work panel scope (3) | toolbar and panes from md (the whole shell below md) re-point `--background`, `--secondary`, `--interactive-hover` to the panel's roles | AppShell sets the panel roles on its work area |
| Density blocks (4) | `[data-density]` sets rows, padding, controls and text | density tokens in the build, with a contract test |
| Type helpers (6) | `.ud-display`, `.ud-h1`, `.ud-h2`, `.ud-h3`, `.ud-body`, `.ud-label`, `.ud-data` get 600 weight, line heights and slight negative tracking | `--text-*-weight`, `--text-*-leading`, `--text-*-tracking` |
| Shell body size (7) | `[data-slot="app-shell"]` sets 14/20 so pages that set no size read the profile body | AppShell default |
| Work panel edge (7) | a light border on the toolbar and panes from md, panes `overflow: hidden` for the corners | `--shell-border-width`, applied by AppShell when `--shell-inset` is above 0. Scrolling and sticky headers were checked and still work |
| Card in the panel (7) | `[data-slot="app-shell-panes"] [data-slot="card"]` drops the frame and fills with `--shell-panel-well` | `--card-in-panel` and `--card-in-panel-border` |
| Task scenario (8) | `--task-radius` and `--task-row-height` read the base steps | removed with the scenario (D-68) |
| Select padding (9) | `[data-slot="native-select"] > select` drops its literal 8px block padding so values stop clipping at 32 and 36px | `--field-padding-y` read by NativeSelect |

## Honest critique

- **Works:** the owner's four complaints are gone in one pass. Corners are soft, the strong line around every box is gone, figures are Geist, and 16px padding with 36px controls gives 14px text room. The white panel on stone, the white current nav item and the brass bar on the selected row are the memorable part, and the light lines keep tables easy to scan.
- **Works:** density is a real setting. Compact, default and comfortable change only the rows and keep columns aligned with the page title; floor makes the press screen readable at arm's length, and touch never drops under 44.
- **Does not work yet:** tabs are the loudest thing left on the record page (a stone pill with a brass-framed tab), and the secondary button hovers lighter in the panel. Both need the component changes above.
- **Risk:** the separations are subtle. Panel against canvas is 1.13 in light and 1.06 in dark, and the card well against the panel is 1.08 and 1.05, so the 1px divider does the work. On a poor monitor or in sunlight the wells may vanish, which hurts no meaning but flattens the hierarchy. Check on the shop's own screens.
- **Does not reach everywhere:** 13px secondary text is right for meta but makes table cells and buttons 13px too, which some will find small; the ECHELON tool and the showcase dashboard keep their own boxes and mono figures until their CSS reads the new tokens.
