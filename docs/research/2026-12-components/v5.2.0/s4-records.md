# v5.2.0 slice 4: panels, tokens and static (records)

Branch `feat/v520-s4`, from `b8ed4ba`. ECH-527. The lead merges these lines into `CHANGELOG.md`,
`docs/v2/DECISIONS.md` and `DESIGN.md`; this slice edited none of them. `Δ-?` numbers are the lead's.

Findings: P-05, P-13 with Q-10, P-23, P-16, P-18, Q-12, Q-15, Q-08, Q-04, Q-13, Q-16. One commit each
(P-13 and Q-10 share one). The commit list is at the end.

## The token values that changed (P-05)

Operations, dark only (`tokens/functional.tokens.json`, its `dark` block). Light, presentation and every
other dark token are unchanged. Contrast is on the work panel, `--card` `#191714`.

| Token | Was | Now | On the panel, was | Now |
|---|---|---|---|---|
| `--canvas-hover`, `--panel-hover` | `#221f1b` | `#25221c` | 1.09:1 | 1.13:1 |
| `--canvas-pressed`, `--panel-pressed` | `#27231f` | `#292423` | 1.15:1 | 1.17:1 |
| `--panel-card` | `{role.background}` (`#11100e`, darker than the panel) | `#211e1a` (lighter) | 1.06:1 | 1.08:1 |
| `--muted`, and so `--board-column` | `#1e1b18` | `#211e1a` | 1.04:1 | 1.08:1 |
| `--border`, and so `--row-divider` and `--header-divider` | `#474036` | `#3d362d` | 1.75:1 | 1.50:1 |

- `--interactive-hover` follows `--panel-hover` (1.13:1 on the panel).
- `--border-strong` does not move, so every 3:1 pair on it holds.
- Each token's `$description` now gives its new ratio.
- **Not the review's values.** The review asked for a hover of `#28241f` (1.16:1) and a pressed step of
  `#2e2a24`. Those break two approved minimums in `tests/contrast.test.mjs`:
  - a ticked row must sit 1.10:1 off the pressed step, and `#2e2a24` puts it at 1.09:1;
  - the pressed step must sit 1.03:1 under `--secondary`.
- **And a press must still show.** `tests/e2e/press.spec.ts` counts a pixel pressed only when its
  three colour channels move more than 12 in all. My first pair (`#26221e` and `#28251f`) kept every
  ratio but sat 6 steps apart, so the browser run found the press gone on tabs, nav items, the
  disclosure and the queue's rows in operations dark. The old pair was 13 apart.
  - The contrast test now checks that rule too (13 steps or more).
- **The pair.** A search over the ladder's warm greys, keeping every minimum above and the 13 steps, gives
  a highest hover of `#25221c` (1.13:1), with the pressed step `#292423`. The pressed step is a touch
  less warm than the ladder (its blue one step up); it shows only while a pointer is down. Keeping both
  exactly on the ladder's hue costs the hover: `#24211b`, 1.11:1.
- The card, column and line values are the review's.
- **A side effect to know:** the board's card (`--board-card` `#27231f`, unchanged) now sits 1.06:1 on
  its column, down from 1.10:1, because the column got lighter. The board's own test asks 1.03:1 for one
  ladder step, so it passes; the card is still one step above its column. The board card's
  `$description` says so.
- `docs/v2/DECISIONS.md` (D-111, Δ-224 and the dark ladder entries) and `CHANGELOG.md` still cite the
  old values. The lead decides whether to amend them or let Δ-? supersede them.

## Changelog lines

### Changed

- **Operations dark: the tones lift and the lines step back** (Δ-?, P-05):
  - the hover and open row are `#25221c` (1.13:1 on the panel) and the pressed step `#292423`;
  - a card in the work panel (`--panel-card`) is `#211e1a`, lighter than the panel instead of darker;
  - `--muted` and the board's columns are `#211e1a`;
  - `--border`, the row divider and the header divider are `#3d362d` (1.50:1, from 1.75:1).
  Light and presentation do not change.
