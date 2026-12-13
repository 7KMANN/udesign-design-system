# Wave 3 plan: v4.2.0, "Lists and tables"

Status: proposal, plan only. Written 2026-12-13 for ECH-527 by the planner, from `roadmap.md`
(sections 2.2, 2.3 specs 3, 7, 12, 14, 17 and 22, 3, 4.3, 5, 6 and 7), the research in this folder
(`modern-trackers.md`, `primer-and-github-projects.md`, `foundations.md`,
`consumers-globalvision.md`, `consumers-other.md`, `workbench.md`), `wave-1-plan.md`,
`wave-2-plan.md`, `wave-1-approval.md`, `docs/v2/DECISIONS.md` rounds 27 and 28, the Base UI 1.9.0
docs in `node_modules/@base-ui/react/docs`, and the owner answers. Branch `feat/v4-waves`, on top
of `9989495`. Wave 2 (v4.1.0) was still being built in the working tree and `wave-2-approval.md`
did not exist yet, so wave 2's parts are read from `wave-2-plan.md` and round 28. Nothing in it is
approved. Nothing is released, versioned, tagged, committed or pushed. Each visible change is shown
to Kaleb in the browser, both themes and 375px, before any `D-nn` becomes `APPROVED` (roadmap 4.3,
AGENTS.md "Changing this repository").

How the numbers were taken:

- Packages: `npm view` on 2026-12-13. `@tanstack/react-table` 9.3.1 (brings `@tanstack/table-core`
  9.3.1 and `@tanstack/react-store` ^0.11.2; peer React >=18). `@tanstack/react-virtual` 3.14.34
  (brings `@tanstack/virtual-core` 3.20.0; peer React 16.8 to 19). cmdk 1.1.1, not installed.
- Bundle sizes: `foundations.md` section 3 (esbuild, React external, gzip 9): TanStack Table 8.21's
  core set 14.1 KB, v9 claims "about 5kb" to start; cmdk 18.6 KB with its Radix Dialog; Base UI
  Autocomplete 49.1 KB alone, most of it shared with Combobox. Slice 1 measures again with D-76's
  method on the installed packages.
- Pixel values: from the roadmap's specs and today's tokens, not measured. Builders measure with the
  workbench's `measure=1` and the page tests.
- Sizes: **S** under 30 minutes, **M** 30 to 90, **L** more than 90 (it crosses a slice's cut line).
- "Kaleb" quotes his words. "Lead's reading" is the workflow lead's interpretation. "Planner's
  reading" is this plan's own; each is listed again in section 10.

---

## 0. The answers this wave builds

| Topic | Kaleb | What wave 3 builds |
|---|---|---|
| Rows (Q2) | "Title opens, controls work (Recommended)" | ListRow: the title is the one press, stretched over the row; the check and pickers sit on top and work in place; J and K move a highlight separate from the ticks; the list is one Tab stop. D-86. |
| Labels | "E. Show less (Recommended)" | The queue row shows title, due or Overdue (icon and text), status as the one box, owner. Code, client, methods and quantity stay in the peek. Method becomes a filter chip. The check shows on hover, on the highlighted row and once any row is ticked. |
| Undo (Q3) | "Apply now, 8s Annuler toast (Recommended)" | Bulk actions apply at once with wave 2's `toast.undo`, Ctrl+Z after; deletes, invoices and money confirm first. D-87. |
| Row lines | "Lists none, tables light (Recommended)" | ListRow has no line; DataTable keeps `--row-divider`. |
| Density | App-wide Appearance setting (44 default, 36 compact); D-11 "B. Amend (Recommended)" | Rows read `--row-height`; ops-table keeps its compact default (Δ-106) as a DataTable; display options carry no density. |
| Controls | "32 everywhere on a mouse (Recommended)" | Chips, segments, tab items, pagination and bulk actions: 32 on a mouse, 44 on touch and under 768px. |
| Cards | "No border ever, tone in content (Recommended)" | The bulk bar and the command menu are overlays (one edge, `--shadow-3`), not cards. EmptyState loses its dashed outline. |
| Badges | "A and B" | The row's status is A, the square tone tag; Overdue is B, icon plus text. |
| Phone pagination | "Previous, Page 5 of 12, Next (Recommended)" | React `Pagination`: one line under 768px ("Précédent", "Page 5 sur 12", "Suivant"), numbers on a desk; the markup of the answers agent's `ud-pagination`. |
| Floor | "Yep remove floor"; Shop Floor: "operations keep regular density but its for mobile so take that in context" | No floor value anywhere in wave 3. Shop Floor's notes use regular density and the touch sizes. |
| Release | "v3.10.0 before v4.0.0 is fine. Releasing itself still waits for my go-ahead." | v4.2.0 stays `## Unreleased: v4.2.0`. |

Kaleb also said AI-built screens tend to show too much. Wave 3 replaces controls rather than adding
them: the queue's two filter pickers become one "+ Filter" button and chips that exist only while
set; display options sit behind one button; the bulk bar exists only while rows are ticked; the
command menu is unseen until Ctrl+K.

---

## 1. Scope

### 1.1 In wave 3

ListRow, the selection model and the bulk bar (spec 7); DataTable on TanStack Table 9 with
TanStack Virtual 3 (spec 3); filter bar, filter chips, display options, saved views, underline Tabs
and link tabs (spec 12); segmented `ChoiceGroup` and `ToggleGroup` (spec 17); the command menu
(spec 14); EmptyState, Progress and Pagination (spec 22), plus Search, Steps and Disclosure, the
last React twins D-74 promised. Static twins: `ud-list-row`, `ud-filter-chip`, `ud-link-tabs`,
`ud-toggle-group`, the segmented `ud-choice-group`; `ud-empty-state`, `ud-progress`,
`ud-pagination` and `ud-search` kept in step.

### 1.2 Moved in

- Held at wave 1 (`wave-1-approval.md`): the sticky first column, ListRow, DataTable. Open issue 14
  (React twins of the five static patterns). Issue 3 (a sticky header on the bare canvas shows a
  white strip), checked again on DataTable. Issue 1 (muted fills vanish in a card in the panel), for
  the segmented track. Question 52 (a table group heading is a 44 body row, Δ-60), kept.
- The wave 1 skeptic's finding: the queue row's focus ring is clipped. `Pressable` draws its outline
  outside its box, and the row and the pane clip it. ListRow draws the ring inside (3.1).
- From `wave-2-plan.md`: the command menu; pickers inside queue rows (`JobRow` is one `Pressable`
  button); redo (Ctrl+Shift+Z) and the single keys S, A, P and L.
- The queue's Method filter (a chip Picker since Δ-120, a field Picker in the sheet below lg per
  Δ-107) becomes a filter chip.
- The ops-table compact-by-default demo (D-11 amended, Δ-106) keeps working on DataTable.
- React Pagination in Kaleb's phone form. The answers agent ships the static one before wave 3.

### 1.3 Not in wave 3

- Peek, record page, property list, date picker, relative time (wave 4). The queue keeps its peek.
- Board and the edit grid (wave 5). Arrow keys between cells belong to the edit grid.
- Column resizing and reordering by drag, multi-column sort, inline cell editing, a typed filter
  query ("status:hold"), date range filters, a server for saved views (the adapter is the
  product's).
- A static selection script: static rows tick with native checkboxes, with no range and no bulk
  bar (3.10).
- The segmented knob's slide (planner's reading, 3.8).
- Moving Dialog, Sheet, Select, Tabs, Tooltip and Checkbox to Base UI (v5.0.0, D-76).

### 1.4 What every slice assumes

- Wave 2 is complete in the working tree: Popover, Menu, ContextMenu (`isolateEvent`, Δ-121),
  Combobox, Picker (`chip`, `ghost` and `field` triggers, `multiple`, fr and en words), Drawer
  (Δ-129), ConfirmDialog (Δ-130), the Toaster with `toast.undo` and `undo-core.ts`,
  `--toaster-inset-bottom` (Δ-131), Kbd, `use-overlay`, `dist/ud-static.js` and `py/udstatic/`.
  Wave 3 builds on them and rebuilds none.
- The answers agent's changes are in: the floor density removed; `use-appearance`; DESIGN.md;
  round 27; the v4.0.0 CHANGELOG section; `ud-pagination` in the phone form; MetricCard; ops-floor.
- Round 29 opens at the next free D (D-86 if nothing took it) and derived entries start at the
  file's last "The next derived ID is" line (Δ-140 today). If either moved, shift every number here
  and write the mapping as the round's first line.
- If any of this is not true when slice 1 starts, it stops and tells the lead.
- Words follow `<html lang>`: the ops pages are English, the task page French. Every new component
  carries fr and en words, as Picker does, and takes a `words` override.

---

## 2. Foundations

### 2.1 Install and cost (W3-01)

- `@tanstack/react-table` `~9.3.1` and `@tanstack/react-virtual` `~3.14.34` in `dependencies`,
  pinned with `~` as Base UI is. They belong to the `data-table` item (and `list-row`'s virtual
  mode, W3-15), never to `core`: `scripts/test-registry.mjs` asserts `core` is free of
  `@tanstack/*`, beside `@base-ui/react` and `sonner`.
