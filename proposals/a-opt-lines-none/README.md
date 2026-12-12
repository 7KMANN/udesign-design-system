# A option, rows: no lines anywhere (A as built)

**Status: answered. Kaleb chose "Lists none, tables light" (D-70).** `tokens.css` is now a comment; this file stays as the record of what Kaleb compared.

**Open question:** row lines, on proposal A (ECH-527). **This option:** "No lines anywhere".
Shown for Kaleb to choose. It is not a decision and nothing here is released.

## What it shows

A exactly as built: no line between the job queue's rows or a table's rows. Rows separate by
space and a calm hover; the only line left in a table is the one under its header row.

## How it is built

`tokens.css` is one line, `@import url("../a-quiet-canvas/tokens.css")`. It exists so the compare
view can name the frame by its option, next to the two others. Nothing is copied from A.

Known gaps in A itself, left as built: A removes lines through `--border-width` in panes and the
registry table's `data-slot` rows, so rows that draw a fixed 1px line keep it. That is the static
`ud-table`, the task tool's rows (a faint line), the record's property rows and the floor's rows.
On the two compare screens, the job queue and the production table, A has no row lines.

## See it

`?page=ops-table&design=operations&theme=light&viewport=desktop&tokens=current&compare=1&frames=current:a-opt-lines-tables,current:a-opt-lines-none,current:a-opt-lines-all`
(also `page=ops-queue`, and `theme=dark`).
