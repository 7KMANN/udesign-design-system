# C. Workshop

**Status: archived.** Kaleb chose A (D-69). This overlay was drawn on the v3.10.0 base and no longer renders as designed on v4.0.0; it stays as history.

**Pitch:** the shop's own tool: a square stone-and-white frame on light seams, small corners only on
what you touch, Montserrat page titles and comfortable 48px rows.

ECH-527, operations profile reskin. Direction C of
[`docs/research/2026-12-ops-reskin/synthesis.md`](../../docs/research/2026-12-ops-reskin/synthesis.md),
sections 3.1 (column C) and 3.4. An overlay loaded after `dist/tokens.css`; it changes the
`operations` profile only. Not released: no product may adopt it.

## Who it is for

The owners and the shop team working in GlobalVision, ECHELON, Boutique's organizer side and the
Shop Floor screen all day. It keeps what already works in ECHELON and Shop Floor (fill instead of
boxes, words-first status, a list beside its detail, big honest targets) and turns it into the whole
profile, so those two tools stop being islands. It suits people who want the tool to feel like
UDesign rather than like Linear: warm, roomy and confident, with the frame still square.

## What it changes, in one look

- **Lines:** the strong `#d6cdb9` line on every container becomes presentation's light seam
  `#e4ded0` (dark `#474036`). Table body rows draw a lighter divider still (`#ebe6dc`, dark
  `#332e28`), a colour rather than opacity on text.
- **Corners by role:** checkbox 2, controls, rows and nav 4, cards, menus and dialogs 6. Panes and
  the frame stay square and still butt (`--shell-inset` and `--shell-radius` stay 0).
- **Surfaces:** stone canvas `#f4f1ea`, white sidebar, white toolbar and white cards; dark canvas
  `#11100e`, sidebar `#13110f`, cards `#191714`. Hover `#efe9dd` / pressed `#e4ded0` (dark
  `#25211c` / `#322d26`); selected is the accent wash plus the 2px bar.
- **Type:** page titles in Montserrat (display 28/800, h1 22/650, h2 18/650); everything else
  Geist (body 14/20, section and card titles 15/600, secondary 13/18, label 12/16 at 500). Figures
  in Geist tabular; mono only for codes.
- **Size:** comfortable by default. Rows 48 (compact 40 as an opt-in, floor 56), controls 40 on a
  mouse (36 compact, 44 on touch), a 56px toolbar, a 240px sidebar with 40px nav items, 16px
  padding, content in a centred column.
- **One lifted element:** the open detail panel casts a soft shadow to its left. Every other surface
  is flat.
- **Brass** stays on selection, focus and the one commit button.

## Spec: today to proposal

Values are the `operations` blocks of `dist/tokens.css` (today) and `tokens.css` here (proposal).
"Same" means the overlay restates today's value.

### Colour

| Token | Light today | Light proposal | Dark today | Dark proposal |
|---|---|---|---|---|
| `--background` | #f4f1ea | same | #11100e | same |
| `--card`, `--popover` | #ffffff | same | #191714 | same |
| `--sidebar` | #ffffff | same | #13110f | same |
| `--border-color`, `--border` | #d6cdb9 | **#e4ded0** | #524a3e | **#474036** |
| `--sidebar-border` | #d6cdb9 | **#e4ded0** | #524a3e | **#474036** |
| `--row-divider` (new) | none | **#ebe6dc** | none | **#332e28** |
| `--input` | #d6cdb9 | same | #786c5a | same |
| `--border-strong` | #8a8172 | same | #786c5a | same |
| `--muted-foreground` | #706759 | **#685f52** | #c4b9a8 | same |
| `--interactive-hover` | #e4ded0 | **#efe9dd** | #322d26 | **#25211c** |
| `--interactive-pressed` | #d6cdb9 | **#e4ded0** | #38322a | **#322d26** |
| `--interactive-selected` | #f3ead9 | same | #382f25 | same |
| `--interactive-selected-border`, `--interactive-focus` | #9e7545 | same | #dec5a6 | same |
| `--secondary` | #efe9dd | **#ebe5d8** | #25211c | **#2b2722** |
| `--muted`, `--accent` | #efe9dd | same | #25211c | same |
| `--sidebar-accent` (current nav item) | #efe9dd | **#e9e3d6** | #25211c | **#2b2722** |
| `--shadow-1`, `--shadow-2` | none | same | none | same |
| `--shadow-lift` (new, the detail panel only) | none | **-12px 0 28px -18px rgba(27,27,27,.28)** | none | **-12px 0 28px -16px rgba(0,0,0,.7)** |