- No cmdk: the command menu is Base UI Autocomplete (3.9), already installed.
- Cost with D-76's method: a Vite 8 library build (Rolldown), production, minified, ESM, React and
  React DOM external, gzip 9, 1 KB = 1,024 bytes. The config lives in the slice's scratch folder,
  not in the repo. Sets: (a) TanStack Table 9 with the features DataTable uses (sorting, visibility,
  grouping and expanding, pagination, sizing); (b) TanStack Virtual; (c) Base UI Autocomplete on top
  of D-76's set B, which already holds Combobox, so the marginal cost. Slice 2 measures
  `data-table.tsx` with its wrappers and slice 5 `command-menu.tsx`. The numbers go in D-89 and D-94.
- TanStack Table 9 is a new API (`useTable`, `tableFeatures()`, row model factories such as
  `createSortedRowModel()`, state on `table.state`). Builders read the installed package's types and
  docs, not v8 examples or memory.

### 2.2 Shared logic in plain modules

D-83's pattern: logic that a second component or a static page needs sits in a file with no React,
installed with the items that use it, with its own vitest file.

| File | Type | Used by |
|---|---|---|
| `selection-core.ts` (3.2) | `registry:lib` | `use-selection.ts`, ListRow, DataTable |
| `use-shortcut.ts` (3.3) | `registry:hook` | every single key; reuses `undo-core`'s `isEditableTarget` |
| `view-state.ts` (3.6, 3.7) | `registry:lib` | filter bar, saved views, display options, the address |
| `command-core.ts` (3.9) | `registry:lib` | the command menu's filter, rank and recent list |

### 2.3 What wave 2 gives wave 3

| Wave 3 part | Wave 2 part it uses |
|---|---|
| A row's "•••" and context menu | Menu, ContextMenu, `isolateEvent` |
| Status and owner in a queue row | Picker, `ghost` trigger rendering the status box |
| Bulk Move and Assign; bulk Delete | Picker and `toast.undo`; ConfirmDialog |
| A chip's operator and value | Menu; Picker (`chip` trigger, `multiple`) |
| "+ Filter" | Menu, then the field's value Picker |
| Filters under 768px | Drawer |
| Display options | Popover |
| The view menu; deleting a view | Menu; ConfirmDialog |
| Shortcuts in the command menu | Kbd |
| The bulk bar above a toast on a phone | `--toaster-inset-bottom` |

---

## 3. Specs

### 3.1 ListRow (spec 7, D-86)

Parts: `ListRows` (the list, its keys and highlight), `ListRowGroup`, `ListRow`, `ListRowCheck`
(added when a selection is passed). File `registry/new-york/ui/list-row.tsx`, in `core`: the "•••"
and the context menu come in as nodes, so it imports no Base UI.

Markup: a `<ul>` of `<li>`. A group is a `<section>` whose heading holds the fold button
(`aria-expanded`, the count), then its `<ul>`. Group headings sit in the J and K order and fold
with Enter, Space or T; they are not extra Tab stops. Sticky at the top of the pane.

Layout, from a 40rem list (a container query; the queue's `oq-list` goes): one line at
`--row-height` (44, 36 compact on a mouse from md), 16 edge padding, 12 between slots. Slots: check
32; leading icon 16; title (at least 240); meta (read-only, each with a drop order, dropped right to
left before the title goes under 240); controls (pickers); time; actions ("•••" on hover, on
focus-within, while its menu is open, and always on touch). Under 40rem rows stack: title on line
one, meta and controls on line two.

The stretched title: a `<button>` (opens in the page, such as the peek) or an `<a href>` (opens a
page) whose `::after` covers the row (`inset: 0` in the `position: relative` `<li>`). The check,
controls and actions are `position: relative; z-index: 1` above it, so a press on them never
reaches the title, and their popups run `isolateEvent` (Δ-121). Not a `Pressable`: its press scale
and outside ring are wrong for a target stretched over a row (planner's reading). AGENTS.md rule 2
gains: "A row that holds controls is a `ListRow`: its title is the one press, stretched over the
row; its controls sit on top and work in place."

| State | Look (never the accent; contrast pairs added) |
|---|---|
| rest | nothing; no line between rows |
| hover | `--canvas-hover` (`--panel-hover` in the panel) |
| pressed | `--canvas-pressed` |
| highlighted (keyboard) | the hover tone plus a 2px `--ring` inside the row, drawn on the title's `::after` with a negative offset, so no ancestor clips it (the skeptic's finding) |
| open (`aria-current="true"` while its peek shows) | the hover tone stays |
| ticked | `--interactive-selected` fill, a 2px `--interactive-selected-border` bar at the start edge, the box checked |
| disabled | the disabled roles, no press |

Highlight and ticks are separate: J and K never tick, and a tick never moves the highlight. The
open row no longer takes the selected fill: a visible change on the queue (section 9).
`--row-inset` and `--row-radius` hooks default to 0 (full bleed, as today); the workbench shows A's
6px inset pill as a Specimen option (section 10).

Accessible name: the title text. `aria-describedby` points at the meta slots, so a screen reader
hears "24 embroidered caps, Overdue, In production, Maya". The check is named "Select 24
embroidered caps" ("Sélectionner …"). Controls name themselves ("Status: In production").

ARIA, a list and not a grid or a listbox: a `listbox` may not hold interactive children (the check
and the pickers). A `grid` brings cell navigation, forms mode and a gridcell around everything,
which a row with one main action does not need, and it is wave 5's edit grid. A list of real buttons
and links keeps browse mode and every control's own role, as Primer's ActionList and DataTable do.

Focus: the list is one Tab stop, the highlighted row's title (roving tabindex; Q2 (a): "The list
is one Tab stop"). Check, controls and actions are `tabindex="-1"`, reached by keys (X or Space, S,
A), by the row's context menu (Shift+F10 or the menu key, which lists every row action), and in the
peek. Tab leaves for the bulk bar, then the peek. A click sets the highlight; hover never does. When
the highlighted row leaves (filtered, archived), the highlight moves to the next row, else the
previous, and focus follows only if it was in the list.

The task scenario keeps D-65 rule 9 as a setting: `ListRows tabStop="check"` makes TaskCheck the
row's Tab stop (Space ticks, arrows move, Enter opens) and the title a mouse target (W3-35).

Virtual mode (`virtualizeAt`, default 1,000, on TanStack Virtual; W3-15, a cut line): rows placed
inside the `<ul>`, `aria-setsize` and `aria-posinset` on each `<li>`, the highlighted row always
rendered, overscan 10.

### 3.2 Selection model (D-87)

`selection-core.ts` has no React; `use-selection.ts` wraps it. State: `{ mode: "some", ids }` or
`{ mode: "all", except }`, plus `anchor` (the last row ticked or unticked by a plain or Ctrl tick)
and `total` (when the product knows more rows than it loaded). The order is what is shown: sorted,
filtered, folded groups left out.

| Gesture | Effect |
|---|---|
| Click on the row | opens it; ticks unchanged; the highlight moves there |
| Click on the check, X, Space | toggles that row and sets the anchor |
| Shift+click (check or row), Shift+X, Shift+Space | sets the range from the anchor to the anchor's state; does not open; no text selection |
| Ctrl or Cmd+click on the row | toggles without opening when the title is a button; when it is a link the browser's new tab wins, as does a middle click |
| Shift+Up or Down, Shift+J or K | moves the highlight and extends the range |
| Ctrl or Cmd+A in the list; the header check (DataTable) | ticks every row on the page; the header check shows indeterminate for some |
| "Select all 312" in the bulk bar | shown when every loaded row is ticked and `total` is larger; switches to `mode: "all"`; unticking a row adds it to `except` |
| Escape | closes the open popup, else the peek, else clears the ticks; one per press |
| A filter or view change | drops ticked rows that leave the result; the count updates |
| Paging | ticks persist across pages; the count is the total |

Bulk actions receive `{ mode: "some", ids }` or `{ mode: "all", except, query }`, so a product can
act on its server; the showcase resolves them locally. The count lives in a polite `role="status"`
region mounted with the list ("3 selected", "3 sélectionnées"), updated once per change.

### 3.3 Keyboard map and the off switch (D-88)

| Key | Does | Single key |
|---|---|---|
| J or Down, K or Up | next or previous row (highlight and focus) | J, K |
| Home, End | first, last row | |
| Enter, O | open (into the peek where the page has one) | O |
| X, Space | tick the highlighted row (Space only where rows can be ticked) | X |
| Shift+X, Shift+Space, Shift+Up or Down | range (3.2) | Shift+X |
| Ctrl or Cmd+A | tick the page | |
| Escape | popup, then peek, then ticks | |
| T | fold the highlighted row's group | T |
| S, A | the status or owner picker for the ticked rows, else the highlighted one | S, A |
| P, L | reserved for priority and labels in products that have them; the showcase binds neither (its P switches the profile) | |
| Shift+F10, the menu key | the row's context menu | |
| F | "+ Filter" | F |
| Shift+V | display options | Shift+V |
| Ctrl or Cmd+K | toggle the command menu, also from a field | |
| Ctrl or Cmd+Z; Ctrl or Cmd+Shift+Z, Ctrl+Y | undo; redo (new, W3-36) | |

