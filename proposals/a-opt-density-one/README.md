# A option, density: one height, 44 (A as built)

**Status: answered. Kaleb chose 44 default and 36 compact, as an app-wide Appearance setting (D-70).** `tokens.css` is now a comment; this file stays as the record of what Kaleb compared.

**Open question:** density, on proposal A (ECH-527). **This option:** "One height, 44".
Shown for Kaleb to choose. It is not a decision and nothing here is released.

## What it shows

A exactly as built: 44px rows on every screen, 56 on the floor. A pins `data-density="compact"`
and `"comfortable"` to the same 44px row, so the table's Compact, Default and Comfortable choice
and the queue's row density select are still there but change nothing (A's own critique says so).

## How it is built

`tokens.css` is one line, `@import url("../a-quiet-canvas/tokens.css")`. It exists so the compare
view can name the frame by its option, next to the two others. Nothing is copied from A.

## See it

`?page=ops-table&design=operations&theme=light&viewport=desktop&tokens=current&compare=1&frames=current:a-opt-density-toggle,current:a-opt-density-one,current:a-opt-density-per-screen`
(also `theme=dark`).
