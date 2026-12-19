# v5.2.0 slice s1: selection and tables, the records

Slice s1 of the v5.2.0 polish release (ECH-527), on `feat/v520-s1` from `db761fc`. The findings are in
`docs/research/2026-12-components/v5.2.0-review/` (P- in `live-findings.md`, Q- in
`project-findings.md`). This file holds what the lead writes into `CHANGELOG.md`, `docs/v2/DECISIONS.md`
and `DESIGN.md`; the slice wrote none of them, but for one line in `DESIGN.md` (see "For the lead").

## Changelog lines

### Added

- `checkbox-field`, in `core`: `CheckboxField`, a checkbox and its words on one line, the whole line
  the press (`<CheckboxField name="public">Public</CheckboxField>`), the React twin of the static
  `ud-checkbox-field`. The box lines up with the text above it, the words sit `--space-2` after it, the
  line hovers and presses the box, and the ring goes round the 20px square. The checkbox's props and
  ref go to the box, `className` to the line. (Q-06)
- `DataTable`: `mobile(row, context)` hears `context.grouping`, the column the phone list's headings
  name, so a phone row leaves it out (`DataTableMobileContext`). (P-20)
- `DataTable`: `groupHeadingLevel` (2, 3 or 4; default 2), the level of the phone list's group
  headings: 2 under the page's h1, 3 under a section's h2. (P-20)
- `DataTable` words: `checkColumn` ("Sélection", "Selection"), the check column's hidden header while
  there is nothing to tick. (P-21)

### Changed

- `Checkbox` and the static `ud-checkbox`: a ticked or "some" box fills with ink (`--foreground`), its
  tick in the page colour (`--background`), never the accent; it hovers to ink at 88% and presses to
  ink at 80%, mixed into the page colour. (P-01, Q-05; amends D-84)
- `DataTable`: on a mouse from 768px the checks rest hidden, as a list's do: a row's shows on the row
  pointed at or holding the focus, every one once a row is ticked, the header's on the table pointed
  at. The box only fades, so the column keeps its width; touch and phones keep them shown. (P-03;
  extends Δ-215 to tables)
- `TableHead` and the static `ud-table-sort`: on a mouse an unsorted column's ⇅ rests hidden and shows
  on the header's hover or focus; the sorted arrow always shows. `EditGrid`'s header chevron does the
  same, and shows while its menu is open. Touch keeps every glyph. (P-08, tables and the grid; the nav
  chevrons are slice s3's)
- `DataTable` on a phone: a grouped table keeps its groups, each under a `ListRowGroup` heading with
  its count and the desk's fold, 25 rows a page, the headings apart; a group a page cuts starts the next
  page under its heading again. (P-20)
- `ListRow` and the static list row: a row's check draws its focus ring round the 20px square, not the
  44px target, and where the row stacks (the list under 40rem) with a second line, the check sits on
  the title's line. (P-06)
- A ticked list row's and a selected table row's tag (a subtle `Badge` or `StatusBadge`, React and
  static) sits on `--card`, its words in its tone's text. (The review's ticked-row line.)
- The static `ud-checkbox-field`: the box lines up with the text above it and the words sit
  `--space-2` after it; the ring goes round the square. (Q-06)

### Fixed

- `BulkBar`: on a desk the floating bar no longer covers the last row; at the end of the pane the row
  scrolls clear of it with a 16px gap. (P-14)
- `DataTable`: a loading number column draws its bar at the figures' side, and a loading or empty
  table draws no select-all box, only the column's hidden name in a cell of the same width. (P-21)
- `EditGrid`: a locked row's lock sits after its words at the cell's end (before a figure, so the
  figures keep their edge), so its words start where every row's do; a computed total is in the text
  colour at weight 500, not muted; on a phone the lock is trailing meta, so a locked row no longer
  indents; the grid fills its pane, the widths as minimums and the last column taking the rest. (P-15,
  handed over by slice s2)

## Decision entries (numbers from the lead)

