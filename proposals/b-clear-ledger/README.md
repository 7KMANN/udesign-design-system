# B. Clear Ledger

**Status: archived.** Kaleb chose A (D-69). This overlay was drawn on the v3.10.0 base and no longer renders as designed on v4.0.0; it stays as history.

**Pitch:** GitHub-structured operations: a white page, every record in a lightly bordered 6px box
with a labelled muted header, light dividers, 32px controls on a mouse and a row density per view.

Proposal for ECH-527 (operations profile reskin). Research: `docs/research/2026-12-ops-reskin/synthesis.md`,
sections 3.1 (column B) and 3.3. Not released; no product may adopt it.

## Who it is for

People who work records all day at a desk: SHOP OS jobs, quotes, invoices, the leads table, the
calculator. They read a lot of rows and compare figures, so the screen stays white and quiet, the
lines stay light, and each record is one labelled box. The press and the shop floor get the same
look at the `floor` density: 56px rows and 40px controls on a mouse, 64px rows and 56px controls on
touch.

## How to see it

Run the showcase and open `?proposal=b-clear-ledger&design=operations` on the pages Job queue and
peek, Project record, Table and density, Shop floor, and Task tool. The overlay is `tokens.css` in
this folder, loaded after `dist/tokens.css`. It only overrides the operations profile; presentation
and the motion roles are untouched.

## Spec: token, today -> proposal

### Colour, light

| Token | Today | Proposal |
|---|---|---|
| `--background` (page, work area) | #f4f1ea | #ffffff |
| `--card`, `--popover`, `--sidebar` | #ffffff | #ffffff (unchanged) |
| `--muted` (box and table headers) | #efe9dd | #f4f1ea |
| `--secondary` (secondary button) | #efe9dd | #f4f1ea |
| `--surface-sunken` (inset wells) | #efe9dd | #efe9dd (now stated) |
| `--border`, `--sidebar-border` (the divider) | #d6cdb9 | #e4ded0 |
| `--input` (field line), `--border-strong` | #d6cdb9, #8a8172 | unchanged |
| `--sidebar-accent` (current nav item) | #efe9dd | unchanged |
| `--interactive-hover` | #e4ded0 | #f8f6f1 (about 4% ink on white) |
| `--interactive-pressed` | #d6cdb9 | #f0ebe1 (past the secondary fill) |
| `--interactive-selected` + bar | #f3ead9 + `--interactive-selected-border` | unchanged |
| `--muted-foreground` | #706759 | unchanged |

### Colour, dark

| Token | Today | Proposal |
|---|---|---|
| `--background` | #11100e | #191714 |
| `--card` | #191714 | #191714 |
| `--sidebar` | #13110f | #191714 |
| `--popover`, `--surface-overlay` | #191714, #2b2722 | #211e1a |
| `--muted` (box headers) | #25211c | #211e1a |
| `--secondary` | #25211c | #2b2722 |
| `--surface-sunken` (inset, darker than the page) | #12100e | #11100e |
| `--border`, `--sidebar-border` | #524a3e | #474036 |
| `--input`, `--border-strong` | #786c5a | unchanged |
| `--sidebar-accent` | #25211c | #2b2722 |
| `--interactive-hover` | #322d26 | #221f1b (about 4% panel on the page) |
| `--interactive-pressed` | #38322a | #302b25 |
| `--interactive-selected` | #382f25 | unchanged |

### Type

| Token | Today | Proposal |
|---|---|---|
| `--font-numeric` | JetBrains Mono | Geist (`--font-body`), tabular. Codes stay in `--font-data` |
| `--text-display` | 24px, 700 | 32/40, 600. 2.29x the body: **breaks the 1.8x contract test** (D-27) |
| `--text-h1` | 20px, 700 | 24/32, 600 |
| `--text-h2` | 17px, 600 | 20/28, 600 |
| `--text-h3` | 15px, 600 | 16/24, 600 |
| `--text-body` | 14px | 14/21 |
| `--text-sm-leading` | 20px | 21px |
| `--text-xs-leading` (secondary 12/18) | 16px | 18px (nothing reads it yet) |
| `.ud-label` | 12/15 at 500 | 12/16 at 500 |
| Badge weight | 600 | 500 |

