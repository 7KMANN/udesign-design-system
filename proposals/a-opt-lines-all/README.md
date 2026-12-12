# A option, rows: light lines everywhere

**Status: answered. Kaleb chose "Lists none, tables light" (D-70).** `tokens.css` is now a comment; this file stays as the record of what Kaleb compared.

**Open question:** row lines, on proposal A (ECH-527). **This option:** "Light lines everywhere".
Shown for Kaleb to choose. It is not a decision and nothing here is released.

## What it shows

B's ledger lines on A's canvas and panel: a light 1px line between every row, in lists and in
tables, in A's divider colour (`--border`: #e4ded0 light, #474036 dark).

- Tables: as "Lists none, tables light".
- Lists: wherever A removed the line, it comes back. A removes row lines by setting
  `--border-width` to 0 inside every pane; this option sets it back to 1px, so the job queue rows,
  the shortcut keycaps and the table's sticky edge draw their line again. Rows that kept a line
  under A (task rows, the record's property rows, the floor's rows) are unchanged.

## How it is built

`tokens.css` imports `../a-opt-lines-tables/tokens.css`, which imports A, then adds the one pane
rule. A stays the single source and the table rules live in one file.

## See it

`?page=ops-queue&design=operations&theme=light&viewport=desktop&tokens=current&compare=1&frames=current:a-opt-lines-tables,current:a-opt-lines-none,current:a-opt-lines-all`
(also `page=ops-table`, and `theme=dark`).