Space departs from spec 7's "Space peek": Space is the platform's key for a tick and is not a
character key, so it still works when single keys are off (planner's reading).

A single key (a letter, with or without Shift) never fires while typing in a field
(`isEditableTarget`), with Ctrl, Alt or Meta held, during IME composition, while a dialog, menu or
listbox has focus, or when `<html data-single-keys="off">` (WCAG 2.1.4). `use-appearance` gains
`singleKeys` ("on" by default, or "off"), stored and written like theme and density; the Appearance
example gains a switch, "Single-key shortcuts" ("Raccourcis d'une touche"), with one line of help.
`useShortcut(key, handler, { single })` in `use-shortcut.ts` is the one way components bind keys. A
handled key calls `preventDefault`, so the showcase's own T, P and C yield on a list
(`shortcutFor` in `showcase/src/App.tsx` skips prevented events). `ListRows keys="page"` listens on
the document, as the queue does today; `keys="list"` only inside the list.

### 3.4 Bulk bar (D-87)

`registry/new-york/ui/bulk-bar.tsx`, not in `core` (its "•••" is a Menu). Shown only while rows are
ticked.

- `placement="float"` (lists): bottom centre of the list's pane, 16 above its foot plus
  `--safe-area-bottom`, as wide as its content up to the pane minus 32; 44 high (48 on touch);
  `--popover`, `--shadow-3`, `--radius-lg`, `--z-sticky`; it slides in on `fast`, not under reduced
  motion. While it shows under 768px it sets `--toaster-inset-bottom`, so toasts sit above it.
- `placement="bar"` (tables): inside the table's view bar, which keeps one height (Δ-101).
- Content: the count (with "Select all 312" when 3.2 applies), up to 3 ghost actions from md (1
  under 768px), "•••" with the rest, destructive items last after a separator, a ghost close ("Clear
  selection", Escape). No accent.
- `role="group"` named "Actions for 3 selected jobs", after the list in the DOM, so Tab reaches it.
  It never takes focus when it appears. When an action ends the selection, focus returns to the
  highlighted row's title.
- Actions apply at once with `toast.undo` (Q3) and clear the ticks (Δ-120); Undo restores every
  row's value and the ticks. Delete, invoices and money go through ConfirmDialog ("Delete 3 jobs")
  and never on the undo stack (D-77).

### 3.5 DataTable (spec 3, D-89)

`registry/new-york/ui/data-table.tsx`, built on `table.tsx`; adds `@tanstack/react-table` and
`@tanstack/react-virtual`; not in `core`. Controlled API, all optional but the first three:

- `data`, `columns` (TanStack column defs with `meta`: `label`, `numeric`, `sticky: "start"`,
  `hideable`, `width`, `minWidth`, `aggregate: "sum" | "count"`), `getRowId`.
- `sorting` and `onSortingChange` (one column, through `TableHead`'s sort button);
  `columnVisibility` and `onColumnVisibilityChange` (display options write it); `grouping` (one
  column) and the folded groups.
- `selection` from `useSelection`: DataTable draws the 32 check column from it and does not use
  TanStack's row selection, so lists and tables share one model, "select all" across pages included.
- `rowTitle` (the column holding the open target), `onOpen` or `rowHref`; `rowActions(row)` (the
  Menu for the trailing "•••" and the row's ContextMenu).
- `loading` (skeleton rows at `--row-height`); `empty` (`{ cause, onClear, onRetry }`, an EmptyState
  in a full-width cell, 3.11).
- `page`, `pageCount`, `onPageChange` (Pagination under the table) or `onLoadMore` ("Show 100 more",
  "Afficher 100 de plus", Boutique's PagedList).
- `virtualizeAt` (1,000), `stickyHeader` (true), `scrollLabel`, `mobile` (a ListRow render for
  phones).

Rows: a table row has no press (rule 2 stays for `TableRow`); it opens from its title cell.
Planner's reading: Q2's stretched title is for lists. A cell's `::after` cannot cover a row whose
first cells are sticky (a sticky cell is its own containing block), and table cells hold figures
people select and copy (section 10 asks). The "•••" shows on hover, focus-within, while open and on
touch. Light row lines (`--row-divider`, D-70). Group rows are 44 (Δ-60), sticky under the header
outside virtual mode, with a fold button, the count and the sums of `aggregate` columns.

Sticky: the header, on the surface's own fill so the bare canvas shows no strip (wave 1 issue 3);
leading columns with `meta.sticky: "start"` (offsets from the column widths; replaces ops-table's
hand-made CSS, the wave 1 held item).

Keyboard: native. Tab walks the controls (check, title, cell pickers, "•••"); Space ticks;
Shift+click or Shift+Space on a check sets the range; Escape clears the ticks when no popup is open.
No J and K and no Ctrl+A in tables until wave 5's edit grid (planner's reading). A ticked row shows
the check and `data-state="selected"`; `aria-selected` is not valid on a plain table row.

Virtual rows, on a fine pointer from md, past `virtualizeAt`:

- `useVirtualizer` on the Table's scroll region. Rendered rows sit between two spacer rows (`<tr
  aria-hidden="true"><td colSpan>` holding the hidden height), so the table keeps native semantics,
  the sticky header and the sticky columns. `table-layout: fixed` with column widths, so columns do
  not move as rows change.
- `aria-rowcount` on the table (rows plus the header) and `aria-rowindex` on each row.
- Heights measured (`measureElement`), the estimate read from `--row-height`, so 36 and 44 both work
  and a density change measures again. Overscan 10. The row holding focus is always rendered
  (`rangeExtractor`), so Tab and a screen reader keep their place.
- Limits, written in DESIGN.md: find in page and print see rendered rows only (export is the
  product's); cells do not wrap; the sticky group row does not follow in virtual mode; ranges and
  "select all" act on the data, not on rendered rows; under md or on a coarse pointer the phone list
  pages instead.
- Measured in slice 2 and written in D-89: the first render of 10,000 rows, the rendered row count,
  and long tasks during a scripted 2 second scroll (Chromium, 1440).

`ResponsiveCollection` gains `mount="one"`: after hydration it mounts only the tree that fits
(`useSyncExternalStore` on `(min-width: 768px)`; the server snapshot renders both, so no hydration
mismatch). DataTable passes it, so 10,000 rows are never built twice. The default stays "both" in
v4.2.0 (planner's reading: no consumer's behaviour changes).

Under 768px: the `mobile` render, stacked ListRows (title, then status box and due), 25 a page,
Pagination in the phone form.

### 3.6 Filter bar, chips and the address (spec 12, D-90)

`registry/new-york/ui/filter-bar.tsx` (`FilterBar`, `FilterChip`, `AddFilter`), not in `core`; the
model and the address in `view-state.ts`.

Model: `FilterField { id, label, kind: "enum" | "person", options, param, icon }` and
`FilterValue { field, op: "is" | "is-not", values }`. Dates are enum presets ("Overdue", "Due this
week").

Chip: 32 high (44 on touch), 6px outer corners; segments with 8 inline padding and a 1px gap that
shows the surface between them (no new token; planner's reading). Segments: field (text, not a
control); operator (a Menu: "is", "is not"); value (a Picker, `chip` trigger, `multiple`: "In
production" or "2 statuses"); remove (IconButton "Remove Status filter"). Fill `--secondary`, with
`--secondary-hover` and `--secondary-pressed` per segment (the muted fill has no hover step in
dark, roadmap 2.2). No accent.

Bar: with no filter set, "+ Filter" (ghost, F) sits in the toolbar and no bar shows. With one set, a
44 view bar holds the chips, "+ Filter" and "Clear" (ghost). "+ Filter" opens a Menu of the fields
not yet set; choosing one opens its value Picker at once. Changes apply at once and the result count
is announced politely ("12 jobs").

Under 768px: "Filters (3)" in the toolbar opens a bottom Drawer: one row per filter (its label, a
`field` Picker, remove), "+ Add filter", then the display options section (3.7); changes apply live;
"Clear" and "Done" in the footer. Amends Δ-107 (a sheet below lg): from 768px the chips fit in the
view bar.

The address: the bar writes only its own params, each name configurable, and leaves the others
alone.

| State | Param |
|---|---|
| is, is not | `status=hold,production`, `status=!done` |
| search | `q=caps` |
| sort | `sort=due`, `sort=-due` |
| group | `group=status` |
| columns | `cols=code,client` (only when they differ from the view) |
| view | `view=mine` (3.7) |
| page | `pg=3` in the showcase, whose `page` param routes its pages |

Filter, search, sort and display changes replace the history entry; a view switch pushes one
(planner's reading: Back leaves a filter, it does not undo it; a view is a place). Back and Forward
read the state again. `AddressAdapter { read(): URLSearchParams; write(params, mode: "replace" |
"push"): void; subscribe(onChange): () => void }`; the default `browserAddress()` uses `location`,
`history` and `popstate`. README gives a Next.js App Router adapter (`useSearchParams`,
`router.replace(url, { scroll: false })`).

Search: the React `Search` twin of `ud-search` (W3-19) is the bar's text field: a leading icon, a
clear button, Escape clears.

### 3.7 Saved views and display options (spec 12, D-91)

Pure UI. Storage is the product's:

```ts
type ViewState = { filters: FilterValue[]; q?: string; sort?: { id: string; desc: boolean }; group?: string; columns?: string[]; options?: Record<string, boolean> }
type SavedView = { id: string; name: string; scope: "personal" | "shared" | "built-in"; state: ViewState }
interface ViewStore {
  list(): Promise<SavedView[]>
  save(view: SavedView): Promise<SavedView>
  remove(id: string): Promise<void>
  canSaveShared?: boolean
}
```

- `useViewState({ fields, store, builtIn, address, defaults })` returns the working state (from the
  address), the active view (`view=`, else the default), `dirty` (working differs from saved, after
  normalising: values sorted, the default sort dropped), and `select`, `save`, `saveAsNew(name)`,
  `discard`, `rename`, `duplicate`, `remove`, `setDefault`. Unsaved changes of a view are kept in
  memory for the page's life when you switch away and back (planner's reading).
- `createLocalViewStore(key)`: localStorage, for the showcase and products without a server. A
  failed save shows an error toast and keeps the view dirty.
- `ViewTabs` (`saved-views.tsx`, not in `core`): link tabs (3.8) in a `nav` named "Views", each an
  `<a href="?view=id">`, `aria-current="page"` on the active one, so a middle click opens a view in a
  new tab. A dirty view shows a 6px dot after its name with hidden text "unsaved changes"
  ("modifications non enregistrées"), and one ghost "Save view" shows in the view bar. A ghost "•••"
  after the tabs acts on the active view: Save for everyone (only with `canSaveShared`), Save as new
  view, Discard changes, then Rename, Duplicate, Set as default, then Delete (ConfirmDialog).
  Built-in views are only saved as new. "+" (IconButton "New view") opens a Popover with a name
  field. Views past the width go into a "More (3)" Menu (cut line: sideways scroll).
- `DisplayOptions` (`display-options.tsx`, not in `core`): a ghost "Display" button (sliders icon,
  Shift+V) opens a 320 Popover: Group by and Sort by as NativeSelect rows (no popup inside the
  popup) with a "Descending" toggle; the page's switches ("Show completed jobs"); visible properties
  as a ToggleGroup where the page has hideable columns; "Reset" (ghost, back to the view's saved
  display) and "Set as default" (secondary, saves the display part of the view). Layout (list or
  table) as a segmented ChoiceGroup only where a page offers both. No density (Q7 made it
  app-wide). Under 768px it is a section of the Filters drawer.

### 3.8 Tabs, link tabs, Segmented, ToggleGroup (specs 12 and 17, D-92, D-93)

- `TabsList variant="underline"` on Radix Tabs (Tabs stays on Radix until v5.0.0, D-76): bar 44
  with a hairline at its foot; items 32 (44 on touch), 14/20 at 500, inline padding 12; the current
  tab has a 2px `--interactive-selected-border` bar and a 600 label whose width is reserved (a hidden
  bold copy from `data-text`), so nothing shifts. Hover and pressed tones on the item, 6px corners.
  Never the accent. Left and Right move and activate (Radix's automatic mode). Disabled tabs use the
  disabled roles. Overflow scrolls sideways and keeps the current tab in view. The prop's default
  stays `track` in v4.2.0, so no consumer's tabs change on re-add; DESIGN.md says tabs that switch
  sections of a page or record use `underline` (section 10).
- `LinkTabs` (`link-tabs.tsx`, `core`): the underline look as a `nav` of links, `aria-current="page"`
  on the current one, each link a Tab stop. Static `ud-link-tabs`.
- `ChoiceGroup variant="segmented"` (amends D-49, as D-59 did): a track on `--muted` (the surface's
  field fill in a card in the panel, wave 1 issue 1), 6px corners, 1px border; segments 32 / 44,
  inline padding 12; segment hover and pressed on the secondary ladder (the muted fill has none in
  dark); the chosen segment is a knob inset 4 with `--card` fill, `--interactive-selected-border`
  edge and a 600 label (the second cue if the edge is under 3:1). No slide in v4.2.0 (planner's
  reading: the static twin cannot slide without measuring, and the twins match). ChoiceGroup's keys
  stay: one Tab stop, the arrows move and choose, Home and End. Static: `ud-choice-group
  data-variant="segmented"` on the existing `choice-group-core.ts` and its `ud-static.js` module.
- `ToggleGroup` (`toggle-group.tsx`, Base UI ToggleGroup and Toggle, not in `core`): several choices,
  `aria-pressed` buttons, roving focus, chosen as the selected fill plus a check icon, 32 / 44.
  Static `ud-toggle-group`: native checkboxes drawn as the same toggles, no script (planner's
  reading).

### 3.9 Command menu (spec 14, D-94)

Base UI Autocomplete (`inline`, `autoHighlight="always"`, the "Command palette" pattern in the
installed 1.9.0 docs) inside the registry `Dialog`; `registry/new-york/ui/command-menu.tsx`, not in
`core`. Planner's reading, departing from roadmap 3.1's cmdk: cmdk is dormant (`foundations.md`
section 3) and Autocomplete shares its engine with the Combobox wave 2 ships, so the marginal cost
is small (W3-01 measures it). Fallback: cmdk 1.1.1, if Autocomplete fails W3-32's checks (the active
option by `aria-activedescendant` inside the Radix Dialog, groups, the focus trap, WebKit); slice 5
then installs it and records its cost and why.

The data model, in `command-core.ts` (no React):

```ts
type CommandItem = {
  id: string
  label: string
  group: string            // "recent" | "context" | "goto" | "create" | a product's group
  icon?: Icon
  description?: string     // the muted second text
  keywords?: string[]      // codes, words in the other language
  shortcut?: string[]      // drawn with Kbd
  href?: string            // navigation
  run?: (ctx: { close(): void }) => void | Promise<void>
  disabled?: string        // the reason, shown as the description
  children?: () => CommandItem[] | Promise<CommandItem[]>   // a sub-list: "Change status…"
}
type CommandGroup = { id: string; label: string; order: number }
type CommandContext = { label: string; items: CommandItem[] }   // "J-2418", "3 jobs"
type RecentStore = { read(): string[]; write(ids: string[]): void }
type CommandSource = { group: string; search(query: string, signal: AbortSignal): Promise<CommandItem[]> }
```

- `CommandMenuProvider`, once at the app root: the open state, the Ctrl or Cmd+K listener, the items
  mounted screens register (`useCommands(items, deps)`), the context (`useCommandContext`: the queue
  sets the highlighted or ticked jobs), the sources, and Recent (the last 5 ids run; `RecentStore`
  defaults to `localStorage["ud-command-recent"]`; only ids still registered show).
  `useCommandMenu()` opens it from a toolbar button.
- Groups, in order: Recent (empty query only), Actions for the context (a chip in the input shows
  it; Backspace on an empty input drops it), Go to, Create, then product groups by `order`. Empty
  groups hide. At most 50 rows.
- Filter: Base UI's `useFilter` with `Intl.Collator` sensitivity `base` (accents and case ignored);
  a word-start match ranks above a substring, the label above keywords. Sources run on each change
  after 150ms with an `AbortController`; a "Searching…" row while they wait; on failure a row
  "Search failed. Retry".
- Keys: Ctrl or Cmd+K toggles from anywhere, a field included; it is never reused for an in-page
  filter. Up and Down move and wrap. Enter runs (an `href` navigates) and closes, unless the item has
  `children`, which opens its sub-list. Escape leaves a sub-list, then closes. Tab stays on the
  input (the Dialog traps it). On close, focus returns to the opener, or after navigation to the new
  page's heading.
- ARIA: the input is the `combobox`, with `aria-activedescendant`; groups are `role="group"`
  labelled by their heading; options `role="option"`; a polite count ("12 results"); the Dialog is
  named "Command menu".
- Layout: a modal in the top third, `min(720px, 100vw - 32px)` wide, the list at most `min(480px,
  70svh)`; input 48 at 16/24; rows 40 (44 on touch) with icon 16, label, muted description, Kbd at
  the end; the active row in the popup hover tone, never the accent; opens on `standard`, closes on
  `fast`. Full screen under 768px.

### 3.10 Static twins (within D-83, no new script)

- `ud-list-rows`, `ud-list-row`, `ud-list-row-check`, `ud-list-row-title` (the stretched link and
  the inner ring), `ud-list-row-meta`, `ud-list-row-controls`, `ud-list-group` (a `<details open>`
  whose `<summary>` folds it). A ticked row is drawn by `:has(.ud-list-row-check :checked)`, so
  native checkboxes tick it with no script. No range, no bulk bar, no J and K: a script would be a
  new D-83 module, and none is added (planner's reading).
- `ud-filter-chip` with `-field`, `-op`, `-value` and `-remove`: links or buttons the page wires.
  UDesign Pages' facets are links that drop their param.
- `ud-link-tabs`: links with `aria-current="page"`.
- `ud-toggle-group` and `ud-toggle`: native checkboxes.
- `ud-choice-group[data-variant="segmented"]`: the existing module.
- `ud-empty-state`, `ud-progress`, `ud-pagination`, `ud-search`: kept in step with their React
  twins.

Each pressable class joins `PRESSED_CLASSES` in `bin/rules.mjs`. Each class gets its MIRROR line in
`tests/component-css.test.mjs`, or moves from `STATIC_PATTERNS` to MIRROR when its React twin lands
(and from `STATIC_ONLY` to the registry list in `tests/workbench/coverage.test.ts`). Each gets a
section in `examples/static-catalog.html`.

### 3.11 Empty, Progress, Pagination, Steps, Disclosure (spec 22, D-95)

- `EmptyState`: no dashed outline and no sunken fill in operations; `cause`: `no-results` ("Clear
  filters", secondary), `nothing-yet` (the create action, which may be the screen's one accent),
  `error` ("Retry", secondary); an icon per cause; at most one action; in operations the title takes
  the body-strong style, not the display font. `ud-empty-state` in step.
- `Progress` (`progress.tsx`, `core`): `role="progressbar"`, `value`, `max`, `label`, `valueText`
  ("3 of 5 steps"), indeterminate without `value`; no Base UI; fill against track at 3:1. The twin of
  `ud-progress`.
- `Pagination` (`pagination.tsx`, `core`): `page`, `pageCount`, `onPageChange` or `href(page)`. From
  768px: Previous, numbers with ellipses (1 … 4 5 6 … 12), Next; the current page in ink on the
  selected role, `aria-current="page"`. Under 768px one line, Kaleb's answer: "Previous · Page 5 of
  12 · Next" ("Précédent", "Page 5 sur 12", "Suivant"). Controls 32 / 44; at either end the arrow
  is `aria-disabled`; a `nav` named "Pagination". The same markup as `ud-pagination`.
- `Search` (3.6), `Steps` (an `<ol>`, `aria-current="step"`) and `Disclosure` (`<details>` with the
  press and the ring) close D-74's list. Steps and Disclosure are first on slice 5's cut line; if
  cut, they move to wave 4 and DESIGN.md's "come in wave 3" line says so.

---

## 4. Where each part shows

Every new component gets a workbench page (`?component=<name>&quadrants=1`): its variants; sizes (32
mouse, 44 touch and 375, rows at 44 and at 36 compact, the frame setting `data-density` itself since
framed examples do not inherit it, wave 1 issue 4); every state (rest, hover, pressed,
focus-visible, highlighted, open, ticked, indeterminate, disabled, loading, empty, error, dirty);
both profiles; both themes; its surfaces (canvas, the panel, a card in the panel, a Dialog, a Sheet,
a Drawer) in `FramedExample` frames; fr and en words.

| Screen | What wave 3 puts there |
|---|---|
| `ops-queue` | ListRows of the show-less row (title, due or Overdue, status box, owner); status and owner as in-row Pickers that work in place; a click anywhere else opens the peek; J and K; ticks and Shift+click ranges; the floating bulk bar (Move, Assign, "•••" with Archive and Delete) with the 8s Undo toast; the filter bar (Status and Method chips, "+ Filter", Clear); saved views (All jobs, Mine, Overdue, one saved personal view); Display (group, sort, Show completed); Search; Ctrl+K with "Actions for J-2418". At 375: rows stack, "Filters (n)" opens the Drawer, the bulk bar floats above the toasts |
| `ops-table` | DataTable: sorting, light row lines, the compact default (Δ-106), sticky header and first columns, groups with counts and sums, checks with the bar placement (Δ-101), cell Pickers, "•••"; Display with visible columns; filter bar and views; `&rows=10000` turns on virtual rows; Pagination under the table. At 375: stacked rows, 25 a page, "Previous · Page 1 of 2 · Next" |
| `ops-record` | Overview, Files and History as underline Tabs; an upload in the Files tab with Progress; History's EmptyState by cause |
| `task` | Mine, Jules and Everyone as a segmented ChoiceGroup in the toolbar (`ScopeSwitch` goes); task rows on ListRow with TaskCheck as the Tab stop |
| every ops page | the command menu on Ctrl or Cmd+K: Go to (each showcase page), Create (New job: an info toast, no form), Recent |
| `examples/static-catalog.html` | each static twin in a section |
| `showcase/static-admin.html` (cut line) | a static admin list: link tabs, chips, rows with native ticks, segmented, pagination; `dist/` files only |

---

## 5. Items

Each item: size; what changes; files; the record; the test; where Kaleb sees it. Pages are
`?page=<page>&design=operations&theme=light|dark&viewport=desktop|mobile` or
`?component=<name>&quadrants=1`. "Section" points to this plan. Each new registry item adds its
`registry.json` entry, its workbench spec, its coverage entry, its MIRROR line, and its DESIGN.md
and README.md item lines; core membership as section 3 says, checked by `scripts/test-registry.mjs`.

### Slice 1: ListRow, selection, keys, bulk bar, the queue

- **W3-01 · Install TanStack Table 9 and Virtual 3; the cost.** S. Section 2.1. Files:
  `package.json`, `package-lock.json`, `scripts/test-registry.mjs`. Record: D-89 and D-94 (numbers).
  Test: test-registry; `npm run test:registry-install`.
- **W3-02 · Records skeleton.** M. Section 6. Files: `docs/v2/DECISIONS.md` (round 29, D-86 to D-95
  and the derived entries, all `PROPOSED`), `CHANGELOG.md` (`## Unreleased: v4.2.0` above v4.1.0,
  six headings). Test: `scripts/design-utils.mjs` em dash check; `scripts/release-utils.mjs` still
  parses the file.
- **W3-03 · `selection-core.ts` and `use-selection.ts`.** M. Section 3.2. Files: both, in
  `registry/new-york/ui/`; `registry.json`; coverage `HOOKS`. Record: D-87. Test:
  `tests/components/selection-core.test.ts` (toggle, anchor, range both ways, range after a filter,
  all with except, count, paging, clear on filter).
- **W3-04 · `use-shortcut.ts`, the keyboard map, `singleKeys`.** M. Section 3.3. Files:
  `use-shortcut.ts`, `use-appearance.ts`, `examples/appearance-settings.tsx`, `registry.json`,
  coverage `HOOKS`. Record: D-88. Test: `tests/components/use-shortcut.test.tsx` (each guard: field,
  modifiers, IME, open dialog, off switch; `preventDefault`); the Appearance example's test.
- **W3-05 · ListRow and `ud-list-row`.** L. Section 3.1, 3.10. Files: `list-row.tsx`,
  `css/components.css`, `registry.json`, `showcase/src/workbench/specs/list-row.tsx`,
  `tests/component-css.test.mjs`, `bin/rules.mjs` (`PRESSED_CLASSES`), `tests/checker.test.mjs`,
  `tests/contrast.test.mjs` (hover, pressed, highlight ring and ticked fill against the canvas and the
  panel, text and muted text on each), `examples/static-catalog.html`. Record: D-86, derived (inner
  ring, open row tone). Test: `tests/components/list-row.test.tsx` (name, description, a control
  press never opens, roving, groups); the workbench matrix (new `list-row-matrix`); static catalog.
  Shows on: `?component=list-row`.
- **W3-06 · BulkBar.** M. Section 3.4. Files: `bulk-bar.tsx`, `registry.json`, its spec, MIRROR (a
  reason: selection needs script). Record: D-87. Test: vitest (count, select all across pages,
  overflow, focus return); e2e in W3-07. Shows on: `?component=bulk-bar`.
- **W3-07 · The queue on ListRow.** M. Section 4. Files: `showcase/src/pages/ops/OpsQueue.tsx`,
  `ops-queue.css` (the `.oq-row` rules go), `queue-data.ts` only if a field is missing. Status and
  owner as `ghost` Pickers in the row; bulk Move, Assign, Archive with the toast; Delete through
  ConfirmDialog. Record: derived (queue rows; closes wave 2's "queue-row pickers wait for ListRow").
  Test: `tests/e2e/list-row.spec.ts` (click opens, a picker works without opening, J and K, X,
  Shift+click range, Ctrl+click, Escape order, bulk Move then Undo, Ctrl+Z after the toast, the
  ring's box inside the row, single keys off, 375 stacking and the bar above the toast); axe.
  Shows on: `?page=ops-queue`.
- **W3-08 · Rule wording.** S. AGENTS.md rule 2, DESIGN.md's "Pressable" line, the `div-onclick`
  message in `bin/rules.mjs` and `docs/checker-rules.md` name ListRow. Record: D-86. Test:
  `tests/checker.test.mjs`, the em dash check.

### Slice 2: DataTable, virtual rows, Pagination, the table

- **W3-09 · DataTable.** L. Section 3.5. Files: `data-table.tsx`, `table.tsx` (sticky leading
  columns from meta, the header on the surface's fill, `aria-rowcount` and `aria-rowindex` slots),
  `registry.json`, `showcase/src/workbench/specs/data-table.tsx`, MIRROR (`ud-table` is its twin;
  sorting and virtual rows need script). Record: D-89, derived (sticky columns, header fill). Test:
  `tests/components/data-table.test.tsx` (sort, visibility, groups and sums, checks from
  `useSelection`, empty by cause, skeleton). Shows on: `?component=data-table`.
- **W3-10 · Virtual rows.** M. Section 3.5. Files: `data-table.tsx`. Record: D-89 (limits). Test: in
  W3-13.
- **W3-11 · `ResponsiveCollection mount="one"`.** S. Section 3.5. Files: `responsive-collection.tsx`,
  its spec. Record: derived. Test: vitest with a `matchMedia` mock (one tree after hydration, both on
  the server snapshot).
- **W3-12 · Pagination.** M. Section 3.11. Files: `pagination.tsx`, `registry.json`, the existing
  `showcase/src/workbench/specs/pagination.tsx` gains React cells, `ud-pagination` only if the twins
  differ, MIRROR (moves from `STATIC_PATTERNS`), coverage (from `STATIC_ONLY`),
  `tests/contrast.test.mjs` (the current page on the selected role). Record: D-95. Test:
  `tests/components/pagination.test.tsx` (pages and ellipses, the phone line in fr and en, links or
  buttons, ends `aria-disabled`). Shows on: `?component=pagination`.
- **W3-13 · ops-table on DataTable.** M. Section 4. Files: `OpsTable.tsx` (the hand-made sticky
  `tableClass`, `SortHead` and `GroupToggle` go), `table-data.ts` (`makeJobs(n, seed)`, a seeded
  generator that reuses the names already in the file and invents no client), `&rows=10000`. Record:
  derived. Test: `tests/e2e/data-table.spec.ts` (sort; groups; the compact default at 36 with no
  stored choice and 44 when the person chose regular; sticky header and column while scrolling both
  ways; at 10,000 rows fewer than 80 rendered `tbody tr`, the last row reachable with
  `aria-rowindex` 10001, focus kept while scrolling, Tab through 30 rows; 375 stacked rows and the
  phone pagination). Shows on: `?page=ops-table`, `?page=ops-table&rows=10000`.
- **W3-14 · The 10,000-row measurement.** S. Section 3.5. Files: the spec in W3-13 logs the numbers
  to the slice's scratch folder. Record: D-89 (the numbers, a loose gate: first render under 1,000ms
  on this PC; the row count is the hard gate).
- **W3-15 · ListRows virtual mode.** S. Section 3.1. Files: `list-row.tsx`. Record: D-89. Test:
  vitest (`aria-setsize`, the highlighted row kept rendered). First on this slice's cut line.

### Slice 3: filter bar, chips, the address, Search, Tabs

- **W3-16 · `view-state.ts`: the filter model and the address.** M. Section 3.6. Files:
  `view-state.ts`, `registry.json`. Record: D-90. Test: `tests/components/view-state.test.ts` (parse
  and write each param, own params only, unknown params kept, replace versus push, Back and Forward
  with the default adapter).
- **W3-17 · FilterChip and `ud-filter-chip`.** M. Section 3.6, 3.10. Files: `filter-bar.tsx`,
  `css/components.css`, its spec (`filter-chip`), `PRESSED_CLASSES`, MIRROR, `tests/contrast.test.mjs`
  (text and muted text on `--secondary` and its hover and pressed steps, both profiles and themes),
  `examples/static-catalog.html`. Record: D-90, derived (static twin). Test: vitest (segments, names,
  remove); new `filter-chip-matrix`. Shows on: `?component=filter-chip`.
- **W3-18 · FilterBar, "+ Filter", the phone Drawer.** M. Section 3.6. Files: `filter-bar.tsx`, its
  spec (`filter-bar`). Record: D-90. Test: vitest (add, change, remove, clear, F, the announced
  count). Shows on: `?component=filter-bar`.
- **W3-19 · Search.** S. Section 3.6, 3.11. Files: `search.tsx`, the existing spec gains React
  cells, MIRROR and coverage moves, `ud-search` only if the twins differ. Record: D-95. Test: vitest
  (clear, Escape).
- **W3-20 · The queue and the table get the bar.** M. Section 4. Files: `OpsQueue.tsx`,
  `OpsTable.tsx` (Status and Method as chips; the toolbar Pickers, the "Filters" sheet and the
  hand-made searches go; the address adapter with `pg`). Record: derived (Method chip; amends Δ-107).
  Test: `tests/e2e/filters-and-views.spec.ts` (chips, operator, address round trip, reload keeps the
  state, Back, 375 Drawer). Shows on: `?page=ops-queue`, `?page=ops-table`.
- **W3-21 · Underline Tabs.** M. Section 3.8. Files: `tabs.tsx`, `showcase/src/workbench/specs/tabs.tsx`,
  `tests/contrast.test.mjs` (muted label on canvas, panel and card; the 2px bar against them at
  3:1). Record: D-92. Test: `tabs-matrix` gains the underline rows; e2e (no width shift on select,
  Left and Right). Shows on: `?component=tabs`.
- **W3-22 · LinkTabs and `ud-link-tabs`.** S. Section 3.8, 3.10. Files: `link-tabs.tsx`,
  `css/components.css`, its spec, `PRESSED_CLASSES`, MIRROR, `examples/static-catalog.html`. Record:
  D-92. Test: vitest (`aria-current`). Shows on: `?component=link-tabs`.
- **W3-23 · The record's tabs.** S. Files: `OpsRecord.tsx` (Overview, Files, History on
  `variant="underline"`). Record: D-92. Test: `pages.spec.ts`. Shows on: `?page=ops-record`.

### Slice 4: ToggleGroup, Segmented, saved views, display options

- **W3-24 · ToggleGroup and `ud-toggle-group`.** M. Section 3.8, 3.10. Files: `toggle-group.tsx`,
  `css/components.css`, its spec, `PRESSED_CLASSES`, MIRROR, `examples/static-catalog.html`. Record:
  D-93. Test: vitest (`aria-pressed`, roving); new `toggle-group-matrix`. Shows on:
  `?component=toggle-group`.
- **W3-25 · Segmented ChoiceGroup.** M. Section 3.8. Files: `choice-group.tsx`,
  `choice-group-core.ts` if the core needs the variant, `css/components.css`, `js/static/choice-group.ts`
  only if needed, the choice-group spec, `tests/contrast.test.mjs` (labels on the track and on the
  secondary steps, the knob edge against the track). Record: D-93 (amends D-49). Test:
  `choice-group-matrix` gains the segmented rows; the static batch 2 specs in Firefox and WebKit for
  the segmented static form. Shows on: `?component=choice-group`.
- **W3-26 · `useViewState`, `ViewStore`, `createLocalViewStore`.** M. Section 3.7. Files:
  `view-state.ts`, `use-view-state.ts`, `registry.json`, coverage `HOOKS`. Record: D-91. Test:
  `tests/components/view-state.test.ts` gains dirty, normalise, save, save as new, discard, built-in
  views, kept drafts, a failing store.
- **W3-27 · ViewTabs.** M. Section 3.7. Files: `saved-views.tsx`, its spec. Record: D-91. Test:
  vitest (the dot and its hidden text, the view menu, delete confirms). Shows on:
  `?component=saved-views`.
- **W3-28 · DisplayOptions.** M. Section 3.7. Files: `display-options.tsx`, its spec. Record: D-91.
  Test: vitest (Shift+V, Reset, Set as default, columns written). Shows on:
  `?component=display-options`.
- **W3-29 · The queue and the table get views and Display.** M. Section 4. Files: `OpsQueue.tsx`,
  `OpsTable.tsx` (the `ViewControls` and its NativeSelect go into Display). Record: derived. Test:
  `filters-and-views.spec.ts` gains a saved view (change, dot, save, discard, reload), columns hidden
  from Display, the Drawer's display section at 375. Shows on: `?page=ops-queue`, `?page=ops-table`.

### Slice 5: command menu, EmptyState, Progress, the task page, hardening

- **W3-30 · `command-core.ts`.** M. Section 3.9. Files: `command-core.ts`, `registry.json`. Record:
  D-94. Test: `tests/components/command-core.test.ts` (accents and case, rank, recent, sources
  aborted).
- **W3-31 · CommandMenu and its provider.** M. Section 3.9. Files: `command-menu.tsx`,
  `registry.json`, its spec, MIRROR (a reason). Record: D-94 (the cost). Test: vitest (groups and
  order, sub-list, Backspace drops the context, Escape order, focus return). Shows on:
  `?component=command-menu`.
- **W3-32 · The command menu on the ops pages; nesting checks.** M. Files: a shared
  `showcase/src/pages/ops/commands.tsx`, the ops pages register their items, the
  `overlay-nesting` fixture gains the widget. Record: D-94. Test: `tests/e2e/command-menu.spec.ts`
  (Ctrl+K from a field, run an action with the undo toast, Go to, 375 full screen) and the nesting
  checks in Chromium, Firefox and WebKit. Shows on: any ops page, Ctrl+K.
- **W3-33 · EmptyState by cause.** S. Section 3.11. Files: `empty-state.tsx`, `ud-empty-state`, its
  spec, the pages' empty states. Record: D-95. Test: vitest (one action at most, cause words).
  Shows on: `?component=empty-state`; the queue with no results.
- **W3-34 · Progress.** S. Section 3.11. Files: `progress.tsx`, the existing spec gains React cells,
  MIRROR and coverage moves, `ud-progress` only if the twins differ, `OpsRecord.tsx` (the upload),
  `tests/contrast.test.mjs` (fill against track). Record: D-95. Test: vitest (values, indeterminate).
  Shows on: `?component=progress`; `?page=ops-record`, Files.
- **W3-35 · The task page.** M. Files: `showcase/src/pages/task-tool/*` (rows on ListRow with
  `tabStop="check"`; `ScopeSwitch` becomes a segmented ChoiceGroup), DESIGN.md task rule 9. Record:
  derived (D-65 rule 9 as a ListRow setting). Test: the existing task specs pass unchanged in
  behaviour; `pages.spec.ts`. Shows on: `?page=task`.
- **W3-36 · Redo.** S. Section 3.3. Files: `undo-core.ts`, `js/static/toast.ts`. Record: D-88
  (amends D-77's "no redo"). Test: vitest (redo after undo, a new change clears redo, fields skip).
  First on this slice's cut line.
- **W3-37 · Steps and Disclosure.** S. Section 3.11. Files: `steps.tsx`, `disclosure.tsx`, their
  specs, MIRROR and coverage moves. Record: D-95. Test: vitest. Second on the cut line.
- **W3-38 · Static page and helpers.** S. Files: `showcase/static-admin.html`, `py/udstatic/`
  (`list_row()`, `link_tabs()`, `pagination()`), `tests/static-catalog.spec.ts` or a new static spec.
  Record: derived (static twins). Third on the cut line.
- **W3-39 · Hardening and approval.** M. The 375 sweep of every screen in section 4; forced colours
  for the ring, the ticked bar, the knob and the chips; axe on every new page; Firefox and WebKit on
  the list, table and filter specs; DESIGN.md, README.md and the records finished; `wave-3-approval.md`
  from section 9. Record: derived (tests). Test: `E2E_WORKERS=4 npm run validate`.

---

## 6. Records

### 6.1 `docs/v2/DECISIONS.md`, round 29

Round 29 opens "wave 3, lists and tables". D-86 to D-95 below if round 28 still ends at D-85 when
slice 1 starts; otherwise shift every number and write the mapping as the round's first line.
Derived entries take the file's last "The next derived ID is" line (Δ-140 today) in the order of
this list. Every entry `PROPOSED`, Kaleb's words where they exist, "lead's reading" or "planner's
reading" where interpreted. Never `APPROVED`.

- **D-86 · ListRow: the title opens, controls work.** Kaleb, Q2: "Title opens, controls work
  (Recommended)". The stretched title, the controls on top, one Tab stop, the highlight apart from
  the ticks. Amends AGENTS.md rule 2 and DESIGN.md's "Pressable" line; generalises D-65 departure 9
  (task rule 9 becomes `tabStop="check"`).
- **D-87 · One selection model and the bulk bar.** Kaleb, Q3: "Apply now, 8s Annuler toast
  (Recommended)" for bulk actions; deletes, invoices and money confirm first. Section 3.2 and 3.4.
- **D-88 · The keyboard map and the off switch for single keys.** WCAG 2.1.4; `singleKeys` in the
  Appearance setting (planner's reading of where the switch lives); Space ticks (planner's reading);
  redo, amending D-77.
- **D-89 · DataTable on TanStack Table 9 and TanStack Virtual 3.** The pin, the cost, not in `core`,
  the virtual limits and the measured numbers; rows open from the title cell (planner's reading);
  `ResponsiveCollection mount="one"`.
- **D-90 · Filter bar, chips, and view state in the address.** The params, replace versus push, the
  adapter. Amends Δ-107.
- **D-91 · Saved views and display options, stored by the product.** `ViewStore`, built-in views,
  no density in display options (Q7).
- **D-92 · Underline Tabs and link tabs.** Tabs stays on Radix (D-76); the default stays `track` in
  v4.2.0.
- **D-93 · Segmented ChoiceGroup and ToggleGroup.** Amends D-49, as D-59 did; no slide (planner's
  reading); ToggleGroup on Base UI (D-76).
- **D-94 · The command menu.** On Base UI Autocomplete, departing from roadmap 3.1's cmdk (planner's
  reading); Ctrl or Cmd+K is reserved; the data model; the cost.
- **D-95 · EmptyState, Progress, Pagination, Search, Steps and Disclosure in React.** The twins D-74
  promised; Kaleb's phone pagination: "Previous, Page 5 of 12, Next (Recommended)"; EmptyState by
  cause without the dashed outline.
- Derived entries, in order: ListRow's ring drawn inside (the wave 1 skeptic's clipped ring); the
  open row keeps the hover tone and the selected fill means ticked; the bulk bar's placements and
  `--toaster-inset-bottom`; queue rows on ListRow with in-row pickers (closes wave 2's "queue-row
  pickers wait for wave 3's ListRow"); ops-table on DataTable (sticky leading columns from meta,
  closing the wave 1 held item; the header on the surface's fill, wave 1 issue 3; `makeJobs` and
  `&rows=10000`); the Method filter as a chip and filters in a Drawer under 768px; static twins
  (`ud-list-row` family, `ud-filter-chip`, `ud-link-tabs`, `ud-toggle-group`, segmented
  `ud-choice-group`, `PRESSED_CLASSES`); task rows on ListRow; Steps and Disclosure built or moved to
  wave 4; tests and forced colours.

### 6.2 `CHANGELOG.md`

A new `## Unreleased: v4.2.0` above `## Unreleased: v4.1.0` (v4.1.0, v4.0.0 and v3.10.0 kept), with
an intro naming round 29 and the slices, then `### Additive`, `### Fixed`, `### For GlobalVision`,
`### For Boutique`, `### For UDesign Pages`, `### For Shop Floor`. Each line names its D, derived
entry or W3 id. No Breaking heading: nothing in wave 3 breaks an API (Tabs' default and
`ResponsiveCollection`'s default stay; planner's reading). `scripts/release-utils.mjs` reads only
`# Changelog` and `## <version> (` headings, so the `Unreleased:` heading is safe; the em dash check
runs on the file.

### 6.3 Docs

DESIGN.md: a new "Lists and rows" (3.1 to 3.4), "Keyboard" (3.3), DataTable and its virtual limits
in the table section (3.5), "Filters and views" (3.6, 3.7), tabs (3.8), segmented and ToggleGroup in
"Choosing one of a few", "Command menu" (3.9), the EmptyState, Progress and Pagination lines, the new
static classes in "Static pages", the registry list (in `core`: `list-row`, `link-tabs`,
`pagination`, `progress`, `search`; not in `core`: `bulk-bar`, `data-table`, `filter-bar`,
`saved-views`, `display-options`, `toggle-group`, `command-menu`), task rule 9, the "Pressable" line.
AGENTS.md: rule 2. README.md: the items, a Next.js `AddressAdapter`, a `ViewStore` example, the
Appearance `singleKeys`. `docs/checker-rules.md`: the `div-onclick` wording. `roadmap.md` is the
lead's.

---

## 7. Consumer notes for v4.2.0

**GlobalVision:**

- Install `@tanstack/react-table` 9 and `@tanstack/react-virtual` 3. The leads tables (5 files on
  v8.21) move to v9 in the same change, or keep v8 under an npm alias
  (`"@tanstack/react-table-v8": "npm:@tanstack/react-table@^8.21.3"`) until they do. Do not build on
  v9's `useLegacyTable` shim, which is deprecated (`foundations.md` section 3).
- Add `list-row`, `bulk-bar`, `data-table`, `filter-bar`, `saved-views`, `display-options`,
  `link-tabs`, `toggle-group`, `command-menu`, `pagination`, `progress`, `search`; re-add `tabs`,
  `choice-group`, `empty-state`, `responsive-collection`, `table`, `toaster` (redo in `undo-core`)
  and `use-appearance`.
- The 6 table implementations move to DataTable one per change: leads first (already TanStack),
  XKEYSCORE, relation (643 lines), parcels, ECHELON's project table. The 21 plain tables stay on
  `table` unless they need sorting, ticks or long lists.
- The 8 filter bars move to FilterBar with one Next.js `AddressAdapter`. Filters stop living in
  cookies, session and component state: the address is their one home, and a remembered default is a
  saved view on a `ViewStore` over GlobalVision's own API.
- `intelligent-search-dialog.tsx` (519 lines, cmdk `CommandDialog` on Ctrl+K) becomes a
  `CommandSource` inside `CommandMenuProvider`; one owner of Ctrl+K per app. The stock `command.tsx`
  (cmdk) stays for its remaining users; `command-menu` has its own file name.
- `toggle-group` overwrites the stock shadcn file (10 files) with Base UI's API (`value` is an array,
  `multiple`): move the single-choice ones to `choice-group variant="segmented"` first, then the rest,
  in the same change.
- `progress` overwrites the stock shadcn file (3 users); `value` keeps working.
- Tabs that switch sections of a record take `variant="underline"`; the local sideways scroll fix is
  built in.
- The "Single-key shortcuts" switch joins the Appearance setting that replaces next-themes in the v4
  migration ("New Appearance setting (Recommended)").

**ECHELON** (inside GlobalVision): Kaleb said its UI will be rebuilt on the operations profile at
the end, so v4.2.0 asks nothing of it now. The rebuild's targets: the task row (about 970 lines)
becomes ListRow with TaskCheck (`tabStop="check"`) and its pickers as controls; the scope
ToggleGroup becomes a segmented ChoiceGroup; project tables become DataTable; list filters become a
FilterBar with saved views on an ECHELON `ViewStore`; boards wait for wave 5.

**Boutique:** People and KitGrid tables with their cards become DataTable with a `mobile` ListRow
render, and `useDesktopLayout` goes (`mount="one"` does its job); PagedList's "Afficher 100 de plus"
is `onLoadMore`; the per-row Radix Select (ruling R69) becomes a cell Picker; admin lists take
ListRow; empty lists take EmptyState by cause.

**UDesign Pages** (static, no new script): `.candidate-row` to `ud-list-row` (native ticks drawn by
`:has`); `.toggle-group` and `.unit-switch` to the segmented `ud-choice-group` (one choice) or
`ud-toggle-group` (several); `.chip` and `.style-pills` to `ud-filter-chip` (facets as links that
drop their param) or `ud-toggle`; `.pagination` to `ud-pagination`; `.empty-state` to
`ud-empty-state`; admin tabs to `ud-link-tabs`.

**Shop Floor:** rebuilt later by Kaleb's main account from a prompt; this repo documents what it
needs. Job lists (`.mrow`, `.row`, `.grp`) take `ud-list-row` and `ud-list-group` at regular
density with the touch sizes, 44 rows and controls (Kaleb: "operations keep regular density but its
for mobile so take that in context"); `.tabbar` takes `ud-link-tabs`; `.seg` the segmented
`ud-choice-group`; `.op-prog` `ud-progress`; `.jcard` stays until wave 4. Single keys do not matter
on touch. Nothing uses the floor density, which is gone.

### 7.1 Migration, in order

1. Bump the tag; install TanStack Table 9 and Virtual 3 (alias v8 if the leads tables wait); re-add
   the changed items.
2. Lists that tick rows: ListRow and the bulk bar (ECHELON waits for its rebuild).
3. Tables: DataTable, one table per change.
4. Filters: one `AddressAdapter`, then each filter bar; saved views where the product stores them.
5. Ctrl+K: the command menu with the old search as a source; then delete the old dialog.
6. Static pages: rows, chips, link tabs, segmented, pagination.

---

## 8. Slices

Five slices, run one after another; each builds on the last and leaves the build and the tests
green. Each about 45 to 90 minutes for one agent; past 90, stop at the cut line, write what is left
at the top of the slice's CHANGELOG lines as "Left for the next slice:", and hand over. Each static
twin lands in the same slice as its React twin (rule: keep the twins in step), so slice 5 holds only
the static page and the helpers.

Common to every slice: read sections 0, 1.4, 2 and 6 first, then the sections the slice's items
name; after a registry edit run `npm run build:registry`, after a token or CSS edit `npm run build`;
never hand-edit `dist/` or `public/r/`; keep each React component and its `ud-*` twin in the same
change; tests for every change, `tests/contrast.test.mjs` with every new colour pair; no em dashes;
LF; run Vite on the slice's port in the background (`npx vite --host 127.0.0.1 --port <port>
--strictPort`) and stop it by PID; never touch port 3000; Playwright with `E2E_PORT=<e2e port>` and
`--workers=4`; regenerate a baseline only after reading its diff and only for an intended change,
and list each with its reason; screenshots and logs under
`C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w3/<slice>/`; no release,
version bump, `history/` copy, tag, commit, push or branch switch; read other repos only; never
write in `C:/Users/Kaleb/WEBDEV/_coord`; `roadmap.md` is the lead's. Shared files are appended in
order: `registry.json`, `CHANGELOG.md`, round 29, DESIGN.md, README.md, the MIRROR, STATIC_PATTERNS
and coverage lists, `PRESSED_CLASSES`, `tests/contrast.test.mjs`, `examples/static-catalog.html`.
Each slice ends with `npm run build`, `npm run build:registry`, `npm test`, the e2e specs it touched
and `tests/e2e/pages.spec.ts`.

| Slice | Items | Port, E2E | Baselines expected to change |
|---|---|---|---|
| 1. ListRow, selection, keys, bulk bar, the queue | W3-01 to W3-08 | 3212, 4222 | `ops-queue`, 1440 and 375, both profiles and themes (8): ListRow rows, the open row's tone, the check slot, the in-row pickers. New: `list-row-matrix` and any bulk bar shot |
| 2. DataTable, virtual rows, Pagination, the table | W3-09 to W3-15 | 3213, 4223 | `ops-table` (8): DataTable, sticky columns from meta, the title link. Pagination's React cells, as new. Any `ops-queue` diff is a bug |
| 3. Filter bar, chips, the address, Search, Tabs | W3-16 to W3-23 | 3214, 4224 | `ops-queue` and `ops-table` (16): "+ Filter" replaces the pickers, the Search twin; `ops-record` (8): underline tabs; `tabs-matrix`: underline rows. New: `filter-chip-matrix` |
| 4. ToggleGroup, Segmented, saved views, display options | W3-24 to W3-29 | 3215, 4225 | `ops-queue` and `ops-table` (16): view tabs, the Display button; `choice-group-matrix`: segmented rows. New: `toggle-group-matrix` |
| 5. Command menu, EmptyState, Progress, the task page, hardening | W3-30 to W3-39 | 3216, 4226 | `task` (8): the segmented scope and ListRow rows. New: the open command menu at 1440 and 375, if added. Any other diff is a bug |

Cut lines, first to move: W3-36 (redo), W3-37 (Steps and Disclosure, to wave 4), W3-38 (static
page and helpers), W3-15 (ListRows virtual mode), the "More (3)" view menu (sideways scroll
instead), the sticky group row in virtual mode. Never cut: the selection model, the stretched title
with controls on top, the inner ring, the single-key off switch, the virtual limits written down,
the address adapter, the confirm on deletes.

---

## 9. Approval checklist (for `wave-3-approval.md`)

Kaleb opens each in light and dark and at 375px:

1. `?component=list-row&quadrants=1`, `bulk-bar`, `data-table`, `filter-chip`, `filter-bar`,
   `saved-views`, `display-options`, `tabs`, `link-tabs`, `choice-group` (segmented),
   `toggle-group`, `command-menu`, `empty-state`, `progress`, `pagination`, `search`.
2. `?page=ops-queue&design=operations`: click a row (the peek), change a status in the row (it
   does not open), J and K, tick 3 rows with Shift+click, Move them, the 8s Undo, Ctrl+Z after;
   Delete asks first; a filter chip, a saved view, its dot, Save; at 375 the stacked rows, "Filters
   (n)" and the bar above the toast.
3. `?page=ops-table&design=operations`: sort, Display to hide a column, the compact default, tick
   rows; `&rows=10000` and scroll to the end; at 375 the phone pagination.
4. `?page=ops-record&design=operations`: underline tabs; Files with an upload in progress.
5. `?page=task` in French: the segmented scope, a tick, Tab through the rows.
6. Ctrl+K on any ops page: Go to, an action on the highlighted job, Recent.
7. `examples/static-catalog.html` (and `showcase/static-admin.html` if built).

Questions to put to him there: the open row's new look (hover tone, not the selected fill); the
check showing on hover only on a mouse; A's 6px inset pill; whether a click on a table row's empty
space should open it too; Space ticks rather than peeks; the readings of section 10.

---

## 10. Open questions and readings to confirm

- Numbering: if the answers agent took D-86 or later, every D here shifts (6.1).
- Base UI Autocomplete as a command menu inside the Radix Dialog: unproven until W3-32, with cmdk
  as the fallback.
- Virtual rows inside `<table>` with spacer rows and sticky columns: unproven in Firefox and WebKit
  until W3-13 and W3-39.
- Planner's readings:
  - ListRow's title is its own button or link, not `Pressable` (3.1).
  - The open row keeps the hover tone; only ticked rows take the selected fill (3.1).
  - On a mouse the check shows on hover, on the highlighted row and once any row is ticked; on touch
    it always shows (3.1).
  - Space ticks, departing from spec 7's "Space peek" (3.3).
  - `singleKeys` lives in `use-appearance` and the Appearance setting (3.3).
  - Ctrl or Cmd+click toggles a row whose title is a button; a link keeps the new tab (3.2).
  - DataTable rows open from their title cell; Q2's stretch is for lists (3.5).
  - DataTable keeps a native keyboard: no J, K or Ctrl+A until the edit grid (3.5).
  - `ResponsiveCollection mount="one"` is opt-in; the default stays "both" until v5.0.0 (3.5).
  - The bulk bar floats in lists and sits in the view bar in tables (3.4).
  - Chip segments are divided by a 1px gap, with no new token (3.6).
  - Filter changes replace the history entry; a view switch pushes one (3.6).
  - Unsaved view changes are kept in memory for the page's life (3.7).
  - Display options use NativeSelect rows, so no popup opens inside the popover (3.7).
  - Tabs' default stays `track` in v4.2.0; question: flip it to `underline` inside the unreleased
    v4.0.0 (a Breaking line there) instead (3.8).
  - The segmented knob does not slide in v4.2.0 (3.8).
  - The static ToggleGroup uses native checkboxes (3.8).
  - The command menu is on Base UI Autocomplete, not cmdk (3.9).
  - No static selection script; static rows tick through `:has` (3.10).
  - Each static twin rides in its React twin's slice; slice 5 holds only the static page and helpers
    (8).
  - Progress shows on the record's Files tab as an upload (4).
  - Pagination is built in slice 2, before the command menu, because DataTable's phone list needs it
    (8).
  - Segmented is built in slice 4 but placed in the task toolbar in slice 5, with the task rows, so
    the `task` baselines change once (8).