- **Δ-? (amends D-84): a ticked checkbox is ink.** A ticked or "some" box, React and static, fills
  `--foreground` with its tick in `--background`, never the accent: a tick is a state repeated down a
  column or a list, and a repeated element never carries the accent (D-09). It hovers to
  `color-mix(in oklab, var(--foreground) 88%, var(--background))` and presses to the same at 80%,
  held as the part's own custom properties `--checkbox-ink-hover` and `--checkbox-ink-pressed` (on the
  box, not new tokens). Kaleb's question is in the approval set (`s1-checkbox-ink`); the alternative
  keeps the accent. Q-05 had proposed `--interactive-selected-border`; the lead chose ink (P-01).
- **Δ-? (extends Δ-215 to tables): a data table's checks rest hidden on a mouse.** From 768px with a
  fine pointer and hover, a row's check shows on the row pointed at or holding the focus, every row's
  once a row is ticked (`data-selecting` on the table), the header's on the table pointed at. Only the
  box fades, on `--motion-duration-fast`, so nothing moves and the check's own press stays instant.
- **Δ-?: a header's affordance glyph rests hidden on a mouse.** An unsorted column's ⇅ (TableHead,
  `ud-table-sort`) and the grid header's menu chevron show on the header's hover or focus (the chevron
  also while its menu is open); only the sorted column's arrow shows at rest. The glyph fades and keeps
  its room. Touch keeps them. Kaleb's question is in the set (`s1-header-glyphs`); the alternative
  keeps them at 40%.
- **Δ-?: a grouped table keeps its groups on a phone.** The phone list draws each group under a
  `ListRowGroup` heading in the desk's order, with its count and the desk's fold (one folded state);
  it pages 25 rows, the headings apart, and a cut group starts the next page under its heading.
  `mobile` hears the grouping column and leaves it out of the row.
- **Δ-?: a row's check rings its square, on the title's line.** ListRow's selection check and the
  static row's draw the focus ring round the 20px square, 28px across, inside the row and clear of the
  title. Where a row stacks and has a second line, the check's box runs from the row's top as tall as
  the top padding, the line (`1lh`) and the same again, so it centres on the title's line (less the
  row divider's width under it on a phone). The task tool's own check keeps its scenario's ring.
- **Δ-?: CheckboxField, in core.** The React twin of `ud-checkbox-field`, a separate registry item
  installed with `core` beside `Checkbox` (Q-06's option A; the alternative, a `label` prop on
  `Checkbox`, is in the set as `s1-checkbox-field`). Its target is pulled out on the start side by
  `calc((var(--touch-target-min) - 1.25rem) / -2)`, into the container's padding: it must not meet an
  `overflow: hidden` edge.
- **Δ-?: a ticked row's tag sits on the card.** On a ticked list row and a selected table row a subtle
  tag's tint gives way to `--card`; its words keep their tone's text (AA on the card in every
  profile, `tests/contrast.test.mjs`). The solid tag and the icon status keep their look. Kaleb's
  question is in the set (`s1-ticked-tag`).
- P-14, P-21 and P-15 are fixes under existing records (D-87's bar, Δ-180's loading rows, D-112's grid
  and ban 11): no entry needed. P-15's grid fill makes the last column take the pane's rest, so a
  resize of the last column shows only once the grid is wider than its pane.

## DESIGN.md sentences

- "Every other item": the one line the slice added for `checkbox-field` (see "For the lead"); reword
  freely. Its `PROPOSED` takes the Δ number.
- `checkbox` ("Every other item"): "Checked and some are ink (`--foreground`) with the tick in the page
  colour, never the accent: a tick repeats down a list (`PROPOSED Δ-?`, amends D-84)."
- "Lists and rows": "A row's check draws its ring round its 20px square, and where the row stacks the
  check sits on the title's line (`PROPOSED Δ-?`). A ticked row's tag sits on the card, so its tint
  never merges into the selected fill (`PROPOSED Δ-?`)."
- "Data tables": "On a mouse from 768px a table's checks rest hidden, as a list's: the row pointed at
  or focused shows its own, every row once one is ticked (`PROPOSED Δ-?`, extends Δ-215). An unsorted
  column's ⇅ shows on the header's hover or focus; the sorted arrow always shows (`PROPOSED Δ-?`). On a
  phone a grouped table keeps its group headings, which fold (`PROPOSED Δ-?`). A loading or empty table
  draws no select-all box."