Why the four colour changes the direction did not name:
- `--secondary`: the ladder test needs hover to differ from the secondary fill, and the direction's
  hover is today's secondary. The new secondary sits between hover and pressed, so a secondary button
  lightens a step on hover and darkens on press, and stays visible on both the canvas and white.
- `--sidebar-accent`: the current nav item was the hover colour. It gets its own neutral step,
  never the accent (navigation is chrome).
- `--muted-foreground` (light): today's #706759 falls to 4.15:1 on the new pressed fill, 4.43:1 on
  the new secondary and 4.35:1 on the current nav item. One step darker holds 4.5:1 on all of them.
- `--row-divider`: the direction's "rows at 60%" as a colour of its own.

### Type

| Token or helper | Today | Proposal |
|---|---|---|
| `--font-title` (new) | none | Montserrat, read by `ud-display`, `ud-h1`, `ud-h2` |
| `--font-display` | Geist | same (card, dialog and sheet titles stay Geist) |
| `--font-numeric` | JetBrains Mono | **Geist** (`var(--font-body)`) |
| `--font-numeric-variant` | tabular-nums | same |
| `--font-data` | JetBrains Mono | same, codes only |
| `--fw-strong` (new) | none | 650 |
| `--text-display` / `ud-display` | 24px, Geist 700 | **28px, Montserrat 800**, line 1.2 |
| `--text-display-fluid` | 24px | **clamp(22px, 1rem + 1.6vw, 28px)**: 22 on a phone |
| `--text-h1` / `ud-h1` | 20px, Geist 700 | **22/28, Montserrat 650** |
| `--text-h2` / `ud-h2` | 17px, Geist 600 | **18/24, Montserrat 650** |
| `--text-h3` / `ud-h3` | 15px, Geist 600 | 15/22, Geist 600 |
| `--text-body` | 14px | same, plus `--text-body-leading` 20px (new) |
| `--text-sm`, `--text-sm-leading` | 14/20 | **13/18** (secondary text) |
| `--text-xs`, `--text-xs-leading` | 12/16 | same (the 12px floor) |
| `ud-label` | 12px Geist 500, line 1.25 | 12/16 Geist 500 |
| `ud-data` | 13px mono, line 1.4 | 13/18 mono |

### Shape and size

| Token | Today | Proposal |
|---|---|---|
| `--radius-sm` / `--radius` / `--radius-lg` | 0 / 0 / 0 | **2 / 4 / 6** |
| `--surface-padding` | 12px | **16px** |
| `--sidebar-width` | 14rem (224) | **15rem (240)** |
| `--sidebar-border-width` | 1px | same |
| `--toolbar-height` | 44px | **56px** |
| `--toolbar-padding-x` | 1rem | same |
| `--shell-inset`, `--shell-radius`, `--shell-panel` | 0, 0, transparent | same: square frame, butting panes |
| `--row-height` | 44px | **48px**; compact 40 (44 on touch), floor 56 |
| `--head-height` (new) | none (headers took the row height) | **40px**; compact 36, floor 48, touch 44 |
| `--cell-padding-x` | 1rem | same |
| `--cell-padding-y` | 12px | **8px** (the row height sets the row) |
| `--control-height` | 44px | **40px** on a mouse from md; 44 on touch and phones; floor 56 |
| `--control-height-compact` | 36px | same; floor 48 |
| `--touch-target-min` | 44px | **40px** on a mouse from md; 44 on touch and phones; floor 48, and 56 on touch |
| `--control-padding-x`, `-compact`, `--field-padding-x` | 1rem, 0.75rem, 0.75rem | same |
| `--nav-item-height` | 44px | **40px**; 44 on touch and phones; floor 48 / 56 |
| `--content-max` | none | **66rem** (see below) |
| `--peek-width` | 20rem | **21rem** |
| `--border-width`, `--focus-ring-width`, `--focus-ring-offset` | 1px, 2px, 2px | same |

Density: no attribute means comfortable (48). `data-density="comfortable"` is the same 48,
`"compact"` is 40 on a mouse and 44 on touch, `"floor"` is 56 rows with 56px controls, 48px nav,
16px body and 14px secondary text, and on touch 56px targets.