- **A dialog's title outranks an error inside it** (`dialog`, `alert`, Δ-?, P-16). In operations,
  `DialogTitle` is `--text-h2` (16px), and an `AlertTitle` is the body size everywhere (14px in
  operations), so "L'action a échoué" no longer outranks "Passer la commande".
  - Presentation keeps `--text-h3`, which is already above its body.
  - `SheetTitle` and the drawer's title keep `--text-h3`.
  - The static twin is the same: `.ud-alert-title` is the body size, and `.ud-dialog .ud-dialog-title`
    in operations is `--text-h2`.
- **The undo toast keeps its line** (`toaster`, Δ-?, P-18). "Annuler" no longer carries the Ctrl and Z
  keycaps, which wrapped the message to two or three lines.
  - The shortcut stays in `aria-keyshortcuts`, and the button's `title` says "Ctrl+Z", or "⌘Z" on a
    Mac.
  - The static toast is the same (`udStatic.toast.undo`).
- **A table's caption starts at the table's start** (`table`, Δ-?, Q-12). `TableCaption` and
  `.ud-table caption` are `text-align: start`. On a phone a wide table scrolls, and its caption no
  longer centres on the full width, out of view.

### Added

- **Peek: the header's edge** (`peek`, Δ-?, P-13 and Q-10).
  - Docked beside its list, the header draws `--header-divider` under it, in line with the list's tab
    row.
  - In the phone drawer it draws the same line once the body has scrolled under it, and none at rest.
    A sentinel at the top of the body is watched by an `IntersectionObserver`, which sets
    `data-scrolled` on the header.
- **CodeBlock `maxHeight`** (`code-block`, Δ-?, Q-15). A height after which the block scrolls inside
  its own box: a CSS length, or a number in px. `maxHeight="16rem"` sets `--code-block-max-block-size`.
  - The static twin takes `maxHeight` (`udStatic.markup.codeBlock`) and `max_height` (Python). Both
    write the same `style` attribute.
- **A static filter row folds on a phone** (`ud-filter-bar`, Δ-?, Q-08), the twin of `FilterDrawer`
  (Δ-152).
  - `udStatic.markup.filterBar({ ..., drawer: true, sheetId })` and Python
    `filter_bar(..., drawer=True, sheet_id=...)` add « Filtres (n) » and a bottom `ud-sheet` inside the
    row.
  - Under 768px the row is that button alone. The sheet holds the chips and "+ Filtre" while it is open,
    so their events still reach the row. "Effacer" sends a cancelable `ud-filter-clear` `{ fields }`,
    then removes the chips. "Terminé" closes the sheet and gives the focus back to the button.
  - From 768px the row is as before, and an open sheet closes.
  - The words are `FILTER_BAR_WORDS`, the drawer's own.
- **`ud-divided`** (Δ-?, Q-04): D-118's line for a phone list that is not ListRows.
  - Under 768px each child after the first takes the `--row-divider` above it, on D-118's padding.
  - `data-divided="always"` keeps the line at every width.
  - The catalog's "Personnes inscrites" uses it.
- **A static row's control gets a keyboard route** (`list-row`, Δ-?, Q-13). A row with nothing to open
  (`data-static`) keeps its controls in the Tab order, after its title, since it has no peek to hold
  them.
  - Space on its title presses its first control that works, unless the list ticks rows.
  - The static twin does the same (`.ud-list-row[data-static]`, mounted by `dist/ud-static.js`).
  - A row inside a context menu's trigger keeps its controls out of the Tab order: the menu is their
    route.
