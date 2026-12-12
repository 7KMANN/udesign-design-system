# A option, rows: lists none, tables light

**Status: in the base since v4.0.0: Kaleb chose it, "Lists none, tables light (Recommended)" (D-70).** `tokens.css` is now a comment; this file stays as the record of what Kaleb compared.

**Open question:** row lines, on proposal A (ECH-527). **This option:** "Lists none, tables light".
Shown for Kaleb to choose. It is not a decision and nothing here is released.

## What it shows

- Lists keep A's rows as A draws them: the job queue and its pressable rows have no line.
- Data tables with many columns get a light 1px line between rows: the registry `Table`
  (`[data-slot="table"]`) and the static `ud-table`, so the production table screen. The line is
  A's divider, `--border`: #e4ded0 light, #474036 dark. The table's last row has none.
- Because A zeroes `--border-width` in the whole pane, the table reads 1px again, so a table that
  scrolls sideways shows the edge of its sticky columns once more.

## How it is built

`tokens.css` starts with `@import url("../a-quiet-canvas/tokens.css")`, then adds only the rules
above: A stays the single source, and a change to A shows here too. "Light lines everywhere"
(`a-opt-lines-all`) imports this file and adds the list lines.

## See it

Compare the three row-line options on one screen (port 3000 when `npm run dev` runs):

- `?page=ops-table&design=operations&theme=light&viewport=desktop&tokens=current&compare=1&frames=current:a-opt-lines-tables,current:a-opt-lines-none,current:a-opt-lines-all`
- the same with `page=ops-queue`, and `theme=dark` for the dark theme.
