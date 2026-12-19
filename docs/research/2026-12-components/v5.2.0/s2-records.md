# v5.2.0 slice s2: figures and records, its records for the lead

ECH-527. Branch `feat/v520-s2`, from `b8ed4ba` (the plan on `db761fc`). Findings: P-02 and Q-01, P-07,
Q-11, P-11, P-12, P-15, P-17, P-22, Q-14, and the two trivia lines (the record's tfoot in dark, the
property list's 1px). Each section gives the CHANGELOG lines, the decision entry (`Δ-?`: the lead
numbers them), any DESIGN.md sentence, and what the lead must do that this slice could not.

## Q-14: CommittedInput shows the value the page kept

- **CHANGELOG, Added:** `committed-input`: `onCommit` may return, or resolve to, the value the page
  kept (a figure clamped to its range, rounded or made whole; a text set in capitals), and the field
  shows it, even when the page's value does not move. Only the field's own kind counts: a string for
  text, a finite number or `null` for a figure; anything else (`undefined`, a response object) leaves
  the committed value showing, as before. GlobalVision can drop `settleFigure`'s refusal
  (`lib/finance/calculator-ui/committed-figure.ts`, its `DS-GAP`) and return `fitFigure`'s figure.
- **Decision, `Δ-?` (proposed, under Δ-267):** "CommittedInput's onCommit may hand back the value the
  page kept; the field shows it. Additive: a return of another kind is ignored."
- **DESIGN.md**, "Every other item", the `committed-input` line, add: "onCommit may return, or
  resolve to, the value the page kept, and the field shows it."
- Tests: `tests/components/committed-input.test.tsx` "CommittedInput shows the value the page kept
  (Q-14)". Workbench: `?component=committed-input`, example "The page keeps another figure".

## P-12: a set due date no longer looks like an empty field

- **CHANGELOG, Changed:** `due-date`: a date that is not near (status `none`) takes the colour around
  it instead of the muted text: still muted in a list row's or a board card's meta, which are muted
  themselves, and ink in a property's value, where the muted date read as "no due date set". Soon,
  today, overdue and done keep their looks. The record's Due property and the DatePicker's `due`
  ghost trigger show the date in ink.