- **Four more static helpers** (Δ-?, Q-16). `udStatic.markup.breadcrumbs`, `descriptionList`
  (`dense`), `pagination` and `listRow`, and the Python `breadcrumbs`, `description_list(dense=)`,
  `pagination` and `list_row`. They write the markup `css/components.css` documents, the same bytes on
  both sides (11 shared cases).
  - Pagination writes links from an `href` template (`"?page={page}"`), or else buttons with
    `data-page` for the page's own script.
  - Its words and its range are the registry's: a test holds them equal, and holds the static
    breadcrumbs and pagination to the elements and attributes of their React twins.
  - The tools that wrote this markup by hand (Pages' breadcrumbs and specifications, Parquet's pages
    and attention rows) can call them.

### Fixed

- **usePeek on a page the server rendered** (`peek`, Δ-?, found by GlobalVision on v5.1.0). After a
  full page load, an address naming a row the list never held stayed open. Hydration reads the
  server's snapshot, which holds no item, so the first check ran on a render with no item and was
  spent. The first check now waits for the address's item. An address with no item spends it at once,
  as before, so an item Back or Forward brings later still waits for the list read for it.
- **The peek's title takes the focus with no ring** (`peek`, Δ-?, P-23). It is a heading no one acts on,
  focused only so a screen reader starts there (`tabIndex={-1}`). The ring sat 1px from its letters and
  showed as soon as the peek opened from the address.
  - The title now has a transparent outline, so Windows High Contrast still draws one. The registry
    bans `outline-none`.

## Decision entries (Δ-?)

Each is `PROPOSED` until Kaleb answers its approval item (`approvals/v5-2-0/s4-items.json`).

**Δ-? · Operations dark: the tone ladder lifts and the line steps back.** `PROPOSED` · `dark-tones` ·
amends the dark values of D-111 and Δ-224 and the dark ladder.
- **The gap.** In operations dark the open row, a card in the panel and a board column read 1.04 to
  1.09:1 on the panel, while the row line read 1.75:1. The lines outranked the tones, and a card in the
  panel sank below it, against "tone, not line".
- **The rule.** The five values in the table above. Tones on the panel: the hover at least 1.13:1, the
  panel card, `--muted` and the column lighter than the panel and at least 1.06:1. Every line under
  1.55:1. `--border-strong` keeps 3:1.
- **Tests:** `tests/contrast.test.mjs` "operations dark: the tones outrank the lines, and a card in the
  panel lifts" (with the press's 13 channel steps); `tests/token-contract.test.mjs` (the values);
  `tests/e2e/workbench-card.spec.ts` and `wave2-finish.spec.ts` (the dark panel, card, hover and confirm
  edge as drawn); `tests/e2e/press.spec.ts` (a press shows in operations dark).

**Δ-? · The peek's header draws its edge.** `PROPOSED` · `peek-header-edge` · amends D-96's header.
- Docked: `--header-divider` under the 44px header, in line with the list's tab row.
- In the drawer: the same line once the body has scrolled under it, none at rest.
- **Tests:** `tests/components/peek.test.tsx`; `tests/e2e/peek.spec.ts` (docked, and the drawer before
  and after a scroll).

**Δ-? · The peek's title takes the focus with no ring.** `PROPOSED` · `peek-title-focus` · amends D-96.
- The title is a focus target for a screen reader, not a control (WCAG 2.4.7 covers what a person
  operates). It wears a transparent outline, so forced colours still draw one.
- **Tests:** `tests/components/peek.test.tsx`.

**Δ-? · A dialog's title outranks an error inside it.** `PROPOSED` · `dialog-title-size` · amends D-41's
title.
- In operations `DialogTitle` and `.ud-dialog .ud-dialog-title` are `--text-h2`. `AlertTitle` and
  `.ud-alert-title` are `--text-body` in both designs.
- Presentation's dialog title, `SheetTitle` and the drawer's title stay `--text-h3`.
- **Tests:** `tests/components/panels-polish.test.tsx`, `tests/component-css.test.mjs`,
  `tests/e2e/panels-polish.spec.ts` (16px over 14px in operations, 20px over 16px in presentation).

