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
- Baselines: every ops page at 1440 shows nav counts (`ops-*-1440-operations-*`), and the queue's
  empty state; see the baseline section.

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