Two deliberate departures from the direction's numbers:
- `--content-max` is 66rem, not 64rem. At 64rem a 1280px laptop with the detail panel closed showed
  the list with an 8px gutter on each side, so the toolbar title and the list were 8px apart and the
  row fills stopped just short of the pane edges. At 66rem that width shows the list full width, and
  the centred column starts reading as intended from about 1366px.
- `--peek-width` is 21rem, inside the direction's 20-22rem. At 22rem the first row title truncated
  beside the open panel at 1280px.

The task tool (ECHELON) folds in: under `operations`, `--task-radius` follows `--radius` (6 to 4)
and `--task-row-height` follows `--row-height` (48).

## What it supersedes or amends

From the synthesis, sections 3.4 and 3.5:

- **Supersedes:** D-11 (density as a conviction; needs Kaleb's own words), D-19 items 2 (0px
  corners) and 4 (mono figures), D-27 items 1-2 including "Rejected: 16px", D-28 (rows move from
  padding to `--row-height`).
- **Amends:** D-19 and D-27 type (operations display becomes Montserrat 28; 28 is 2.0x the 14px
  body, which breaks the 1.8x contract test), D-23 and **bans 4 and 21** (one shadow element per
  screen: the open detail panel takes `--shadow-lift`, a left-cast form of presentation's
  `--shadow-2`; ordinary cards stay flat), D-33 (40 is the mouse default, 36 compact, 44 on touch),
  D-46 (operations display gets a fluid step, 28 to 22), D-65 departures 1, 5 and 11 move into the
  base (corners on touchables, Geist tabular counts, comfortable 48 rows).
- **Keeps:** D-19's butting panes and square frame (D-20), D-09 (brass hairlines rejected: the accent
  stays off chrome), D-02 (it bans mono, uppercase and cold greys, not Montserrat, but this narrows
  the profile fork D-02 relies on), D-07/D-08, D-21, D-35/36/42, D-50, bans 12 and 24, Δ-22/Δ-23.

## Contrast

WCAG relative luminance, computed by a node script for every pair this overlay changes, in both
themes. No failures. Tone badges, entity and metric pairs are untouched by the overlay.

**Body text, 4.5:1**

| Pair | Light | Dark |
|---|---|---|
| `--foreground` on `--background` | 15.27 | 16.86 |
| `--foreground` on `--card` | 17.22 | 15.86 |
| `--foreground` on `--sidebar` | 17.22 | 16.70 |
| `--foreground` on `--interactive-hover` | 14.25 | 14.18 |
| `--foreground` on `--interactive-pressed` | 12.84 | 12.10 |
| `--foreground` on `--interactive-selected` | 14.42 | 11.62 |
| `--foreground` on `--secondary` | 13.72 | 13.15 |
| `--foreground` on `--muted` | 14.25 | 14.18 |
| `--foreground` on `--sidebar-accent` | 13.47 | 13.15 |

**Muted text, 4.5:1**

| Pair | Light | Dark |
|---|---|---|
| `--muted-foreground` on `--background` | 5.56 | 9.83 |
| `--muted-foreground` on `--card` | 6.27 | 9.24 |
| `--muted-foreground` on `--sidebar` | 6.27 | 9.73 |
| `--muted-foreground` on `--interactive-hover` | 5.19 | 8.27 |
| `--muted-foreground` on `--interactive-pressed` | 4.68 | 7.05 |
| `--muted-foreground` on `--interactive-selected` | 5.25 | 6.78 |
| `--muted-foreground` on `--secondary` | 5.00 | 7.66 |
| `--muted-foreground` on `--muted` | 5.19 | 8.27 |
| `--muted-foreground` on `--sidebar-accent` | 4.91 | 7.66 |

**Accent, warning and danger text, 4.5:1**

| Pair | Light | Dark |
|---|---|---|
| `--primary-foreground` on `--primary` | 7.05 | 10.37 |
| `--primary-text` on `--background` | 6.20 | 11.45 |
| `--primary-text` on `--card` | 6.99 | 10.77 |
| `--primary-text` on `--interactive-hover` | 5.78 | 9.63 |
| `--primary-text` on `--interactive-selected` | 5.86 | 7.89 |
| `--tone-warning-foreground` on `--background` | 7.22 | 11.35 |
| `--tone-warning-foreground` on `--interactive-hover` | 6.74 | 9.55 |
| `--tone-warning-foreground` on `--interactive-selected` | 6.82 | 7.83 |
| `--tone-warning-foreground` on `--card` | 8.15 | 10.68 |
| `--tone-danger-foreground` on `--background` | 7.39 | 9.58 |
| `--tone-danger-foreground` on `--card` | 8.34 | 9.01 |
| `--tone-danger-foreground` on `--interactive-hover` | 6.90 | 8.05 |