**Δ-? · The undo toast shows no keycaps.** `PROPOSED` · `undo-toast-line` · amends D-77's hint.
- "Annuler" carries `aria-keyshortcuts` and a `title` ("Ctrl+Z", "⌘Z" on a Mac), and no visible keys,
  on every pointer, React and static. The coarse-pointer rule that hid the keys is gone.
- **Tests:** `tests/components/panels-polish.test.tsx`, `tests/static-build.test.mjs` (Windows and Mac
  titles), `tests/e2e/overlays-slice3.spec.ts`, `tests/e2e/ops-actions.spec.ts`.

**Δ-? · A table's caption starts at its start.** `PROPOSED` · `table-caption-start`.
- `text-align: start` on `TableCaption` and `.ud-table caption`.
- **Visible:** the table page's new example "With a caption" (a phone's width).
- **Tests:** `tests/components/panels-polish.test.tsx`, `tests/component-css.test.mjs`,
  `tests/e2e/panels-polish.spec.ts`.

**Δ-? · CodeBlock takes a height limit.** `PROPOSED` · `code-block-height` · extends Δ-283.
- `maxHeight` (React), `maxHeight` (static JS) and `max_height` (Python) set
  `--code-block-max-block-size` on the block. Its `pre` stops there and scrolls inside, in the Tab
  order as before.
- A static value loses `;`, `{` and `}`.
- **Visible:** the code-block page's example "A height limit".
- **Tests:** `tests/components/code-block.test.tsx`, `tests/component-css.test.mjs`,
  `tests/static-build.test.mjs`, the shared Python case, `tests/e2e/panels-polish.spec.ts`.

**Δ-? · A static filter row folds into « Filtres (n) » and a bottom sheet on a phone.** `PROPOSED` ·
`static-filter-drawer` · extends Δ-282, the twin of Δ-152.
- `drawer: true` writes the trigger (`ud-filter-bar-trigger`, ghost, a ListFilter mask, 44 high) and an
  `ud-sheet` on the bottom with no close button, inside the row (`data-drawer`).
- Under 768px the row shows only the trigger. The sheet holds the chips and "+ Filtre" while it is
  open: they move back before the trigger when it closes, so the page's listeners on the row keep
  working.
- "Effacer" is disabled at 0. It sends a cancelable `ud-filter-clear` `{ fields }`, removes the chips
  and puts the focus on "+ Filtre", or on "Terminé" when there is no add.
- The count and the live line follow the chips, in the language the trigger was written in.
- From 768px an open sheet closes.
- **Visible:** the static catalog's order filters on a phone (`?component=page-canvas&quadrants=1`).
- **Tests:** `tests/static-build.test.mjs` (the markup, and the sheet holding the chips, the events,
  Effacer and Terminé), `tests/component-css.test.mjs`, two shared Python cases,
  `tests/e2e/panels-polish.spec.ts` (375 and 1280), `tests/e2e/static-twins.spec.ts` (the 375 line
  count, now counted in the open sheet).

**Δ-? · `ud-divided`, D-118's line for any phone list.** `PROPOSED` · `static-divided-list` · extends
D-118.
- Under 768px: `.ud-divided > * + *` takes the `--row-divider` above it, and its padding above is
  `--space-2` less the line. The list's own gap gives the space above the line.
- `data-divided="always"` keeps the line at every width.
- **Visible:** the catalog's "Personnes inscrites".
- **Tests:** `tests/component-css.test.mjs`, `tests/e2e/panels-polish.spec.ts`.

**Δ-? · A static row's controls have a keyboard route.** `PROPOSED` · `static-row-space` · amends D-86's
Tab order for rows with nothing to open.
- A `ListRow` with no `href` or `onOpen` (`data-static`) keeps its controls tabbable, unless it sits in
  a context menu's trigger.
- Space on its title presses its first enabled control, unless the list ticks (`spaceTicks`), the
  event was handled, or the row is disabled.