- "Static pages" or the checkbox entry: "`ud-checkbox-field` lines the box up with the text above it,
  the words `--space-2` after it; `CheckboxField` is its React twin (`PROPOSED Δ-?`)."

## Visual baselines retaken

Retaken with `--update-snapshots=changed` after the slice's browser run; each sits in the commit of
the last change it shows.

- `tests/e2e/workbench-controls.spec.ts-snapshots/checkbox-matrix-win32.png`: the ink fill (P-01).
- `tests/e2e/list-row.spec.ts-snapshots/bulk-bar-matrix-win32.png`: the floating bar's 16 below it
  (P-14).
- `tests/e2e/list-row.spec.ts-snapshots/list-row-matrix-win32.png`: the check's ring and place (P-06)
  and the ticked row's tag on the card; in the ticked-tag commit.
- `tests/e2e/edit-grid.spec.ts-snapshots/edit-grid-matrix-win32.png`: the header chevrons at rest
  (P-08) and the cost grid's lock, total and width (P-15); in the P-15 commit.

## For the lead

- **One line in `DESIGN.md`.** `scripts/test-registry.mjs` fails unless `DESIGN.md` "Components" names
  every registry component, so the `checkbox-field` commit adds one line under "Every other item",
  after `presence`. It is the only `DESIGN.md` edit; reword or move it when writing the release's
  `DESIGN.md`. `README.md` gets a "New in v5.2.0 (unreleased)" block with the item's line.
- **CheckboxField in core.** Decided here: `Checkbox` is in core and the static field ships with
  every page's stylesheet, so its twin is too (`scripts/test-registry.mjs` CORE_FILES has its own v5.2.0
  s1 block). Say if it should be installed by name instead.
- **P-06's condition.** The finding says "under 768px"; the rule follows the layout instead, where the
  rows stack (the list under 40rem, the container query the row's own layout uses), and only for a row
  with a second line, so a one-line row and a narrow desk list behave alike.
- **P-03 in classes.** DataTable's hidden checks are classes in `data-table.tsx`, not
  `css/components.css`: DataTable has no static twin, and the box fades on its own wrapper
  (`data-table-check-box`, a new slot) so the check's press stays instant and the sticky cell keeps its
  opacity.
- **P-14 touches `OpsQueue`, slice s3's page.** The finding's fix (the bar's 16 below it on a desk) is
  in `bulk-bar.tsx`, but on the queue it changed nothing: the page gave the bar `mt-auto`, which
  replaced the bar's own 16 above it, so at the end of the pane the last row still touched the bar
  (the browser test caught it: gap 0). The page now lets the list take the pane's free height
  (`className="grow"` on its `ListRows`) and drops `mt-auto` from the bar, so the bar still rests at
  the pane's foot and keeps its 16 above. Two lines, under the plan's "where two slices meet" rule;
  expect a small conflict with s3's `OpsQueue` edits at merge.
- **P-15, handed over from s2.** Done here as s2's records describe it, in its own commit, with the
  item `s1-cost-grid`. One choice inside it: a figure cell's lock takes the cell's start
  (`order-first mr-auto -ml-2`), so the figures keep their right edge; only the row heading carries a
  lock, so in the cost grid it is the text case. The phone "before" picture is the review's own shot
  (`ops-costs-light-375-t01`), the whole list with the locked line in view.
- **P-20's heading level.** The phone list's group headings were h3, after the page's h1, and axe's
  heading-order failed on the production table at 375. DataTable now takes `groupHeadingLevel`,
  default 2, as `Board` does.
- **Showcase.** The production table's phone row (OpsTable, the data table's page) now names the job
  (quantity and garment) with the client after it, and leaves its status to the heading when grouped by
  status.
- **Tests changed beside the new ones.** `tests/e2e/workbench-controls.spec.ts` (the checkbox's hover
  and press now ink), `tests/e2e/list-row.spec.ts` (the check's ring on the square),
  `tests/e2e/data-table.spec.ts` and `tests/e2e/filters-and-views.spec.ts` (the phone list is one list
  per group), `tests/components/data-table.test.tsx` (the grouped phone list read across its groups).
