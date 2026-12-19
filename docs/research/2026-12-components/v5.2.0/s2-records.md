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