### Shape, space and size

| Token | Today | Proposal |
|---|---|---|
| `--radius-sm` / `--radius` / `--radius-lg` | 0 / 0 / 0 | 3 / 6 / 6. Checkbox 3; controls, boxes and tables 6 |
| `--radius-overlay` (new) | none | 12, published; no component reads it (see below) |
| `--shadow-1`, `--shadow-2` | none | none |
| `--shadow-3` (overlays only) | 0 12px 32px -8px | the same plus a 1px ring, light and dark |
| `--surface-padding` | 12px | 16px |
| `--sidebar-width` | 14rem | 14rem from md, 16rem (256) from lg |
| `--toolbar-height` | 44 | 48; 56 on touch; floor 56, 64 on touch |
| Toolbar controls (new `--toolbar-control-height`) | 28 on a mouse | 32 on a mouse, 44 on touch |
| `--control-height` | 44 | 32 on a fine pointer from md, 44 otherwise |
| `--control-height-compact` | 36 | 28 on a fine pointer from md, 44 on touch |
| `--touch-target-min` | 44 | 32 on a fine pointer from md, 44 on touch and below md |
| Large controls | none | 40, through the `floor` density only |
| `--nav-item-height` | 44 | 32 on a mouse, 44 on touch |
| `--control-padding-x` / compact | 16 / 12 | 12 / 8 |
| `--field-padding-x` | 12 | 12 (unchanged) |
| `--row-height` per `data-density` | 44, no density | compact 36 (mouse only), default 44, comfortable 48, floor 56. Touch: 48 / 48 / 48 / 64 |
| Table header row (new `--row-height-head`) | 44 | 36 on the muted fill; 32 compact; 44 on touch and floor |
| `--cell-padding-x` | 16 | 16 on the first and last cell, 12 between |
| `--cell-padding-y` | 12 | 8 (6 compact): the row height sets the row |
| `--focus-ring-offset` | 2px | -2px, drawn inside (Button only, see below) |
| `--content-max` | none | 64rem |
| `--peek-width`, `--shell-inset`, `--shell-radius`, `--shell-panel` | 20rem, 0, 0, transparent | unchanged: panes still butt on hairlines (D-20) |
| `--border-width`, `--focus-ring-width` | 1px, 2px | unchanged |

ECHELON (`data-scenario="task"`, inside operations only): `--task-radius` becomes `var(--radius)`,
its 48px rows are the comfortable step (`--task-row-height: 3rem`), and `--task-hit` stays 44px so
the tick column does not shift when controls go to 32.

## What it supersedes

From the synthesis, sections 3.3 and 3.5:

- **Common to every direction:** D-11 (needs Kaleb's own words), D-19 items 2 (0px radius) and 4
  (mono figures), D-27 items 1 and 2 including "Rejected: 16px", D-28 (rows move from padding to
  `--row-height`).
- **B's own:** D-33 and ban 20 (a 28 / 32 / 40 ladder on a fine pointer from md, 44 on touch);
  D-22 (density becomes a per-view setting, and its "control height stays 44px" line goes); the
  D-27 1.8x ratio (display 32 is 2.29x); Δ-22 (the inset ring, re-verified below for Button).
- **Amends:** D-65 departures 1, 5 and 11 move into the base (6px, Geist counts, 48px rows as a
  density).
- **Keeps:** D-20 (persistent sidebar, butting panes), D-23 (shadow on overlays only), D-02, D-09
  (one accent, never in chrome or navigation), the motion roles.

## Contrast

Computed with WCAG 2 relative luminance (script: the scratch `b-contrast.mjs`; same formula as
`tests/contrast.test.mjs`). Every pair this proposal changes, and every text role on every surface
it now sits on. No failures.

### Light: text on each surface (4.5:1)

| Text | page, card, sidebar #ffffff | box header, secondary #f4f1ea | inset, current nav #efe9dd | hover #f8f6f1 | pressed #f0ebe1 | selected #f3ead9 |
|---|---|---|---|---|---|---|
| foreground #1b1b1b | 17.22 | 15.27 | 14.25 | 15.95 | 14.50 | 14.42 |
| muted text #706759 | 5.57 | 4.93 | 4.60 | 5.15 | 4.68 | 4.66 |
| accent text #75522e | 6.99 | 6.20 | 5.78 | 6.48 | 5.89 | 5.86 |
| danger text #8c2d26 | 8.34 | 7.39 | 6.90 | 7.72 | 7.02 | 6.98 |
| warning text #6f4700 | 8.15 | 7.22 | 6.74 | 7.54 | 6.86 | 6.82 |

### Dark: text on each surface (4.5:1)

| Text | page, card, sidebar #191714 | box header, popover #211e1a | secondary, current nav #2b2722 | inset #11100e | hover #221f1b | pressed #302b25 | selected #382f25 |
|---|---|---|---|---|---|---|---|
| foreground #f4f1ea | 15.86 | 14.71 | 13.15 | 16.86 | 14.55 | 12.43 | 11.62 |
| muted text #c4b9a8 | 9.24 | 8.58 | 7.66 | 9.83 | 8.48 | 7.24 | 6.78 |
| accent text #dec5a6 | 10.77 | 9.99 | 8.93 | 11.45 | 9.88 | 8.44 | 7.89 |
| danger text #f0a59d | 9.01 | 8.36 | 7.47 | 9.58 | 8.26 | 7.06 | 6.60 |
| warning text #ecc274 | 10.68 | 9.91 | 8.85 | 11.35 | 9.79 | 8.37 | 7.83 |

### Focus ring (3:1 against what it touches)

| Surface | Light #9e7545 | Dark #dec5a6 |
|---|---|---|
| page | 4.13 | 10.77 |
| box header | 3.66 | 9.99 |
| inset / secondary | 3.42 | 8.93 |
| hover | 3.82 | 9.88 |
| pressed | 3.48 | 8.44 |
| selected | 3.46 | 7.89 |
| accent fill | 1.69 | 1.00 |

The ring is drawn 2px inside a Button with a 2px band of `--background` inside it, so on the
accent fill the ring touches the page on its outside and the band on its inside (4.13 light, 10.77
dark): it never relies on the fill. Fields already draw an inset ring.

### Hover and pressed ladder (1.03:1, `tests/contrast.test.mjs`)

| Pair | Light | Dark |
|---|---|---|
| hover vs page | 1.080 | 1.090 |
| hover vs secondary | 1.044 | 1.106 |
| pressed vs secondary | 1.053 | 1.058 |
| pressed vs hover | 1.100 | 1.170 |
| pressed vs page | 1.188 | 1.276 |

### Lines and fills (for information)

| Pair | Light | Dark |
|---|---|---|
| divider on page | 1.34 | 1.75 |
| divider on box header | 1.19 | 1.62 |
| box header on page | 1.13 | 1.08 |
| field line on page (unchanged) | 1.58 | 3.48 |
| emphasis line on page (unchanged) | 3.84 | n/a |

The divider is decorative, so 1.4.11 does not apply to it. It does apply to the checkbox, which
borrows it: see the first item below.

## Needs a component change

1. **Checkbox draws its box in `--border`.** With the light divider the empty box is 1.34:1 on white
   (1.75 dark) and looks disabled. Today's 1.58 already fails 3:1. It should read `--border-strong`
   (3.84 light).
2. **Dialog and Card share `--radius-lg`.** Boxes want 6 and overlays 12, so this sets both to 6.
   Dialog (and SelectContent, Tooltip, which read `--radius`) should read `--radius-overlay`.
3. **Focus offset is a literal** (`outline-offset-2`) in Tabs, ChoiceGroup, Switch, Slider,
   Pressable and the checkbox. Only Button is reached here, by a `data-slot` rule. They should read
   `--focus-ring-offset`.
4. **The table container has no `data-slot`.** A standalone table cannot become a 6px box; the
   ops-table page stays a full-pane table (as GitHub Projects does), and only tables inside a Card
   are boxed.
5. **Field block padding is a literal `py-2`** in NativeSelect, SelectTrigger, Input and Textarea.
   At 32px it clips the native select's value; the overlay zeroes it for NativeSelect only.
6. **AppShellToolbar forces its children to `--control-height-compact`** (28 here). A 48px header
   wants 32; that needs `--toolbar-control-height`.
7. **Pane padding and box padding are one token** (`--surface-padding`), so Primer's 24px page
   gutter from 1280px cannot be set without also widening every card.
8. **Boxes do not go edge to edge under 544px.** That needs a `bleed` option on Card or a pane rule;
   at 375 they stay inset 16px with a 6px radius.
9. **No `size="large"` on Button.** 40px exists only inside `data-density="floor"`.
10. **No icon rail.** The sidebar steps 224 to 256 at lg instead of collapsing to 64.
11. **The current nav item has no marker bar.** Nav items are built by each page; a registry NavItem
    would let the selected state carry a bar like a selected row (never the accent).
12. **Showcase pages, not tokens:** the dashboard's metric values and some fixtures read
    `--font-data`, so they stay mono; the ops-table group rows set `--muted` themselves, so they share
    the column header's fill; queue rows are always two lines, so compact cannot reach 36 there.

## Becomes a token at release

Rules in `tokens.css` that target a `data-slot` or a `ud-*` helper because no token exists yet:

| Rule | Becomes |
|---|---|
| `.ud-display`, `.ud-h1` at weight 600 with 40 and 32px leading | `--fw-title` and leading per role |
| `.ud-h2`, `.ud-h3` read `--text-h2`, `--text-h3` (the helpers hardcode 17 and 15px today) | the helpers read their tokens |
| `.ud-label` leading 16px | `--text-label-leading` |
| `card-header` holding a `card-title`: muted fill, bottom rule, top radius; the next block drops its own top rule and gets the box padding | `--box-header-fill` and a labelled CardHeader |
| `table-head` on `--muted`, `height: var(--row-height-head)` | `--table-head-fill`, `--row-height-head` |
| `table-head`, `table-cell` that are not first or last: `--cell-padding-x: 12px` | `--cell-padding-x-inner` |
| `button:focus-visible`: offset `--focus-ring-offset` and a `--background` band | Button reads `--focus-ring-offset` |
| `app-shell-toolbar > *`: `--control-height` from `--toolbar-control-height` | `--toolbar-control-height` read by AppShellToolbar |
| `native-select > select`: block padding 0 | `--field-padding-y` |
| `badge`: weight 500 | `--badge-weight` |
| New tokens declared here: `--radius-overlay`, `--row-height-head`, `--toolbar-control-height` | build map entries and contract tests |

## Critique

- **Works:** it is the calmest operations screen so far that still has structure. The white page,
  1.34:1 dividers and the labelled box headers read as a ledger, not a spreadsheet; Geist tabular
  figures end the mono noise; the record page reads like a GitHub issue.
- **Works:** density is real. Compact 36, default 44, comfortable 48 and floor 56 come from one
  attribute, touch always lands at 48 or more, and ECHELON's rows become the comfortable step
  instead of a scenario.
- **Does not work:** the identity is thin. It is the least warm of the directions: warm stone only
  shows in the box headers and the selected row. Side by side with GitHub it could be GitHub.
- **Does not work:** it is still boxes. The record page has five bordered boxes and each has a
  filled band, which is exactly the shape of "too much" when a screen has many small sections. It
  needs the progressive disclosure the tokens cannot force.
- **Does not work yet:** the light divider exposes the components that borrowed it (checkbox), one
  hover token serves both white rows and secondary buttons (a secondary button gets slightly lighter
  on hover), and the column header and group rows share a fill. Each is fixable, none by tokens.
