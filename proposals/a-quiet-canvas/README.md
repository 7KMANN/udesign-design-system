# A. Quiet Canvas

**Status: in the base since v4.0.0 (D-69, `PROPOSED` until Kaleb approves the built pages).** Wave 1 built A into the operations profile: `tokens/functional.tokens.json` holds its values and `tokens/conditions.tokens.json` its pointer and density values, and the components take its rules in wave 1's later slices. `tokens.css` is now a comment, so an old link loads nothing. This file is the record of what A proposed; where the base differs (6px controls, the dark ladder, the field border, cell padding, row lines, density), `docs/research/2026-12-components/wave-1-plan.md` section 2 says why. The links below no longer show A over the old base: open the pages without `proposal=`.

**Pitch:** one white work panel inset on a warm stone canvas; lines nearly disappear, and the only strong marks left are the selection and the one action that commits work.

ECH-527, operations profile reskin. Direction A of `docs/research/2026-12-ops-reskin/synthesis.md` (sections 3.1 column A and 3.2). A proposal for Kaleb's visual review: not released, no product may adopt it.

**See it:** run the showcase and open `?page=ops-queue&proposal=a-quiet-canvas` (or pick "A. Quiet Canvas" in the Proposal control). The overlay is `tokens.css`, loaded after `dist/tokens.css`. It changes the operations profile only; presentation and the `--motion-*` roles are untouched.

## Open questions, shown as options

Kaleb asked to see these before choosing. Each option layers on this file through `@import`, so A stays the single source. None is a decision.

- **Row lines:** "Lists none, tables light" (`a-opt-lines-tables`), "No lines anywhere" (`a-opt-lines-none`, A as built), "Light lines everywhere" (`a-opt-lines-all`). Side by side: `?page=ops-table&design=operations&theme=light&viewport=desktop&tokens=current&compare=1&frames=current:a-opt-lines-tables,current:a-opt-lines-none,current:a-opt-lines-all`, and the same with `page=ops-queue`.
- **Density:** "44 default, 36 toggle on big tables" (`a-opt-density-toggle`), "One height, 44" (`a-opt-density-one`, A as built), "Set per screen by us" (`a-opt-density-per-screen`). Side by side: `?page=ops-table&design=operations&theme=light&viewport=desktop&tokens=current&compare=1&frames=current:a-opt-density-toggle,current:a-opt-density-one,current:a-opt-density-per-screen`.

## Who it is for

The owners and office staff at a desk with a mouse and keyboard, living in lists all day: the job queue, quotes, invoices, the production table. It trades box structure for calm, so it suits people who already know the screens. The press and other touch stations keep 44px and up, and the floor density (56px rows, 40px controls on a mouse, 52px on touch, 16px text) carries the shop floor.

## The look in five lines

