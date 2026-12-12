# A option, density: 44 default, 36 toggle on big tables

**Status: in the base since v4.0.0, changed: Kaleb chose 44 default and 36 compact, but as an app-wide Appearance setting on the document root rather than a switch on a table (D-70).** `tokens.css` is now a comment; this file stays as the record of what Kaleb compared.

**Open question:** density, on proposal A (ECH-527). **This option:** "44 default, 36 toggle on
big tables". Shown for Kaleb to choose. It is not a decision and nothing here is released.

## What it shows

- Every screen opens at A's 44px rows. The floor stays 56.
- A big table, one with many columns such as the production table, has a "Compact rows" switch
  in the bar above it, marked "for you, on this table". On, that table's rows are 36px, for that
  person only. Nothing else changes.
- The header row stays 36 in both states: it holds the 32px sort buttons with room for their
  focus ring. At 32 the buttons would fill it edge to edge.
- A mouse from md only. On touch and on a phone (where the table is cards) there is no switch and
  rows keep 44 (ban 20).
- No other density control: the job queue's row density select and the table's three-way choice
  are gone.
- In a product the switch would be remembered for each person and each table. In the showcase it
  lasts as long as the page.

## How it is built

`tokens.css` starts with `@import url("../a-quiet-canvas/tokens.css")`, then adds only the rules
above, so A stays the single source. It reads three showcase hooks on the ops screens
(`showcase/src/pages/ops/`): `data-big-table` on the table's region, `data-density-switch` on the
switch (hidden unless an option shows it), and `data-density-control` on every other density
control. The switch is a registry `Switch` bound to the page's existing density state: the
existing control is a three-way choice, and a stylesheet cannot redraw it as a switch.

## See it

`?page=ops-table&design=operations&theme=light&viewport=desktop&tokens=current&compare=1&frames=current:a-opt-density-toggle,current:a-opt-density-one,current:a-opt-density-per-screen`
(also `theme=dark`). Click the switch in the first frame to see 36px rows.
