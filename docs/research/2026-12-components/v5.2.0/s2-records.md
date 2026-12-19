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
  by what is set; `needle` is the trimmed search and `filters` the view's filter list there:
  ```tsx
  <EmptyState
    cause="no-results"
    lang="en"
    title="No jobs match"
    description={needle ? `Nothing in ${VIEW_TITLE[view].toLowerCase()} matches "${query.trim()}".` : 'No job in this view matches these filters.'}
    clears={needle && filters.length === 0 ? 'search' : 'filters'}
    onClear={() => views.update((state) => ({ ...state, q: '', filters: [] }))}
  />
  ```
  (read the filter list's real name off the page; the point is `clears` from what is set, and
  `onClear` in place of a hand-made `action`.) The workbench note on `?component=empty-state`
  ("the job queue shows no-results with Clear filters") then reads "the job queue says Clear search
  for a search alone (?page=ops-queue&q=zzz)".
- Workbench: `?component=empty-state`, "No results" (a search: "Clear search"), the new "Filters
  left nothing" ("Clear filters"), "French words" ("Effacer la recherche").