1. The canvas (#f4f1ea, dark #11100e) holds the sidebar with no edge and one white work panel, 8px from the edges, 10px corners, a hairline rim.
2. The current page in the sidebar is a small white tab cut from the same material as the panel: the one memorable thing, and no accent in the chrome.
3. No row lines, no card borders: rows separate by whitespace and a calm hover (#f4f1ea), cards are one tone step from what they sit on.
4. Geist everywhere: 14/20 body, 13/18 secondary, 12/16 labels, headings at 600 only, figures tabular in Geist, mono only for codes like J-2418.
5. One control height on a mouse from md, 32px, toolbars and the compact size included; 44 on touch and below md, 40 on the floor. 44px rows, 36px header rows, 6/10 corners, 16px padding.

## Spec: today -> proposal

Light and dark values are the operations profile's. "Same" means the proposal keeps today's value.

| Token | Today, light | A, light | Today, dark | A, dark |
|---|---|---|---|---|
| `--background` (canvas) | #f4f1ea | same | #11100e | same |
| `--card`, `--shell-panel` (work panel) | #fff, transparent | #fff, `var(--card)` | #191714, transparent | #191714, `var(--card)` |
| `--sidebar` | #fff | #f4f1ea (on the canvas) | #13110f | #11100e |
| `--sidebar-border`, `--sidebar-border-width` | #d6cdb9, 1px | transparent, 0 | #524a3e, 1px | transparent, 0 |
| `--sidebar-accent` (current nav item) | #efe9dd | #fff (`var(--card)`) | #25211c | #191714 (`var(--card)`) |
| `--border` / `--border-color` (divider) | #d6cdb9 | #e4ded0 | #524a3e | #474036 |
| `--border-strong`, `--input` | #8a8172, #d6cdb9 | same | #786c5a, #786c5a | same |
| `--secondary` | #efe9dd | #e9e3d6 | #25211c | #2b2722 |
| `--muted` | #efe9dd | #f4f1ea | #25211c | #211e1a |
| `--muted-foreground` | #706759 | #685f52 | #c4b9a8 | same |
| `--interactive-hover` | #e4ded0 | #efe9dd on the canvas, sidebar and overlays; #f4f1ea in the work panel | #322d26 | #211e1a |
| `--interactive-pressed` | #d6cdb9 | #e4ded0 | #38322a | #25211c |
| `--interactive-selected` + bar | #f3ead9 + #9e7545 | same, 2px bar | #382f25 + #dec5a6 | same |
| Card in the work panel | white, strong border | #f4f1ea, no border, fields inside turn white | #191714, border | #11100e, no border |
| `--font-numeric` | JetBrains Mono, tabular | Geist, tabular (`--font-data` stays mono for codes) | same | same |
| `--text-display` / h1 / h2 / h3 | 24/700, 20/700, 17/600, 15/600 | 24/600 -0.02em, 20/600, 16/600, 14/600 | | |
| `--text-body`, `--text-sm`, `--text-xs` | 14, 14/20, 12/16 | 14/20, 13/18, 12/16 (the floor) | | |
| `--radius-sm` / `--radius` / `--radius-lg` | 0 / 0 / 0 | 4 / 6 / 10 | | |
| `--shadow-3` (overlays only) | `0 12px 32px -8px` ink 20% | 1px ink ring 7% + two soft layers | same as light | 1px #2b2722 ring + black 65% |
| `--shadow-1`, `--shadow-2` | none | none | | |
| `--surface-padding` | 12px | 16px | | |
| `--sidebar-width` | 14rem | 15rem (240px) | | |
| `--shell-inset` / `--shell-radius` | 0 / 0 | 8px / 10px | | |
| `--toolbar-height`, `--toolbar-padding-x` | 44, 16 | 44 (hairline included), 16 | | |
| `--control-height` / compact, mouse from md | 44 / 36 (36 in the toolbar) | 32 / 32 (32 in the toolbar): one height, Kaleb 2026-12-11 | | |
| `--control-height` / compact, touch or below md | 44 / 36, drawn at the 44 floor | 44 / 36, drawn at the 44 floor (same) | | |
| `--touch-target-min` | 44 | 32 on a mouse from md, 44 on touch and below md, 40 on the floor | | |
| `--control-padding-x` / compact | 16 / 12 | 12 / 10 | | |
| `--row-height` | 44 (plus padding) | 44, one density; floor 56 (60 on touch) | | |
| Header row | 44 | 36 | | |
| `--cell-padding-x` / `-y` | 16 / 12 | 12 / 8 | | |
| `--nav-item-height` | 44 | 32 on a mouse, 44 on touch, 40 floor | | |
| `--focus-ring-width` / `-offset` | 2 / 2 | 2 / 1 | | |
| `--content-max` | none | 64rem | | |
| `--peek-width` | 20rem | `min(50%, max(22rem, 100% - 44rem))` | | |
| `--border-width` | 1px | 1px; 0 inside panes (no row lines) | | |
| `--task-radius`, `--task-row-height` (task scenario) | 6px, 48px | `var(--radius)` (6px), 44px | | |
| `data-density` compact / comfortable | nothing defined | pinned to the same 44px row on purpose | | |
| `data-density="floor"` | nothing defined | rows 56, controls 40 (compact and toolbar too), nav 40, toolbar 56, text 16, padding 20; on touch rows 60, controls 52 (compact 48) | | |

### Where this departs from the brief, and why

- **Pressed is #e4ded0, not #efe9dd.** #efe9dd is already the hover on the canvas and in the sidebar, and a pressed step must differ from the hover and from the secondary fill (at least 1.03:1, `tests/contrast.test.mjs`). One pressed value now serves both surfaces.
- **The secondary fill is #e9e3d6, a new warm step.** It sits between #efe9dd and #e4ded0 so it differs from every hover and pressed value on both surfaces (1.06, 1.05, 1.13). A secondary button lightens slightly on hover in the panel.
- **Controls are 6px, not 4.** Button, Input and the selects read `--radius`, the same token as nav items. Splitting them needs a component change (below).
- **The peek is 22rem at a 1280px window, not 50%.** A queue row (title, method chips, status column, assignee column) needs about 44rem. A 50% peek at 1280 truncated every title. It grows with the window (about 44% at 1500px) and reaches half the panel from about 1660px; it never takes more than half.
- **Muted text is #685f52, a shade darker than #706759,** so it holds 4.5:1 on the pressed step and the secondary fill too.

## What it supersedes (synthesis 3.2 and 3.5)

- **Supersedes:** D-11 (needs Kaleb's own words: it is his dictated conviction), D-19 items 2 (0px) and 4 (mono figures), D-27 items 1-2 including "Rejected: 16px", D-28 (rows move from padding to `--row-height`).
- **Amends:** D-20 (inset work panel, sidebar without an edge, panes no longer butting on the viewport), D-33 and ban 20 (one control height of 32 on a fine pointer from md, toolbars and the compact size included, Kaleb's answer of 2026-12-11, "32 everywhere on a mouse"; 44 on touch and below md stays; 40 on the floor), D-41 / Δ-25 (close-button room recomputed for 32px controls), D-65 departures 1, 5 and 11 into the base (6px on what you touch, Geist counts, 44px rows). A retires the task scenario as a separate look; this overlay only folds its radius and row height in.
- **Keeps:** D-02, D-07/D-08, D-09 (the accent never in chrome), D-21, D-23 and bans 7 and 10 (warm stone only, Linear's cool base is not copied), D-35/36/42, D-50, ban 12, ban 24, Δ-22/Δ-23, and every `--motion-*` role.

## Contrast

Computed with WCAG relative luminance for every text and surface pair the overlay changes or creates, in both themes. Text 4.5:1, focus ring and marks 3:1, the hover and pressed ladder 1.03:1. Script: WCAG 2.x formula, the same one as `tests/contrast.test.mjs`. 93 pairs, 0 fail. The two panel-against-canvas rows have no threshold: they show how little the tone step alone carries, which is why the panel has a hairline rim.

| Theme | Pair | Colours | Ratio | Needs | Result |
|---|---|---|---|---|---|
| light | body text | #1b1b1b on panel, card, popover, nav current #ffffff | 17.22:1 | 4.5:1 | pass |
| light | body text | #1b1b1b on canvas, sidebar, panel hover, muted, card in panel #f4f1ea | 15.27:1 | 4.5:1 | pass |
| light | body text | #1b1b1b on hover on canvas and in sidebar #efe9dd | 14.25:1 | 4.5:1 | pass |
| light | body text | #1b1b1b on secondary fill #e9e3d6 | 13.47:1 | 4.5:1 | pass |
| light | body text | #1b1b1b on pressed #e4ded0 | 12.84:1 | 4.5:1 | pass |
| light | body text | #1b1b1b on selected #f3ead9 | 14.42:1 | 4.5:1 | pass |
| light | muted text | #685f52 on panel, card, popover, nav current #ffffff | 6.27:1 | 4.5:1 | pass |
| light | muted text | #685f52 on canvas, sidebar, panel hover, muted, card in panel #f4f1ea | 5.56:1 | 4.5:1 | pass |
| light | muted text | #685f52 on hover on canvas and in sidebar #efe9dd | 5.19:1 | 4.5:1 | pass |
| light | muted text | #685f52 on secondary fill #e9e3d6 | 4.91:1 | 4.5:1 | pass |
| light | muted text | #685f52 on pressed #e4ded0 | 4.68:1 | 4.5:1 | pass |
| light | muted text | #685f52 on selected #f3ead9 | 5.25:1 | 4.5:1 | pass |
| light | warning text (overdue) | #6f4700 on panel, card, popover, nav current #ffffff | 8.15:1 | 4.5:1 | pass |
| light | danger text | #8c2d26 on panel, card, popover, nav current #ffffff | 8.34:1 | 4.5:1 | pass |
| light | accent text | #75522e on panel, card, popover, nav current #ffffff | 6.99:1 | 4.5:1 | pass |
| light | warning text (overdue) | #6f4700 on canvas, sidebar, panel hover, muted, card in panel #f4f1ea | 7.22:1 | 4.5:1 | pass |
| light | danger text | #8c2d26 on canvas, sidebar, panel hover, muted, card in panel #f4f1ea | 7.39:1 | 4.5:1 | pass |
| light | accent text | #75522e on canvas, sidebar, panel hover, muted, card in panel #f4f1ea | 6.20:1 | 4.5:1 | pass |
| light | warning text (overdue) | #6f4700 on hover on canvas and in sidebar #efe9dd | 6.74:1 | 4.5:1 | pass |
| light | danger text | #8c2d26 on hover on canvas and in sidebar #efe9dd | 6.90:1 | 4.5:1 | pass |
| light | accent text | #75522e on hover on canvas and in sidebar #efe9dd | 5.78:1 | 4.5:1 | pass |
| light | warning text (overdue) | #6f4700 on selected #f3ead9 | 6.82:1 | 4.5:1 | pass |
| light | danger text | #8c2d26 on selected #f3ead9 | 6.98:1 | 4.5:1 | pass |
| light | accent text | #75522e on selected #f3ead9 | 5.86:1 | 4.5:1 | pass |
| light | focus ring | #9e7545 on panel, card, popover, nav current #ffffff | 4.13:1 | 3:1 | pass |
| light | focus ring | #9e7545 on canvas, sidebar, panel hover, muted, card in panel #f4f1ea | 3.66:1 | 3:1 | pass |
| light | focus ring | #9e7545 on hover on canvas and in sidebar #efe9dd | 3.42:1 | 3:1 | pass |
| light | focus ring | #9e7545 on secondary fill #e9e3d6 | 3.23:1 | 3:1 | pass |
| light | focus ring | #9e7545 on pressed #e4ded0 | 3.08:1 | 3:1 | pass |
| light | focus ring | #9e7545 on selected #f3ead9 | 3.46:1 | 3:1 | pass |
| light | selection bar | #9e7545 on selected #f3ead9 | 3.46:1 | 3:1 | pass |
| light | ladder: panel hover vs panel | #f4f1ea on panel #ffffff | 1.13:1 | 1.03:1 | pass |
| light | ladder: panel hover vs secondary | #f4f1ea on secondary #e9e3d6 | 1.13:1 | 1.03:1 | pass |
| light | ladder: pressed vs panel hover | #e4ded0 on panel hover #f4f1ea | 1.19:1 | 1.03:1 | pass |
| light | ladder: pressed vs secondary | #e4ded0 on secondary #e9e3d6 | 1.05:1 | 1.03:1 | pass |
| light | ladder: canvas hover vs canvas | #efe9dd on canvas #f4f1ea | 1.07:1 | 1.03:1 | pass |
| light | ladder: canvas hover vs panel (overlays) | #efe9dd on panel #ffffff | 1.21:1 | 1.03:1 | pass |
| light | ladder: canvas hover vs secondary | #efe9dd on secondary #e9e3d6 | 1.06:1 | 1.03:1 | pass |
| light | ladder: pressed vs canvas hover | #e4ded0 on canvas hover #efe9dd | 1.11:1 | 1.03:1 | pass |
| light | ladder: selected vs panel hover | #f3ead9 on panel hover #f4f1ea | 1.06:1 | 1.03:1 | pass |
| light | nav current vs sidebar hover | #ffffff on canvas hover #efe9dd | 1.21:1 | 1.03:1 | pass |
| light | panel vs canvas (no line) | #ffffff on canvas #f4f1ea | 1.13:1 | 1:1 | pass |
| dark | body text | #f4f1ea on canvas, sidebar, card in panel #11100e | 16.86:1 | 4.5:1 | pass |
| dark | body text | #f4f1ea on panel, card, popover, nav current #191714 | 15.86:1 | 4.5:1 | pass |
| dark | body text | #f4f1ea on hover, muted #211e1a | 14.71:1 | 4.5:1 | pass |
| dark | body text | #f4f1ea on pressed #25211c | 14.18:1 | 4.5:1 | pass |
| dark | body text | #f4f1ea on secondary fill #2b2722 | 13.15:1 | 4.5:1 | pass |
| dark | body text | #f4f1ea on selected #382f25 | 11.62:1 | 4.5:1 | pass |
| dark | muted text | #c4b9a8 on canvas, sidebar, card in panel #11100e | 9.83:1 | 4.5:1 | pass |
| dark | muted text | #c4b9a8 on panel, card, popover, nav current #191714 | 9.24:1 | 4.5:1 | pass |
| dark | muted text | #c4b9a8 on hover, muted #211e1a | 8.58:1 | 4.5:1 | pass |
| dark | muted text | #c4b9a8 on pressed #25211c | 8.27:1 | 4.5:1 | pass |
| dark | muted text | #c4b9a8 on secondary fill #2b2722 | 7.66:1 | 4.5:1 | pass |
| dark | muted text | #c4b9a8 on selected #382f25 | 6.78:1 | 4.5:1 | pass |
| dark | warning text (overdue) | #ecc274 on canvas, sidebar, card in panel #11100e | 11.35:1 | 4.5:1 | pass |
| dark | danger text | #f0a59d on canvas, sidebar, card in panel #11100e | 9.58:1 | 4.5:1 | pass |
| dark | accent text | #dec5a6 on canvas, sidebar, card in panel #11100e | 11.45:1 | 4.5:1 | pass |
| dark | warning text (overdue) | #ecc274 on panel, card, popover, nav current #191714 | 10.68:1 | 4.5:1 | pass |
| dark | danger text | #f0a59d on panel, card, popover, nav current #191714 | 9.01:1 | 4.5:1 | pass |
| dark | accent text | #dec5a6 on panel, card, popover, nav current #191714 | 10.77:1 | 4.5:1 | pass |
| dark | warning text (overdue) | #ecc274 on hover, muted #211e1a | 9.91:1 | 4.5:1 | pass |
| dark | danger text | #f0a59d on hover, muted #211e1a | 8.36:1 | 4.5:1 | pass |
| dark | accent text | #dec5a6 on hover, muted #211e1a | 9.99:1 | 4.5:1 | pass |
| dark | warning text (overdue) | #ecc274 on selected #382f25 | 7.83:1 | 4.5:1 | pass |
| dark | danger text | #f0a59d on selected #382f25 | 6.60:1 | 4.5:1 | pass |
| dark | accent text | #dec5a6 on selected #382f25 | 7.89:1 | 4.5:1 | pass |
| dark | focus ring | #dec5a6 on canvas, sidebar, card in panel #11100e | 11.45:1 | 3:1 | pass |
| dark | focus ring | #dec5a6 on panel, card, popover, nav current #191714 | 10.77:1 | 3:1 | pass |
| dark | focus ring | #dec5a6 on hover, muted #211e1a | 9.99:1 | 3:1 | pass |
| dark | focus ring | #dec5a6 on pressed #25211c | 9.63:1 | 3:1 | pass |
| dark | focus ring | #dec5a6 on secondary fill #2b2722 | 8.93:1 | 3:1 | pass |
| dark | focus ring | #dec5a6 on selected #382f25 | 7.89:1 | 3:1 | pass |
| dark | ladder: hover vs canvas | #211e1a on canvas #11100e | 1.15:1 | 1.03:1 | pass |
| dark | ladder: hover vs panel | #211e1a on panel #191714 | 1.08:1 | 1.03:1 | pass |
| dark | ladder: hover vs secondary | #211e1a on secondary #2b2722 | 1.12:1 | 1.03:1 | pass |
| dark | ladder: pressed vs hover | #25211c on hover #211e1a | 1.04:1 | 1.03:1 | pass |
| dark | ladder: pressed vs secondary | #25211c on secondary #2b2722 | 1.08:1 | 1.03:1 | pass |
| dark | ladder: selected vs hover | #382f25 on hover #211e1a | 1.27:1 | 1.03:1 | pass |
| dark | nav current vs sidebar hover | #191714 on hover #211e1a | 1.08:1 | 1.03:1 | pass |
| dark | panel vs canvas (edge #2b2722 carries it) | #191714 on canvas #11100e | 1.06:1 | 1:1 | pass |
| dark | panel edge vs canvas | #2b2722 on canvas #11100e | 1.28:1 | 1:1 | pass |
| light | task mark day | #0f7a6c on canvas hover #efe9dd | 4.32:1 | 3:1 | pass |
| light | task mark business | #2e5fbf on canvas hover #efe9dd | 4.96:1 | 3:1 | pass |
| light | task mark ideas | #b03a86 on canvas hover #efe9dd | 4.58:1 | 3:1 | pass |
| light | task mark dev | #6a7414 on canvas hover #efe9dd | 4.21:1 | 3:1 | pass |
| light | task mark priority | #c4321f on canvas hover #efe9dd | 4.54:1 | 3:1 | pass |
| light | task mark tick | #8a6230 on canvas hover #efe9dd | 4.49:1 | 3:1 | pass |
| dark | task mark day | #4fc7b2 on hover #211e1a | 8.02:1 | 3:1 | pass |
| dark | task mark business | #7fa6f0 on hover #211e1a | 6.81:1 | 3:1 | pass |
| dark | task mark ideas | #e58ac4 on hover #211e1a | 6.93:1 | 3:1 | pass |
| dark | task mark dev | #b9c25a on hover #211e1a | 8.64:1 | 3:1 | pass |
| dark | task mark priority | #ff8a75 on hover #211e1a | 7.23:1 | 3:1 | pass |
| dark | task mark tick | #dec5a6 on hover #211e1a | 9.99:1 | 3:1 | pass |

## Needs a component change

Tokens cannot reach these; the overlay does not work around them.

1. **Row dividers have no token of their own.** The queue's rows draw `--border-width`, so the overlay sets `--border-width: 0` inside panes. That also removes the keycap borders in the shortcut hint and the line OpsTable draws at the edge of its sticky columns when the table scrolls sideways. Wanted: `--row-divider` and `--row-divider-width`, read by rows only.
2. **Controls and nav items share `--radius`.** Button, Input, Textarea, SelectTrigger and NativeSelect should read a `--control-radius` (4px here), leaving `--radius` (6px) to nav items and chips.
3. **Field block padding is a literal `py-2`.** NativeSelect clipped its text at A's small heights until the overlay zeroed it; Input and Textarea keep `py-2`. Wanted: `--field-padding-y`.
4. **Focus offset is a literal in Pressable, Tabs and others.** Only Button reads `--focus-ring-offset` through the overlay; rows and tabs keep a 2px offset.
5. **Badges and chips are `rounded-full` literals.** Direction A puts chips at 6px; they stay pills.
6. **Rows have no radius and run edge to edge.** Linear's inset hover pill (6px, inset from the panel edge) needs a row inset and a `--row-radius`.
7. **AppShell does not set the body size.** The queue page renders row titles at the browser's 16px because nothing on the shell sets `font-size: var(--text-body)`; OpsTable sets it on its own shell. AppShell should.
8. **The peek needs progressive disclosure, not just a width.** At 44rem and below, the row should drop the assignee name and fold the status into the meta line (Plane keeps 240px for the title), so the peek can reach 50% at 1280.
9. **The sidebar does not collapse or resize.** Linear collapses at 880px or less and resizes 192-330px. From 768 to about 1000px the 240px sidebar plus an open peek leaves the list about 325px.
10. **The sidebar's lockup row is centred on toolbar plus inset**, so it sits 4px above the toolbar title. The row needs `padding-top: var(--shell-inset)` (showcase pages).
11. **Dialogs, sheets and popovers have no `data-slot`.** They keep the canvas ladder (hover #efe9dd on white), not the panel's calmer #f4f1ea.
12. **AppShell should own the panel's rim and clipping.** The overlay adds the hairline edge and `overflow: hidden` through data-slot rules.
13. **Showcase only:** the dashboard's `.metric-card > strong` reads `--font-data`, so its big figures stay mono; it should read `--font-numeric`. 0.5px hairlines on 2x screens (Linear) are out of reach while registry borders are Tailwind 1px literals.

## Becomes a token at release

Each rule below targets a `data-slot` or a `ud-*` class because no token exists yet. Each one becomes the token named.

| Rule in `tokens.css` | Becomes |
|---|---|
| `[data-slot="app-shell-toolbar"]`, `[data-slot="app-shell-panes"]` set `--interactive-hover` / `--interactive-pressed` from `--panel-hover` / `--panel-pressed` | `--panel-hover`, `--panel-pressed`, set by AppShellPanes and AppShellToolbar |
| `[data-slot="app-shell-pane"] { --border-width: 0 }` | `--row-divider-width: 0` |
| `[data-slot="table-row"]`, `[data-slot="table-cell"]` bottom border transparent | `--row-divider: transparent` |
| `[data-slot="table-header"] [data-slot="table-head"]` 36px with one line | `--header-row-height: 36px`, `--header-divider` |
| `[data-slot="card"]`, `.ud-card` border transparent | `--card-border: transparent` |
| A card inside `[data-slot="app-shell-panes"]`: `--panel-card` fill, `--background` reset to white, canvas ladder back | `--card-on-panel` surface role with its own hover and field tokens |
| From md: toolbar and panes get a 1px `--shell-edge` rim, panes `overflow: hidden`; below md panes take `--shell-panel` | `--shell-edge`, AppShell clipping, `--shell-panel` at every width |
| `[data-slot="native-select"] > select { padding-block: 0 }` | `--field-padding-y` |
| `[data-slot="button"]:focus-visible` reads `--focus-ring-width` / `--focus-ring-offset` | the registry reads both tokens everywhere |
| `.ud-display`, `.ud-h1`, `.ud-h2`, `.ud-h3`, `.ud-body`, `.ud-label` weight, size, leading and tracking | `--fw-heading: 600`, `--tracking-display: -0.02em`, `--text-*-leading` per role |
| Tokens the overlay introduces: `--canvas-hover`, `--canvas-pressed`, `--panel-hover`, `--panel-pressed`, `--panel-card`, `--shell-edge` | kept under those names |

## Honest critique

- **Works:** the "too much" is gone wherever tokens reach. No box around every region, no row lines, a light divider, 6/10 corners, Geist figures instead of mono, 16px padding. The queue reads as a calm list where the brass selection bar and the one commit button are the only strong marks.
- **Works:** the panel and the white "you are here" tab in the sidebar give the screen a clear shape in both themes. Dark mode holds up because the panel's #2b2722 rim carries what a 1.06:1 tone step cannot.
- **Does not:** it is the most generic of the directions, as the synthesis warned. Squint and it is Linear or Plane in warm stone. The identity rests on the stone tone and brass alone; nothing in it says "workshop".
- **Does not:** the direction's own numbers fight each other. The 50% peek truncates every queue title at 1280, so it ships at 22rem there. Pressed #efe9dd collides with the canvas hover, so it is #e4ded0. A dedicated secondary step (#e9e3d6) had to be invented. And the density switch does nothing by design: the owner will press Compact and see no change.
- **Does not:** stone cards inside the white panel bring soft boxes back on the record and floor pages (better than lines, still blocks). A as first built dropped toolbar and compact controls to 28px, small targets for a mouse at the end of a long day; Kaleb's answer of 2026-12-11 ("32 everywhere on a mouse") removed them, and every control on a desk is now 32. The cost: a toolbar holds a little less before it has to move a control into a menu. And queue titles at the browser's 16px (component gap 7) blunt the 14/13 hierarchy the type scale was meant to create.
