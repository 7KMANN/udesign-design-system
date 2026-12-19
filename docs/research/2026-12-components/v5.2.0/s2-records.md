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