- **Decision, `Δ-?` (proposed, clarifies D-99's scope, no rule change):** "A due date that is not
  near takes the colour of where it sits: D-99's muted date is the list meta's, not the mark's; in a
  property value (D-97) it is ink."
- **DESIGN.md**, the D-99 sentence on the due mark: "the short date, muted" becomes "the short date,
  in the colour around it (muted in a meta line, ink in a property value)".
- Baselines: the record page's Due value turns ink (`ops-record-1440-*`; see the baseline section).

## P-22: the empty state's words match its cause

- **CHANGELOG, Added:** `empty-state`: `clears="search"` and the word `clearSearch` ("Effacer la
  recherche", "Clear search"): a search that left nothing, with no filter set, offers to clear the
  search instead of filters the person never set. `clears="filters"` stays the default. The word is in
  `EMPTY_STATE_WORDS` and overridable by `words.clearSearch`.
- **Decision, `Δ-?` (proposed, under D-95):** "No results says what its action clears: the filters,
  or the search when only a search is set."
- **DESIGN.md**, "Feedback primitives", the empty state's no-results line, add: "its action says what
  it clears: the filters, or the search (`clears=\"search\"`) when only a search is set."
- **For the lead (s3 owns `OpsQueue.tsx`):** the job queue still writes its own "Clear filters"
  button. At `showcase/src/pages/ops/OpsQueue.tsx` (the `EmptyState` near line 1006), choose the word
  by what is set; `needle` is the trimmed search and `views.state.filters` the view's filters there:
  ```tsx
  <EmptyState
    cause="no-results"
    lang="en"
    title="No jobs match"
    description={needle ? `Nothing in ${VIEW_TITLE[view].toLowerCase()} matches "${query.trim()}".` : 'No job in this view matches these filters.'}
    clears={needle && views.state.filters.length === 0 ? 'search' : 'filters'}
    onClear={() => views.update((state) => ({ ...state, q: '', filters: [] }))}
  />
  ```
  (`onClear` in place of the hand-made `action`, so the part writes the word.) The workbench note on `?component=empty-state`
  ("the job queue shows no-results with Clear filters") then reads "the job queue says Clear search
  for a search alone (?page=ops-queue&q=zzz)".
- Workbench: `?component=empty-state`, "No results" (a search: "Clear search"), the new "Filters
  left nothing" ("Clear filters"), "French words" ("Effacer la recherche").

## P-07: counts and the empty state's icon lose their box

- **CHANGELOG, Changed:** `counter` and `ud-counter`: a plain figure in the muted text, tabular, still
  `--counter-height` high, with no fill, no corners and no minimum width. The neutral fill
  (`--tone-neutral-surface`) was 1.03:1 on the canvas and 1.16:1 on white, so the same count looked
  boxed on the current nav item and bare beside it, and boxed everywhere in dark. Nav items, list
  group headings and tabs that show a Counter change with it.
- **CHANGELOG, Changed:** `empty-state` and `ud-empty-state-icon`: the cause's icon is drawn bare,
  24px, in the muted text, with no disc (the disc was invisible on the queue's canvas).
- **Decision, `Δ-?` (proposed, amends D-72's Counter wording):** "A count is a plain muted figure,
  never a box: the label beside it says what it counts." And under D-95: "the empty state's icon is
  bare, 24px, muted."
- **DESIGN.md**, line "`counter`: a count beside a label, in the tag shape and the neutral tone;
  nothing shows at 0 (D-72, proposed)" becomes "`counter`: a count beside a label, a plain figure in
  the muted text with no box; nothing shows at 0 (D-72, amended by Δ-?)". And wherever D-72 lists
  the Counter among the tag-shaped parts, take it out.
- **For the lead (s3 owns `nav-item.tsx`):** NavItem's `countLoading` placeholder still draws a
  `--counter-height` square in `--tone-neutral-surface` with the badge corners
  (`registry/new-york/ui/nav-item.tsx` near line 330, and its comment "The Counter's own fill"). With
  the Counter boxless that square is the only box left where a count goes. Recommended: the Skeleton's
  own muted bar, `w-4` (about one figure), so the loading room reads as a figure to come. DESIGN.md's
  `nav-item` line says "a placeholder of the counter's size and fill": make it "of a figure's size".
  `tests/components/nav-and-appearance.test.tsx` line ~693 asserts the old fill.
- Tests: `tests/components/nav-and-appearance.test.tsx` (the Counter block only),
  `tests/component-css.test.mjs` (two old `.ud-counter` hook lines out, one new test),
  `tests/contrast.test.mjs` (muted text on the sidebar, its current item, the page, a card, muted).
- Baselines retaken in this commit: `tests/e2e/list-row.spec.ts-snapshots/list-row-matrix-win32.png`
  (the group headings' counts), `tests/e2e/workbench-controls.spec.ts-snapshots/counter-matrix-win32.png`
  and `nav-item-matrix-win32.png`. `tests/e2e/workbench-shell.spec.ts`'s Counter test now checks the
  plain figure (18 and 20 high, no corners, no fill, the muted text, narrower than it is high).

## P-17: the record header's title row wraps

- **CHANGELOG, Fixed:** `app-shell` `AppShellHeader`: the title row wraps (`flex-wrap`, 4px between
  lines). The status icon stays at the title's start and the badge drops under a long title instead
  of squeezing it (at 375 the title was squeezed to about 150px and wrapped to three lines). `status`
  is documented as an icon only; the record's one box is the `badge`, after the title.
- **CHANGELOG, Changed (workbench):** `?component=app-shell-header`: the record examples show one
  status after the title and the category ("Brodé") in the line under it, as the record page does;
  a new example "Record, a long title, 375px".
- **Decision, `Δ-?` (proposed, under D-102 and D-75):** "In a record's header the status is the one
  box, after the title; the title row wraps so it drops under a long title. The slot before the
  title takes an icon only. A category is words in the description."
- **DESIGN.md**, the D-102 record header sentence ("a status icon before it, a trailing badge"):
  add "the row wraps, so the badge drops under a long title; the slot before the title is an icon,
  never a chip".
- **Not done, not mine:** `showcase/src/workbench/specs/presence.tsx` (no slice owns it) still puts a
  "Brodé" tag after the title of its header example. The same fix (the category into the
  description) applies when someone owns it.

## P-02 and Q-01: MetricGroup, and a figure in a card is flat

- **CHANGELOG, Added:** `metric-group`, in `core`: `MetricGroup`, several figures read together in
  one surface parted by 1px lines. It renders `Card` (keeps the slot `card`, adds
  `data-metric-group`), wears `ud-metric-group`, and is `role="group"` named by its `aria-label`.
  Cells by the room the group has (a container query): one to a row under 20rem, two from 20rem,
  four from 40rem; a group that fills one row shares it (three figures are thirds), several rows
  keep their columns. 1px `--row-divider` lines between columns and rows, never an outer edge. Static
  twin `ud-metric-group`, written by `udStatic.markup.metricGroup({ metrics, label, lang })` and the
  Python `metric_group(metrics, label=None, lang='fr')`; workbench page `?component=metric-group`.
- **CHANGELOG, Changed:** `metric-card`: the root carries `data-metric`. Inside a card (or a group) a
  MetricCard or `ud-metric-card` is a flat figure: no fill, edge, corners, shadow or padding of its
  own (D-71). The figure is `min(--text-h1, 1.5rem)`: 20px in operations (it was a fixed 24px,
  above the page's own h1), still 24px in presentation, and wraps in its cell rather than running
  past it.
- **CHANGELOG, Changed:** `examples/static-catalog.html` "La semaine en chiffres": its three figures
  are one `ud-metric-group`, not three tiles in a grid.
- **Decision, `Δ-?` (proposed, Q-01 and P-02, under D-71):** "Two or more figures side by side are
  a MetricGroup: one surface, the figures parted by 1px `--row-divider` lines, one, two or four to a
  row by the room it has. A lone figure may be a MetricCard. Inside a card a figure is flat: no card
  inside a card." Kaleb on Boutique: "The first card, each items don't have seperation is that our
  design system like that no outline or whatsoever".
- **Decision I made (P-02 said `--text-h1`):** the figure is `min(--text-h1, 1.5rem)`, not
  `--text-h1` alone. Presentation's `--text-h1` is 2.5rem, so the plain token would have made every
  presentation figure 40px; the cap keeps presentation where it was and gives operations 20px.
- **Decision I made (P-02's adjacent hairline):** no line between loose MetricCards side by side
  in a card. Their grid is the page's, so a sibling rule draws lines at row starts once it wraps;
  MetricGroup owns the layout and draws them right. Loose ones are flat, with no line.
- **DESIGN.md** "Components", after the `metric-card` line: "- `metric-group`: `MetricGroup`,
  several figures read together in one surface parted by 1px lines: two or more figures side by
  side; inside a card a figure is flat (Q-01, P-02, `PROPOSED Δ-?`)." The registry contract
  (`scripts/test-registry.mjs`, W0-34) fails on "DESIGN.md "Components" does not name
  `metric-group`" until this line is in; with it in place the contract passes for 87 items (checked
  with the line added locally, then reverted). Under "Metric roles": "Two or more figures side by
  side are a MetricGroup, never a row of tiles." The `core` paragraph for v5.2.0: "`core` also
  installs `metric-group`, which installs `card` and `metric-card`." The static section: add
  `ud-metric-group` and `metric_group` beside `ud-metric-card` and `metric_card`.
- **For the lead (other repositories, read-only to me):** Boutique's organizer `Totals.tsx` should
  hold its eight figures in one `MetricGroup` inside its Card (after the CardHeader), dropping its
  own grid and container steps (14.75rem to 2 columns, 30.25rem to 4): the group's steps are 20rem
  and 40rem, the same two and four columns. GlobalVision (3 uses) and the down page (1) take the same
  change where two or more figures sit side by side.
- **Note:** `container-type: inline-size` means a MetricGroup takes its width from its column, never
  from its content: in a flex row with no width it would shrink to nothing. Every use so far is a
  block or a stretched column.
- Tests: `tests/components/metric-group.test.tsx` (new, 5), `tests/component-css.test.mjs` (MIRROR
  `metric-group`, one new test), `tests/static-build.test.mjs` (markup keys, one new test, the
  catalog test), `py/tests/test_udstatic.py` (2 new) and two shared cases in `py/tests/cases.json`,
  `scripts/test-registry.mjs` (item, `core` files, slots, five asserts), `tests/workbench/coverage.test.ts`.

## Q-11: the state most rows rest in takes no box (a rule sentence only)

- **No code.** `StatusBadge` already has the tag and the icon looks, and plain muted text is the
  page's own.
- **DESIGN.md**, "Labels on a row", a fifth bullet after "Plain text, muted, is a stable fact: ...":
  "- An absence (no draft, no order) or the state most rows rest in is muted plain text, or nothing: a
  box marks a state worth seeing. A column of the same box on every row is noise. `PROPOSED Δ-?`"
- **Decision, `Δ-?` (proposed, amends D-75):** the same sentence. Evidence: Boutique's staff list
  (« Pas de brouillon » on 10 of 13 rows) and the organizer dashboard (« Aucune commande » ×4,
  « Envoyée » ×4); Kaleb's "too many labels".
- **CHANGELOG, Changed (rules):** "Labels on a row" says what the resting state looks like: muted
  plain text, or nothing.
- **For the lead (Boutique, read-only to me):** the staff list's « Pas de brouillon » and the
  organizer's « Aucune commande » become muted text (or nothing); « Envoyée », the state most rows
  rest in, the same; the box stays for a state worth seeing (a draft waiting, a refusal).
- P-07 (above) is the same rule applied to a count: a count is a figure, not a box.

## Trivia: the property list's 1px

- **Cause, confirmed:** not the ghost Picker. EditableText's value and field (`editable-text.tsx`,
  the shared `box`) and the ghost TimeField (`time-field.tsx`, `inputLooks.ghost`) keep a 1px
  transparent border inside `-mx-2 px-2`, so their words sat 1px right of the column's start, where
  the ghost Picker's, the DatePicker's and plain text sit. On OpsRecord: "Add a pickup time" at 985px
  beside "Wed, Jan 13" at 984px.
- **Fix:** their padding is `px-[calc(0.5rem-1px)]`, the border inside the 8px.
- **Owner:** neither file is in any slice's list; I made the one-line edit in each (the cause sits in
  my property list). The lead may want to know in case another slice touched them.
- **CHANGELOG, Fixed:** `editable-text` and `time-field` (ghost): their words line up with a ghost
  Picker's and with the labels, not 1px to the right.
- Tests: `tests/components/figures-and-records.test.tsx` (3), and the browser test in
  `tests/e2e/record.spec.ts` (P-11 below) measures every property's start on OpsRecord.

## P-11: the record page names the job once, and its edges line up

- **CHANGELOG, Changed (showcase):** OpsRecord's header keeps the title and its one status; the
  client is the line under it, and the due date stays in the properties, coming up in the header
  only when it is late (as "Overdue · date").
- **CHANGELOG, Fixed:** `record-layout` and `ud-record`: from 1024px the record's top inset is on its
  header and its sidebar (`--surface-padding`), so the sidebar's 1px rule starts at the line above
  the record, not 17px under it. A page puts the record flush under that line from 1024px; OpsRecord's
  pane inset drops its top there (`ops-record.css`).
- **CHANGELOG, Fixed:** a table in a card (`ud-card` or `Card`, static `ud-table` or React `Table`):
  its first and last cells take the card's inset, so the words start under the card's title and the
  figures end at its inset (they sat 4px left of it).
- **Decision, `Δ-?` (proposed, under D-102 and D-71):** "A record's header names the job: its title,
  its one status, the client under it. The properties hold the rest; the due date comes up in the
  header only when it is late." And: "a table in a card keeps the card's inset on its outer cells."
- **DESIGN.md**, the record page sentence ("The record page. `RecordLayout` ..."): add "From 1024px
  the record's top inset is on its header and its sidebar, so the sidebar's rule meets the line
  above it; the page gives the record no top padding there." Under the Card or Table section: "In a
  card, a table's first and last cells take the card's inset (`--surface-padding`)."
- **For the lead (s1 owns data-table, s4 the table caption):** the table-in-card rule is in
  `css/components.css` beside the record layout, not in the table's own block, so it meets no other
  slice's lines; it reaches every Table and DataTable in a Card. A DataTable's selection column in a
  card starts at the card's inset too.
- Tests: `tests/component-css.test.mjs` (one new test), `tests/e2e/record.spec.ts` (the due-date
  test now checks the header shows the client alone and "Overdue" once late; one new geometry test:
  the rule's start, the table's two edges, every property's start).
- Baselines: none failed. No snapshot covers OpsRecord or the record-layout page.

## P-15: the cost grid (not done here: every line is in s1's `edit-grid.tsx`)

All four parts of P-15 are in `registry/new-york/ui/edit-grid.tsx`, which s1 owns, and none is in
OpsCosts: its column widths are the page's, but the grid's width and the cells are EditGrid's. So the
edit is the lead's or s1's; here is what it needs, line numbers at `db761fc`.

1. **The lock never moves the words** (lines ~1322-1333, the desk cell). The lock IconButton comes
   after the value, at the cell's end, instead of before it with `-ml-2`:
   ```tsx
   <span className={cn("flex min-w-0 items-center gap-1.5", isFigure(meta) && meta.align !== "start" && "justify-end")}>
     <span data-grid-value="" className="min-w-0 truncate">{shown}</span>
     {reason ? (
       <IconButton … className="ml-auto -mr-2 text-[var(--muted-foreground)] md:pointer-fine:size-6 …" … />
     ) : null}
   </span>
   ```
   On a figure cell (`justify-end`) the lock then sits after the figure: give a figure cell's lock the
   start instead (`order-first mr-auto -ml-2`), so the figures keep their right edge. Either way the
   words of a locked row start where every row's do (they started 22px later).
2. **The total is a figure to read** (line ~1294): drop `meta.kind === "computed" &&
   "text-[var(--muted-foreground)]"` and give a computed cell `font-medium` in the foreground. No hover
   box and no caret already say it is not edited.
3. **On a phone the lock is trailing meta** (lines ~1625-1630): drop `leading={reason ? <Lock …/> :
   undefined}`, and put the lock in the meta, after the figure:
   `{reason ? <ListRowMeta><Lock className="size-4 text-[var(--muted-foreground)]" aria-hidden="true" /></ListRowMeta> : null}`
   beside the existing sr-only reason, so locked rows no longer indent from 32 to 64px.
4. **The grid reaches the panel's edge**: the table takes `width: 100%` and its last column `auto`
   (the column widths stay minimums), so the grid ends at the pane's inset, not at x≈1168.

- **CHANGELOG, Fixed (when made):** `edit-grid`: a locked row's words start where every row's do, the
  lock at the cell's end; a computed total is in the text colour at weight 500; on a phone the lock
  is trailing meta; the grid fills its pane.
- **Decision:** none new; it applies D-112 and ban 11.
- **Pictures for its approval item:** `ops-costs` at 1280 and 375, light; before shots are
  `ops-costs-light-1280` and `ops-costs-light-375-t01` in the v5.2.0 review folder. I wrote no
  approval item for P-15, since its pictures can only be shot once the fix is in.

## Trivia: the record's total band in dark

- **Cause:** the tfoot's band is `--muted` (static `.ud-table tfoot`, React `TableFooter`). In
  operations light `--muted` is the card's own stone, so the band vanished; in dark it is a step
  lighter than the card (`#1e1b18` on `#11100e`), so it showed.
- **Fix:** in a card (`ud-card` or `Card`) the band takes the card's own fill (`background: none`),
  and the total is marked by its 1px rule and its weight, in both themes. Checked in a browser on
  OpsRecord: the rule is 1px solid in light and dark (the table collapses its borders), the band
  transparent.
- **Decision I made:** "align it with --muted in both" could also mean a visible band in both. On a
  card in the panel no token gives `--muted`'s step in light, so the band goes in both. The other
  way: `--canvas-hover` as the band in a card, a step off the card in both themes.
- **CHANGELOG, Fixed:** a table's total row in a card looks the same in light and dark: the card's
  fill, its 1px rule and its weight.

## Baselines, approval items and the browser run

- **Baselines retaken** (in the P-07 commit): `list-row-matrix-win32.png`, `counter-matrix-win32.png`,
  `nav-item-matrix-win32.png`. Each diff was only the counts losing their box. s1 or s3 may retake
  `list-row-matrix-win32.png` too; at merge, retake it once after all slices are in.
- **Browser run** (`E2E_PORT=4282 npm run test:e2e:affected -- db761fc --run -- --workers=2`, 37 of
  47 Chromium specs): 634 passed, 8 skipped, 5 failed before the fixes: the three baselines above, the
  old Counter look test, and my new record geometry test (its card edge measure, then a picker's
  hidden input). After: the three baselines retaken, the two specs rerun green (record 6 of 6 for
  P-11 and the due date, `workbench-shell.spec.ts` whole). The new geometry test fails on the old CSS
  (the sidebar 16px under the header's line) and passes on the new.
- **Approval items:** `approvals/v5-2-0/s2-items.json`, nine items in groups `figures`, `shell` and
  `lists` (the v5-1-0 group ids). Records hold the finding ids and `Δ-?` for the lead to number.
  Before pictures are the v5.2.0 review's shots (taken on `db761fc`'s pages) and two Boutique shots
  from `approvals/projects-v5`; after pictures were shot on this branch at 1280 and 375, light, plus
  dark where it shows. Checked with `showcase/src/approvals/validate.ts` `checkSet`: no problems.
- **Not an item:** P-15 (s1's file), P-22's OpsQueue wiring (s3's file).