**Focus ring and selection bar, 3:1**

| Pair | Light | Dark |
|---|---|---|
| `--interactive-focus` on `--background` | 3.66 | 11.45 |
| `--interactive-focus` on `--card` | 4.13 | 10.77 |
| `--interactive-focus` on `--sidebar` | 4.13 | 11.34 |
| `--interactive-focus` on `--interactive-hover` | 3.42 | 9.63 |
| `--interactive-focus` on `--interactive-selected` | 3.46 | 7.89 |
| `--interactive-focus` on `--secondary` | 3.29 | 8.93 |
| `--interactive-selected-border` on `--interactive-selected` | 3.46 | 7.89 |
| `--interactive-selected-border` on `--background` | 3.66 | 11.45 |

**Hover and pressed ladder, 1.03:1** (`tests/contrast.test.mjs` pairs plus the nav and selection steps)

| Pair | Light | Dark |
|---|---|---|
| `--interactive-hover` on `--background` | 1.07 | 1.19 |
| `--interactive-hover` on `--card` | 1.21 | 1.12 |
| `--interactive-hover` on `--sidebar` | 1.21 | 1.18 |
| `--interactive-hover` on `--secondary` | 1.04 | 1.08 |
| `--interactive-pressed` on `--secondary` | 1.07 | 1.09 |
| `--interactive-pressed` on `--interactive-hover` | 1.11 | 1.17 |
| `--sidebar-accent` on `--sidebar` | 1.28 | 1.27 |
| `--sidebar-accent` on `--interactive-hover` | 1.06 | 1.08 |
| `--sidebar-accent` on `--interactive-pressed` | 1.05 | 1.09 |
| `--interactive-selected` on `--background` | 1.06 | 1.45 |
| `--interactive-selected` on `--card` | 1.19 | 1.36 |

Selected never relies on its fill alone: the 2px bar (3.46:1 and up) carries it.

**Lines** (no floor; reported so the change is visible)

| Pair | Light | Dark |
|---|---|---|
| `--border` on `--background` (today 1.40 / 2.10) | 1.19 | 1.86 |
| `--border` on `--card` (today 1.58 / 1.98) | 1.34 | 1.75 |
| `--row-divider` on `--card` | 1.24 | 1.33 |
| `--row-divider` on `--background` | 1.10 | 1.41 |
| `--input` on `--card` (unchanged) | 1.58 | 3.48 |
| `--input` on `--background` (unchanged) | 1.40 | 3.70 |

Touch (ban 20), measured with Playwright on a 1024px touch screen and a 375px phone: no control or
row under 44px on the job queue, the record, the table or the floor screen; the floor screen's nav,
"Report a problem" and "Step done" measure 56px on touch and 48/56 on a mouse. Nothing on the floor
screen is under 15px. Motion tokens are untouched; there are no gradients and no blur. The overlay
leaves `presentation` unchanged: a dump of computed styles and positions for every element on the
system page in `presentation` is identical with and without it.

## Needs a component change

No token reaches these; the proposal does without them in the showcase.

1. **Row titles at 15/22.** A queue row is a `Pressable` whose title inherits the shell size, so it
   is 14/20 here. A list row component, or a `--text-row-title` hook, would give the 15/22 the
   direction names.
2. **Rows with 4px corners and lighter dividers in lists.** `Pressable` has no radius and the
   queue's rows draw `--border` from showcase glue, so the queue keeps the seam colour (`#e4ded0`)
   for its row lines. Only table body rows take `--row-divider`. ECHELON's partial dividers that
   start after the tick column and hide on hover need the same list row component.
3. **Checkbox and outline button borders.** `Checkbox`'s box and `Button variant="outline"` draw
   `--border`. With the light seam the unchecked box falls from 1.58:1 to 1.34:1 on white. Both were
   already under 3:1; this proposal makes it worse. They should read `--input`.
