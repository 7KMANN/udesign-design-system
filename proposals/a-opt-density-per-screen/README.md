# A option, density: set per screen by us

**Status: answered. Kaleb chose 44 default and 36 compact, as an app-wide Appearance setting (D-70).** `tokens.css` is now a comment; this file stays as the record of what Kaleb compared.

**Open question:** density, on proposal A (ECH-527). **This option:** "Set per screen by us".
Shown for Kaleb to choose. It is not a decision and nothing here is released.

## What it shows

We fix each screen's row height when we build it, 36, 44 or 48, and nobody switches. Shown on two
screens:

- the job queue at A's 44,
- the production table, a big table, at 36. Its header row stays A's 36.

No screen has a density control: the queue's select and the table's three-way choice are gone.
A mouse from md only: on touch and on a phone rows keep 44 (ban 20). The floor stays 56.

## How it is built

`tokens.css` starts with `@import url("../a-quiet-canvas/tokens.css")`, then adds only the rules
above, so A stays the single source. It reads two showcase hooks on the ops screens
(`showcase/src/pages/ops/`): `data-big-table` on the table's region and `data-density-control` on
every density control. In a product the builder would write the screen's density on its region
(`data-density="compact"`); the hook stands in for that here.

## See it

`?page=ops-table&design=operations&theme=light&viewport=desktop&tokens=current&compare=1&frames=current:a-opt-density-toggle,current:a-opt-density-one,current:a-opt-density-per-screen`
(also `theme=dark`).