- The static twin is the same: `dist/ud-static.js` mounts it on `.ud-list-row[data-static]`.
- **Tests:** `tests/components/panels-polish.test.tsx` (4), `tests/static-build.test.mjs`,
  `tests/e2e/panels-polish.spec.ts`.

**Δ-? · Four more static helpers.** `PROPOSED` · `static-helpers` · extends D-83.
- `breadcrumbs`, `descriptionList` (`dense`), `pagination` and `listRow` in `udStatic.markup`, and the
  same four in Python.
- `pagination`'s `PAGINATION_WORDS` and `paginationRange`, and `breadcrumbs`' `BREADCRUMBS_WORDS`, are
  copies of the registry's, because the script carries no React. A test holds them equal.
- **Tests:** `tests/static-build.test.mjs` (the exact markup), 11 shared cases in `py/tests/cases.json`,
  `py/tests/test_udstatic.py`, `tests/components/panels-polish.test.tsx` (the words, the range for every
  page up to 14, and the same elements as `Pagination` and `Breadcrumbs`).

**Δ-? · usePeek's first check waits for the address's item on a page the server rendered.** `PROPOSED` ·
`peek-hydration` · amends the review line of 2026-12-18 under Δ-265 ("It now runs on the first render
and when the rows change").
- **The gap.** On a page the server rendered, hydration's render reads `useSyncExternalStore`'s server
  snapshot, which holds no item. The first check ran there and was spent, and the address's item came
  on the render after, so it was never checked. An address naming a row the list never held stayed
  open after a full page load. GlobalVision contains it with `useHydratedIds`
  (`components/shop/shared/use-list-peek.ts`).
- **The rule.** The first check runs on the first render whose item came from the address. When the
  hook mounts with no item while the address holds one, it waits for that item's render. An address
  with no item at mount spends the first check at once, so an item that comes later by Back, Forward
  or a press is never closed against the list in hand. The check also runs when the item changes;
  with the same rows it closes nothing, as before.
- **Known limits** (not fixed):
  - (a) a row the list held, now gone, named again by Back or Forward while the list read has the same
    rows: it stays open, since the rows did not change and the first check is spent;
  - (b) a row named while the list leaves it out, with no list read on the way: it stays open until
    the rows change.
  - (c) an address naming an item over an empty list keeps the peek open. The close is skipped while
    `ids` is empty (`peek.tsx`, `if (ids.length && (first || ...))`), so a list still loading is never
    closed. Seen in GlobalVision: the address keeps the stale item, the first J or K opens the
    highlighted row, and the first Escape closes nothing visible. It clears on the next change of
    rows.
- **(c) is not fixed here.** With only `ids`, "loaded and empty" and "loading" are the same empty
  array. No test-backed rule tells them apart without a new option: a timer or a second empty render
  would guess.
  - **v5.3 candidate:** `usePeek({ ids, ready })`. `ready: false` while the list loads; once it is
    `true`, an empty list closes the item like any list that does not hold it. Left out, `ready` keeps
    today's wait.
  - It needs a test for each side, and a line in D-96's empty-list rule.
- **Tests:** `tests/components/peek.test.tsx`, "on a page the server rendered" (4): `renderToString`,
  then `hydrateRoot` against the address. "closes an item from the address the list never held"
  failed before. The other three passed before and still do: an item the list holds stays, an empty
  list keeps the item until rows arrive without it, and an address with no item spends the first
  check, so an item Back brings waits. The fdd142a tests pass unchanged (34 in the file).

## DESIGN.md sentences

- **Peek** (the D-96 paragraph, after "Its header (44): ..."): "Docked, its header draws
  `--header-divider` under it, in line with the list's tab row; in the phone drawer it draws the same
  line once the body scrolls under it, none at rest. Its title takes the focus with no ring: a heading
  no one acts on. `PROPOSED Δ-?`"
- **Toasts and undo** (the Undo line): replace « shows "Annuler" with a "Ctrl Z" hint (⌘ Z on a Mac) on a
  fine pointer » with « shows "Annuler", whose `aria-keyshortcuts` and `title` name Ctrl+Z (⌘Z on a Mac);
  the toast shows no keycaps, so its message keeps its line (`PROPOSED Δ-?`) ».
- **Dialogs and sheets** (after D-41's paragraph): "In `operations` a dialog's title is `--text-h2`, and
  an `Alert`'s title is the body size in both designs, so a dialog's name outranks an error inside it; a
  sheet's title keeps `--text-h3`. `PROPOSED Δ-?`"
- **Code** (the Δ-283 paragraph): "`maxHeight` stops the block at a height, after which it scrolls in
  its own box (`max_height` in Python). `PROPOSED Δ-?`"
- **Static pages** (after Δ-282's filter row): "With `drawer`, under 768px the row folds into « Filtres
  (n) » and a bottom `ud-sheet` that holds its chips and "+ Filtre" while open, with "Effacer" (a
  cancelable `ud-filter-clear` `{ fields }`) and "Terminé", the twin of the React phone drawer. `PROPOSED
  Δ-?`"
- **Lists** (after D-118's sentence at line 316): "A phone list that is not ListRows takes `ud-divided`
  for the same line; `data-divided="always"` keeps it at every width. `PROPOSED Δ-?`"
- **List rows** (D-86's Tab order): "A row with nothing to open keeps its controls in the Tab order after
  its title, and Space on its title presses its first control, where the list ticks nothing. `PROPOSED
  Δ-?`"
- **Static pages** (D-83's list of what the script runs): add "Space on a static `ud-list-row`'s title"
  and the filter row's sheet. Add `breadcrumbs`, `descriptionList`, `pagination` and `listRow` to the
  markup helpers. `PROPOSED Δ-?`
- **Accessibility** (line 382, tables): nothing changes; the caption rule stands.

## Baselines retaken

Each in the commit of the fix that changed it, taken at that commit.

- **P-05** (`6b932c2`), 39 pictures, taken again after the hover and pressed pair moved (17 of them
  draw a hover, a press or the open row):
  - every matrix baseline, since each has an operations dark quadrant: `alert`, `badge`, `checkbox`,
    `choice-group`, `counter`, `icon-button`, `input`, `native-select`, `nav-item`, `pressable`,
    `select`, `slider`, `status-badge`, `switch`, `tabs`, `task-check`, `textarea`, `button`, `board`,
    `edit-grid`, `filter-chip`, `link-tabs`, `list-row`, `bulk-bar` and `toggle-group`;
  - `pages.spec.ts` in operations dark, at 1440 and at 375: `ops-queue`, `ops-record`, `ops-table`,
    `ops-floor`, `ops-board`, `ops-costs` and `task`.
- **P-13** (`3f92862`): `ops-queue-1440` in all four quadrants, where the peek is docked.
  - In light the new line is 485 pixels, under the page tests' 500-pixel tolerance, so those tests
    would have passed on the old picture. I retook all four anyway, so the baselines show the line.
- **P-16** (`357fcaa`): `alert-matrix`, where the alert title is now the body size.
- **P-23**: no baseline changed. The pages never focus the peek's title.

## For the lead (where slices meet, and things I decided)

- **Merge order.** s4 goes first. These files are shared with other slices:
  - `css/components.css`. Keep both sides. My blocks:
    - `.ud-alert-title`, the operations dialog title, the table caption;
    - the code block's `max-block-size`;
    - the filter bar's trigger and sheet body, under 768px and in the first forced-colors block;
    - `ud-divided`, after the D-118 block;
    - the toast's removed coarse-pointer rule.
  - The **first** `@media (forced-colors: active)` block holds `.ud-filter-bar-trigger::before`. The
    mask test reads only that block, so another slice's mask goes there too.
  - `tests/component-css.test.mjs`: `ud-divided` is on MIRROR's `"list-row"` line, which s1 and s3 may
    also touch; keep every class. `filter-bar` gains `ud-filter-bar-trigger` and
    `ud-filter-sheet-body`.
  - `registry/new-york/ui/list-row.tsx`: s1 and s3 may touch it. My edit is local:
    - `CONTEXT_MENU_AREA`;
    - the untab effect skips a static row's controls and gives back a taken tabindex (a WeakMap);
    - the title's Space for a static row.
  - `js/static/index.ts`: the markup map and the header gain my four helpers and `mountListRows`.
  - `examples/static-catalog.html`: my section sits after the marker comment for slice 4. The filter
    row is regenerated in its drawer form, and the page script adds `giveBack` and the
    `ud-filter-clear` handler.
  - These two conflict with s2 and s3 where they add parts. Keep both.
  - `tests/static-build.test.mjs` line 120, the sorted key list: add s2's or s3's keys to mine.
- **Baselines and s3.** s3 owns `OpsQueue` and `OpsBoard`, so it retakes their baselines after my token
  and peek changes. Its PNGs win where both changed.
- **Decided: P-05's hover.** I used `#25221c`, not the review's value, as above. The approval item asks
  Kaleb, with the review's values as an option that fails the floors.
- **Decided: P-16 scope.** Only operations' dialog title moves to h2. Presentation's h3 is 20px, already
  above the 16px error title. A sheet and a drawer keep h3, because the finding named the dialog.
- **Decided: P-18 everywhere.** The keycaps go on every pointer, not only where the message would wrap.
  The review's fix did the same.
- **Decided: Q-13 and ticking.** In a list that ticks (`spaceTicks`), Space keeps ticking, as D-86 says.
  Space presses a static row's control only where it ticks nothing.
- **Decided: Q-04's spacing.** `ud-divided` reuses D-118's padding (`--space-2` less the line). The
  list's own gap gives the space above the line, as on a ListRows phone list.
- **Decided: Q-08's language.** The sheet's live count is written in the trigger's language, read from
  its text ("Filtres" or "Filters"), since the row carries no `lang` of its own.
- **Decided: Q-16 on both sides.** The task named Python names (`breadcrumbs()`,
  `description_list(dense=)`) and JS names (`udStatic.markup.pagination`, `listRow`). The package's
  parity test needs a twin for every markup key, so all four exist in both.
  - `static-admin.html`, `link_tabs()` and `board()` are not built.
- **Board card.** The card on the column is 1.06:1 now, down from 1.10:1. It passes, but the lead may
  want Kaleb to look at the board in dark (its picture is in the `dark-tones` item).
- **The floor's Artwork box.** The review named it a near-black hole. It still is: it reads
  `--surface-sunken`, which P-05 did not move (see `s4-dark-tones-dark-floor.png`). It is a showcase
  choice in `OpsFloor` (s3's), or a token question for Kaleb. I left it alone.
- **Old values in the records.** DECISIONS and CHANGELOG cite the old dark values. The lead decides
  whether to amend them in place or let Δ-? supersede them.

## Commits

On `feat/v520-s4`, from `b8ed4ba`, oldest first. Each carries its tests and the baselines it changed.

| Commit | Finding |
|---|---|
| `6b932c2` | P-05, the operations dark tone ladder (39 baselines) |
| `3f92862` | P-13 and Q-10, the peek header's edge (4 baselines) |
| `0a95df8` | P-23, the peek title's focus with no ring |
| `357fcaa` | P-16, a dialog's title outranks an error inside it (the alert matrix) |
| `03cba4f` | P-18, the undo toast without keycaps |
| `b9be9bb` | Q-12, a table caption at the start |
| `6f06692` | Q-15, CodeBlock `maxHeight` |
| `38ff606` | Q-08, the static filter row's phone sheet |
| `ed7eaee` | Q-04, `ud-divided` |
| `59bc6fd` | Q-13, a static row's keyboard route |
| `5209c73` | Q-16, the four static helpers |
| `5b97eb8` | The lead's addition: usePeek's first check on a page the server rendered |