4. **ChoiceGroup at rest.** It draws `--border-strong` (#8a8172) on every choice, which in the table
   toolbar reads as the heavy boxes this proposal removes elsewhere. It should rest on `--input` and
   take `--border-strong` on hover.
5. **Menus at 6px.** `SelectContent` reads `--radius` (4) and `TabsTrigger` and `SelectItem` read
   `--radius-sm` (2). Menus should read `--radius-lg`.
6. **24px between groups.** No token sets the gap between groups; the pages use `gap-4` (16). A
   `--group-gap` (24) read by page sections and the sidebar's nav groups.
7. **Secondary text and interface text share `--text-sm`.** At 13px it also shrinks nav items,
   input text and compact buttons. A separate `--text-secondary` hook would keep those at 14.
8. **Montserrat 650 and the font files.** The showcase loads static weights, so 650 renders as 700
   (Montserrat and Geist alike). Self-host both as variable fonts, subset, with `wght 400 900`.
9. **Showcase, not registry:** the dashboard's metric values read `--font-data` in
   `showcase/src/index.css` (`.metric-card > strong`), so they stay mono; they should read
   `--font-numeric`. The task tool's scope switch (32px) and its 10.4px counts are its own CSS and
   were under the floor before this overlay.

## Becomes a token at release

Each rule here targets a `data-slot` or a `ud-*` helper inside the operations selectors because no
token reaches it today.

| Rule in `tokens.css` | Becomes |
|---|---|
| `[data-slot="app-shell"]` sets `font-size: var(--text-body)` and its leading | AppShell reads `--text-body` and `--text-body-leading`. Today it inherits the page's size, so the queue and record ran at 16px. |
| `[data-slot="table"]` sets the body size | Table text reads `--text-body`, not `--text-sm`. |
| `[data-slot="table-head"]` sets `height: var(--head-height)` | `--head-height`, read by `TableHead`. |
| `[data-slot="table-body"] [data-slot="table-row"]`, `[data-slot="table-cell"]` set `border-color: var(--row-divider)` | `--row-divider`, read by `TableRow` and `TableCell`. |
| `[data-slot="app-shell-pane"] + [data-slot="app-shell-pane"]` takes `position: relative` and `box-shadow: var(--shadow-lift)` from md | A detail pane slot (`AppShellPane variant="peek"` or `data-slot="app-shell-peek"`) reading `--shadow-peek`. The sibling selector assumes the second pane is the detail panel. |
| `.ud-display`, `.ud-h1`, `.ud-h2` read `--font-title`, `--fw-extrabold` / `--fw-strong` and fixed line heights | `--font-title`, `--fw-strong` and `--text-*-leading` tokens that `build.mjs` writes into the helpers. |
| `.ud-h3`, `.ud-body`, `.ud-label`, `.ud-data` set Geist and fixed line heights | The same leading tokens. |
| `[data-scenario="task"]` aliases `--task-radius` and `--task-row-height` to the profile | Retire the two scenario tokens once the base carries 4px rows and 48px comfortable rows. |

## Critique of the result

- **Works:** the "too much" is mostly gone without losing the frame. Light seams and 4/6px corners
  stop every container from shouting; the white sidebar, toolbar and detail panel square off a stone
  work area, so the structure is still felt. Dark mode is the strongest version: warm, quiet, clear.
- **Works:** it has an identity. The Montserrat titles, the brass bar on the selected row and the
  one lifted panel make it read as UDesign and nobody else's. Geist figures make dates, sizes and
  prices calmer than the words beside them, and 48px rows with 16px padding breathe.
- **Does not:** it is the closest of the three to today. The record page is still tabs in a box,
  then a card, then a card: composition, not tokens, is what remains of "too much" there (D-11).
- **Does not:** several of its signature moves need component work before anyone sees them: 15px
  row titles, rounded and lighter list rows, ECHELON's partial dividers, a 24px group rhythm, and
  checkbox and ChoiceGroup borders. In the showcase today the queue rows still draw the seam colour,
  and the table toolbar's choice buttons still look heavy.
- **Risks:** Montserrat at 650 renders 700 here and makes the 18px detail title wrap and feel heavy;
  display 28 breaks the 1.8x contract test; 13px secondary text also shrinks nav and inputs;
  comfortable and default are the same 48, so on a mouse the density setting has two real steps;
  hover on the stone canvas is a light 1.07:1, and the panel's lift is barely visible in dark.
