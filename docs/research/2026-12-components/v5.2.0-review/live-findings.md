# v5.2.0 polish review: the operations screens, shot live

ECH-527. Code reviewed: `udesign-design-system` at `db761fc` (v5.1.0), in a detached worktree of `feat/v4-waves`. Showcase served on 127.0.0.1:4280, profile operations, `tokens=current`, `document.fonts.ready` awaited before each shot.

**Shots** are in `live/` beside this file:
- `ops-<page>-<light|dark>-<1280|375>`: the six ops pages.
- `wb-<part>-<w>-tNN`: workbench tiles.
- `ex-<part>-<example>-<w>`: one workbench example.
- `s-queue-*`: queue states.
- `z-*`: zooms at 2×.
- `metric-row-*`: metric cards placed in a row on the record page.

Coordinates are CSS px in the shot. A `t01` suffix means the shot is the first tile of a tall page.

**Tool usage** counts the files in each tool that import the part, outside `components/ui`, on 2026-12-19:
- **GV**: GlobalVision
- **BQ**: Boutique
- **DP**: udesign-downpage
- **XK**: XKEYLOCAL

**Ranking**: most visible first. Each entry says whether it touches an approved rule. v5.2.0 allows no new rule fights. **P-01 surfaces a conflict that already exists between approved rules; it needs Kaleb's call.**

---

## P-01: Ticked checkboxes are filled with the accent, so a column of ticks becomes a column of gold squares

**Where:**
- `ops-costs-light-1280`: the "Billable" column shows 9 gold boxes.
- `ex-data-table-ticked-bulk-bar-1280`: 3 ticked rows show 3 gold boxes plus the gold bulk-bar count.
- `s-queue-1280-ticked`, `s-queue-375-ticked`: the ticked rows.

**What's wrong:**
- The accent is meant to mark the one thing to do on a screen. Here it marks every "yes" in a column, so the eye lands on data rather than on the action.
- On the costs page the gold squares outnumber everything else on the page.

**Rule conflict:**
- D-84 says a ticked box takes "the primary fill when ticked".
- DESIGN.md "A repeated element never carries the accent" (D-09) says the opposite for a repeated element.
- So do ListRow's ticked row ("Never the accent", Δ-215) and Δ-190's tile ("never the accent").
- A checkbox in a row or a column is a repeated element.

**Fix:** `registry/new-york/ui/checkbox.tsx` line 54. The checked box becomes ink:
- `group-data-[checked]:border-[var(--foreground)] group-data-[checked]:bg-[var(--foreground)]`, with the tick in `text-[var(--background)]`.
- Hover and press (line 51) step to `--foreground` at 88% (`color-mix(in oklab, var(--foreground) 88%, var(--background))`) instead of `--primary-hover`/`--primary-pressed`.
- The static twin needs the same change: `.ud-checkbox:checked` in `css/components.css` (about lines 1972–2037).
- Re-run `tests/contrast.test.mjs`. Ink on the panel is about 17:1, so it clears 3:1 with room to spare.

**Tools:** checkbox is used by GV 27, BQ 2, DP 1 and XK 1. Every tool sees it.

**Risk:** Medium. It amends D-84, so the approval tool needs a line for it. The change is visual only, with no API change.

**Recommended:** ink, as above. That is how Linear draws it: calm, and it still reads as "on".

**Alternative:** keep the accent only for a single checkbox in a form (a consent tick) through a `tone="accent"` prop. This adds an option and keeps two looks, so I would not.

---

## P-02: Metric cards in a row read as one block (the planned v5.2.0 item)

**Where:**
- `metric-row-light-1280`, `metric-row-dark-1280`, `metric-row-light-375`, `metric-row-dark-375`: MetricCards inside a Card, and straight on the panel.
- `ex-metric-card-a-long-label-and-figure-375`.

**What's wrong:**
- Inside a Card, each MetricCard fills with `--panel-card`. That is the outer card's own colour (`rgb(244,241,234)` on `rgb(244,241,234)`, and `#11100e` on `#11100e` in dark). The tiles merge into one slab, and only the gap hints at four figures.
- This is also a card inside a card, which D-71 forbids.
- Straight on the panel the tiles separate in light (1.13:1) but barely in dark (1.06:1).
- The figure is `text-2xl` (24px). That is off the token scale and larger than the page's h1 (20px in operations).

**Fix:** `registry/new-york/ui/metric-card.tsx` and `css/components.css`.
- Mark the root: `<Card data-metric …>`.
- A MetricCard nested in a Card is a flat figure, not a card:
  ```css
  :where([data-slot="card"], .ud-card) [data-metric] {
    background: none;
    border-radius: 0;
    padding-inline: var(--space-4);
  }
  :where([data-slot="card"], .ud-card) [data-metric] + [data-metric] {
    border-inline-start: 1px solid var(--border);
  }
  ```
- Under 640px the row becomes a 2-column grid. Put the rule between the columns, plus `--row-divider` between the rows.
- The value takes `text-[length:var(--text-h1)]` (20px) instead of `text-2xl`.
- On the bare panel, keep the tile and the 12px gap. The dark step is P-05.

**Tools:** metric-card is used by GV 3, BQ 1 (organizer `Totals.tsx`) and DP 1.

**Risk:** Low. CSS only, no new prop.

**Recommended:** flat figures with hairline rules inside a card.

**Alternative:** keep the tiles and give the nested one `--card-fill: var(--panel-card-field)`, one tone step off (D-71's own recipe). It is still a box in a box, which Kaleb dislikes.

---

## P-03: The data table draws an empty checkbox on every row at rest

**Where:**
- `ops-table-dark-1280`: 18 outlined boxes down the left edge, the loudest thing on the page in dark.
- `ops-table-light-1280`.
- `wb-data-table-1280-t01`.

**What's wrong:**
- The list hides its checks at rest (Δ-215, from Kaleb's own complaint: "the checkboxes … use horizontal space and really breaks the view"). The table, the list's sibling, does not.
- A column of `--border-strong` (3:1) outlines is visual noise that carries no data.

**Fix:** `registry/new-york/ui/data-table.tsx` (`checkColumn`, line 211) plus a CSS rule. Keep the column's width so that nothing moves.
```css
@media (hover: hover) and (pointer: fine) and (min-width: 768px) {
  [data-slot="data-table"]:not([data-selecting]) tbody tr:not(:hover):not(:focus-within) [data-slot="checkbox"],
  [data-slot="data-table"]:not([data-selecting]):not(:hover) thead [data-slot="checkbox"] {
    opacity: 0;
  }
}
```
- `data-selecting` goes on the table while any row is ticked.
- Fade in on `--motion-duration-fast`.

**Tools:** data-table is used by GV 3, BQ 3 and DP 1.

**Risk:** Low to medium. It is less discoverable on a mouse, but hover and the keys show the check, as in the list. It extends Δ-215 from lists to tables, so log it as an amendment to the selection rule at DESIGN.md line 579.

**Recommended:** hide at rest, as above.

**Alternative:** keep the boxes and draw unticked ones at rest in `--border`. That fails 3:1 for a control boundary (WCAG 1.4.11), so no.

---

## P-04: The queue spends a whole band on a sort sentence and a keycap legend

**Where:**
- `ops-queue-light-1280`: the band at y≈100–128, "14 jobs, soonest due first" plus J, K, X, Enter and Esc in 5 keycap boxes.
- `s-queue-1280-filtered`: 172px of chrome before the first row once a filter is set.
- `s-queue-1280-empty`: the band says "0 jobs, soonest due first" above the empty state.

**What's wrong:**
- It is a third chrome band under the header and the tabs.
- The five keycaps are five more boxes that a regular user reads once and never needs again.
- The sentence restates the sort that the Display menu already holds.
- On an empty list it contradicts the empty state.

**Fix:**
- `showcase/src/pages/ops/OpsQueue.tsx`: remove `<ShortcutHint/>` (lines 335–347) from the band. The keys stay findable in the command palette or a "?" sheet, plus `aria-keyshortcuts` on the list.
- Keep the count only when a filter or search is set ("3 of 14 jobs"). Drop the sort words (line 504) and hide the band when the count is 0.

**Tools:** the showcase reference screen, which tools copy for their queues (GV).

**Risk:** Low.

**Recommended:** remove the legend, and show the count only when filtered.

**Alternative:** keep a single muted "?" key hint at the band's end.

---

## P-05: Dark mode fills are too faint and its lines are too loud

**Where:**
- `ops-queue-dark-1280` and `z-queue-current-dark`: the open row is barely marked.
- `ops-board-dark-1280`: the columns barely show against the panel.
- `ops-floor-dark-1280`: the Artwork box reads as a near-black hole.
- `ops-table-dark-1280`: the row dividers are the strongest element.

**What's wrong:** measured contrast (tokens in `tokens/functional.tokens.json`, dark block, about lines 150–175):

| Pair | Dark | Light |
|---|---|---|
| Hover or current row (`#221f1b`) on the panel (`#191714`) | 1.09:1 | 1.21:1 |
| Card in a panel (`--panel-card` = `#11100e`, darker than the panel) | 1.06:1 |: |
| Board column (`#1e1b18`) on the panel | 1.04:1 |: |
| Divider (`#474036`) on the panel | 1.75:1 | 1.34:1 |

- The calm model is "tone, not line". In dark mode the lines outrank the tones, and cards sink (darker) instead of lifting.

**Fix (dark values):**

| Token | Now | Proposed | Contrast on the panel |
|---|---|---|---|
| `panel-hover` / `canvas-hover` | `#221f1b` | `#28241f` | 1.16:1 |
| `panel-pressed` / `canvas-pressed` | `#27231f` | `#2e2a24` |: |
| `panel-card` | `{role.background}` | `#211e1a` (lighter than the panel) | 1.08:1 |
| `board-column` / `muted` | `#1e1b18` | `#211e1a` |: |
| `border` (and `row-divider`) | `#474036` | `#3d362d` | 1.50:1 |

- Re-run `tests/contrast.test.mjs` and update the `$description` ratios.

**Tools:** every tool in dark (GV, BQ, DP, XK).

**Risk:** Medium. These are tokens, and they move every dark screen. `border-strong` stays as it is, so 3:1 holds.

**Recommended:** all five token moves together, as one "dark tone ladder" approval.

**Alternative:** only the hover and divider moves. That fixes the row lists and leaves the card sink.

---

## P-06: At 375 the check's focus ring touches the job title and is clipped on the left

**Where:**
- `s-queue-375-check-ring`: the ring box spans x = −2 to 42 and the title starts at 42, so the gap is 0. The left edge is cut by the screen.
- `s-queue-1280-check-ring`: the gap is 6px.

**What's wrong:**
- The ring is drawn on the 44px hit box, inset by its own width. On a phone that box is wider than the space the queue's 12px padding leaves, so the ring sits on the title's first letter and falls off the screen edge.
- The check is centred on the two-line row, between the title and the meta line, so it belongs to neither.

**Fix:** `css/components.css` about lines 2212–2282.
- Move the ring from the box to the visible 20px square:
  ```css
  .ud-list-row > .ud-list-row-check:not([data-check="custom"]) :focus-visible { outline: none; }
  .ud-list-row-check :focus-visible [data-slot="checkbox-box"] {
    outline: var(--focus-ring-width) solid var(--interactive-focus);
    outline-offset: 2px;
    border-radius: var(--radius);
  }
  ```
  That gives 28px of ring inside the 44px box, so it stays inside the row and the rule "a list that clips never cuts it off" still holds.
- Under 768px, set the check's block start to the title line's centre (the row's top padding plus half of `--text-body-leading`) instead of centring it on the row.
- Same in the static twin.

**Tools:** list-row is used by GV 15, BQ 1 and DP 1.

**Risk:** Low.

**Recommended:** ring on the square, check on the title line.

**Alternative:** widen `--list-row-check-room` on phones. That costs title width, which is what Kaleb objected to.

---

## P-07: Neutral fills disappear on the canvas, so counts look boxed in some places and bare in others

**Where:**
- `z-queue-sidebar-light`: "14" sits in a box on the white current nav item; "3", "5", "4" and "3" on the canvas show no box.
- `z-queue-sidebar-dark`: every count is boxed.
- `s-queue-1280-empty`: the empty state's icon disc is invisible.

**What's wrong:**
- `--tone-neutral-surface` (`#f1eee8`) is 1.03:1 on the canvas (`#f4f1ea`) but 1.16:1 on white, and 1.23:1 in dark.
- The same Counter therefore looks like two different parts, depending on where it sits and the theme.

**Fix:**
- `registry/new-york/ui/counter.tsx` line 26: drop the box. Change `bg-[var(--tone-neutral-surface)]` and the 4px box to `bg-transparent px-0 text-[var(--muted-foreground)] tabular-nums`. That is a plain muted figure, as in Linear's sidebar.
- `empty-state.tsx`: draw the icon bare, 24px, `--muted-foreground`, with no disc.

**Tools:**
- counter: GV 1.
- nav counts reach GV 4, DP 1 and XK 1 through nav-item.
- empty-state: GV 38, DP 1.

**Risk:** Low. It may touch D-72's Counter wording; check that the rule does not require a box.

**Recommended:** no box for Counter, no disc for the empty state.

**Alternative:** light `--tone-neutral-surface` takes `--secondary` (`#e9e3d6`: 1.13:1 on the canvas, 1.28:1 on white). That moves every neutral tag too, which is a wider change.

---

## P-08: Affordance glyphs are drawn at rest on every header

**Where:**
- `ops-table-light-1280`: a ⇅ glyph on every sortable column head.
- `ops-costs-light-1280`: a ˅ chevron on every EditGrid column head.
- `ops-queue-light-1280`: ˅ chevrons on the "Jobs", "Shop" and "Finance" nav groups.

**What's wrong:** these are a dozen marks that say "you could click here". Only one fact is worth showing at rest: which column is sorted.

**Fix:**
- `registry/new-york/ui/table.tsx` line 163 and lines 176–179: the `none` icon gets `opacity-0 group-hover/head:opacity-100 group-focus-visible/head:opacity-100`. Add `group/head` on the Button, and keep its width so the label never moves. `ascending` and `descending` stay visible.
- `registry/new-york/ui/edit-grid.tsx` lines 1100–1118: the same treatment for `<ChevronDown … opacity-60>`, and keep it visible while the menu is open.
- `registry/new-york/ui/nav-item.tsx` lines 418–435: the group chevron shows on hover or focus, and always when the group is collapsed. A collapsed group must say so.

**Tools:** table GV 27, BQ 3; edit-grid GV 1; nav-item GV 4, DP 1, XK 1.

**Risk:** Low. `aria-sort` and the menus are unchanged; on touch, the glyphs stay visible (`@media (hover: hover)` only).

**Recommended:** as above.

**Alternative:** keep the glyphs at 40% opacity. That is calmer, but they are still there.

---

## P-09: At 375 the view tabs are cut mid-word with no sign that more follow

**Where:** `ops-queue-light-375-t01` and `ops-table-light-375-t01`, the tab row under the header. It reads "Embr" before "•••". When "Save view" shows, only "(" is visible.

**What's wrong:**
- D-91 says the views scroll sideways, but nothing tells a person that they scroll.
- A clipped word reads as a bug, not as more content.

**Fix:** `registry/new-york/ui/saved-views.tsx` line 151, where the nav is `overflow-x-auto [scrollbar-width:none]`.
- Add an end fade while it overflows:
  `data-[overflow-end]:[mask-image:linear-gradient(to_right,#000_calc(100%-2rem),transparent)]`
- Set `data-overflow-end` from a scroll and ResizeObserver check (`scrollLeft + clientWidth < scrollWidth - 1`). Do the same for the start.

**Tools:** saved-views has no tool importing it yet; the showcase only. It is the planned pattern for GV lists.

**Risk:** Low.

**Recommended:** the fade.

**Alternative:** move the views that don't fit into "•••" (priority-plus). Cleaner, but a larger change than polish.

---

## P-10: The lists' inset on a phone differs page by page: 12, 16 and 32px

**Where:**
- `ops-queue-light-375-t01`: the title is at x=12.
- `ops-table-light-375-t01`: x=16.
- `ops-costs-light-375-t01`: x=32, and rows are 82px tall.

**What's wrong:**
- Three insets for the same list part make the pages feel unrelated.
- The costs page puts the list's 16px inside the page's 16px. That is a second inset, ban 29.
- On costs, the 44px "•••" sits on the title line and pushes every row to 82px.

**Fix:**
- `showcase/src/pages/ops/ops-queue.css`: `#queue-list { --list-row-padding-x: var(--surface-padding, 1rem); }` instead of `--cell-padding-x`, which is 12px on a phone.
- `showcase/src/pages/ops/ops-costs.css`: `@media (max-width: 767.98px) { .oc-costs { padding-inline: 0; } }`. The rows keep their own 16px.
- `registry/new-york/ui/edit-grid.tsx` lines 1615–1630: the phone row's "•••" goes in `ListRow actions` at `--control-height`, with its 44px target from a `::before` hit area (`inset: -6px`) rather than its box. That brings the row back to about 60px.

**Tools:** list-row (GV 15, BQ 1, DP 1); edit-grid (GV 1, the cost calculator).

**Risk:** Low.

**Recommended:** all three.

---

## P-11: The record page repeats facts, and two of its edges don't line up

**Where:** `ops-record-light-1280` and `ops-record-light-375-t01`.
- The header rule is at y=123. The sidebar's vertical rule starts at y=140, 17px lower.
- The header shows status, client and due date. The property sidebar beside it shows Status, Client and Due again.
- The "Line items" table text sits 4px left of the card title.

**What's wrong:**
- Doubled facts make two places to read the same thing. The header is meant to name the job, not summarise it.
- The floating start of the rule and the 4px step are the kind of misalignment that makes a screen feel unfinished.

**Fix:**
- `showcase/src/pages/ops/OpsRecord.tsx` lines 419–425: the header keeps the title and one status. The client becomes its description line. The due date stays only in the properties, or in the header only when it is late.
- `css/components.css` about lines 2975–3020: move the record grid's top inset from `.ud-record` onto both columns, so `.ud-record-side`'s `border-inline-start` starts at the header rule.
- In a Card, align the table's outer cells with the card's inset:
  ```css
  .ud-card .ud-table :is(th, td):first-child { padding-inline-start: var(--surface-padding); }
  .ud-card .ud-table :is(th, td):last-child  { padding-inline-end: var(--surface-padding); }
  ```

**Tools:** record-layout is used by none of the tools yet (the showcase only). The table-in-card rule helps every tool (table GV 27, BQ 3).

**Risk:** Low.

**Recommended:** all three.

---

## P-12: A set due date looks like an empty "pick a date" field

**Where:**
- `ops-record-light-1280`: the sidebar's Due value is in muted grey, while the other values are in ink.
- `ex-property-list-pickers-and-a-text-1280`.

**What's wrong:**
- D-99 mutes a date that is not late. That is right in a list's meta line, where everything is muted.
- Inside a property value (D-97: values in the text colour), the muted date reads as a placeholder. A person thinks no due date is set.

**Fix:** `registry/new-york/ui/due-date.tsx` line 81: state `none` uses `text-[inherit]` instead of `text-[var(--muted-foreground)]`.
- The list meta is already muted, so it stays muted there.
- In a property (`date-picker.tsx` lines 505–510, ghost trigger with `due`) it takes the ink.
- Late and soon keep their tones.

**Tools:** due-date GV 1; date-picker GV 4.

**Risk:** Low. It clarifies the scope of D-99; it does not change the rule.

**Recommended:** inherit.

---

## P-13: The peek's header band has no rule, so the line under the tabs stops at the seam

**Where:**
- `ops-queue-light-1280`: the tab row's rule at y≈98 stops at x≈911. The peek's "7 of 14" header beside it has none.
- `z-queue-seam-light`.

**What's wrong:** the two panes share one header band of the same height, but only one half is ruled, so the two halves look misaligned even though they line up.

**Fix:** `registry/new-york/ui/peek.tsx` lines 429–432, where the header is `h-11`. When docked beside a list, add `border-b border-[var(--header-divider)]` (`data-docked` on the root).

**Tools:** peek GV 1, DP 1.

**Risk:** Low.

**Recommended:** a rule on the peek.

**Alternative:** remove the list's tab rule while a peek is open. Calmer, but the tab underline then floats.

---

## P-14: On a desk, the bulk bar covers the last row and it cannot be scrolled clear

**Where:**
- `s-queue-1280-ticked`, at 1280×800: the last row "40 beanies" spans y=703–747 and the bar spans 731–775, so 16px of the row are hidden.
- `s-queue-1280x600-bulk-bottom`: scrolled to the end, the bar touches the row with no gap.

**What's wrong:**
- From 768px the bar is `sticky bottom-4` in flow after the list. Nothing follows it, so to keep 16px from the bottom it slides up over the last row.
- The rule at `css/components.css` lines 2141–2148 pads the list only under 768px.
- A person ticking the last job cannot see that job.

**Fix:** `registry/new-york/ui/bulk-bar.tsx` line 283: add `md:mb-[calc(var(--space-4)+var(--safe-area-bottom,0px))]`. The bar's resting place then leaves room for its own sticky offset, and the end of the list scrolls clear with a 16px gap.

**Tools:** bulk-bar DP 1, and GV lists as they adopt it.

**Risk:** Low.

**Recommended:** as above.

---

## P-15: Cost grid: the lock icon moves the text, and the totals are the quietest figures

**Where:**
- `ops-costs-light-1280`: locked rows' text starts 22px later than the other rows. The computed Total cells are in muted grey. The grid ends at x≈1168, short of the panel's edge.
- `ops-costs-light-375-t01`: the locked rows indent from 32 to 64.

**What's wrong:**
- A column whose text jumps is hard to scan.
- The total is the figure a person opens the calculator for. Muting it (`edit-grid.tsx` line 1294, `meta.kind === "computed"`) says "ignore me".

**Fix:** `registry/new-york/ui/edit-grid.tsx`.
- Lines 1323–1331: the lock IconButton goes after the value (`ml-auto`), or into a 24px gutter that every row reserves, so text never moves.
- Line 1294: computed cells take `text-[var(--foreground)] font-medium`. A non-editable cell already shows it through having no hover box and no caret.
- Lines 1615–1630: on a phone the lock goes in the row's trailing meta, not as `leading`.
- Let the grid's last column take the remaining width (`width: 100%` on the table, with the last column `auto`), or end it with the panel's inset.

**Tools:** edit-grid GV 1. This is the GV cost calculator, a daily tool.

**Risk:** Low.

**Recommended:** all four.

---

## P-16: In the confirm dialog, the error's title outranks the dialog's own title

**Where:**
- `ex-confirm-dialog-open-refused-with-its-cause-1280`: "The action failed" is larger, bolder and red, above the 14px "Passer la commande".
- `ex-dialog-open-1280` and `s-queue-1280-confirm`: dialog titles at body size.

**What's wrong:**
- `DialogTitle` is `text-[length:var(--text-h3)]`, which is 0.875rem (14px), the body size, in operations.
- `AlertTitle` (`alert.tsx` line 152) sets no size and inherits a larger one. The dialog's name loses to its error.

**Fix:**
- `registry/new-york/ui/dialog.tsx`: the title uses `--text-h2` (16px in operations).
- `registry/new-york/ui/alert.tsx` line 152: `AlertTitle` adds `text-[length:var(--text-body)]`.

**Tools:** dialog GV 46, BQ 8, DP 1; confirm-dialog GV 45, BQ 1, DP 1, XK 1; alert GV 50, BQ 18, DP 2, XK 1.

**Risk:** Low. It is a size step; check wrapping in `ex-dialog-phone-375px`.

**Recommended:** both.

---

## P-17: Record header example: status before the title, a category tag after it, and a squeezed title at 375

**Where:**
- `ex-app-shell-header-record-1280px-1280`: a status chip before the h1 and a "Brodé" tag after it.
- `ex-app-shell-header-record-375px-1280`: the title is squeezed to about 150px and wraps to 3 lines.
- `ops-record-light-1280`: the status sits after the title, so the two pages disagree.

**What's wrong:**
- Two boxes around one title.
- D-75 gives a category no box.
- On a phone the chips steal the title's width.

**Fix:** `registry/new-york/ui/app-shell.tsx` lines 211–227.
- The heading row takes `flex-wrap gap-y-1`, so the status drops under a long title instead of squeezing it.
- Document the `status` slot as an icon only (it already sizes `[&_svg]:size-4`).
- Fix the workbench example: one status badge after the title, and the category in the description text.

**Tools:** app-shell GV 3, BQ 1, DP 1, XK 3.

**Risk:** Low.

**Recommended:** as above.

---

## P-18: The undo toast's text wraps because of the Ctrl and Z keycaps

**Where:** `ex-toaster-undo-1280` and `ex-toaster-open-the-stack-1280`. "Annuler" plus the "Ctrl" and "Z" keycaps leave about 150px, so the message wraps to two or three lines.

**What's wrong:** the toast is meant to be read in a glance, and the keycaps cost the message its line.

**Fix:** `registry/new-york/ui/toaster.tsx` line 204: drop the visible `<KbdGroup keys="mod+z">`. Keep `aria-keyshortcuts` (line 198) and add `title="Ctrl+Z"` on the Undo button.

**Tools:** toaster GV 42, BQ 2, DP 2, XK 3.

**Risk:** Low. The shortcut is less visible, but people learn it from the menus.

**Recommended:** drop the keycaps.

**Alternative:** show "Ctrl+Z" as plain muted text after "Annuler", without boxes.

---

## P-19: Queue rows on a phone are ragged

**Where:** `ops-queue-light-375-t01`, the meta lines. The status box's right edge moves with the owner's name ("Théo" or "Rosalie").

**What's wrong:** the status is the column people scan, and on a phone it zigzags.

**Fix:** `showcase/src/pages/ops/ops-queue.css`, where the `.oq-due`, `.oq-status` and `.oq-owner` widths apply only from 40rem. Stacked, the owner shows its 24px avatar only (the name stays in its `aria-label` and the peek), so the trailing group has one width.

**Tools:** the showcase reference queue, which GV copies.

**Risk:** Low.

**Recommended:** an avatar-only owner when stacked.

**Alternative:** a fixed `inline-size: 5rem` owner slot.

---

## P-20: On a phone the data table loses its groups and repeats the status on every row

**Where:**
- `ops-table-light-375-t01`: a flat list with "Waiting" ×9, each in its box.
- `wb-data-table-375-*`.

**What's wrong:**
- On a desk the table groups by status. On a phone the groups vanish and the group's name comes back as a box on every row: nine boxes saying one thing.
- The row title is the client only, so the job is missing.

**Fix:** `registry/new-york/ui/data-table.tsx` line 1079, where the phone list is a flat `ListRows`. When the table is grouped, render `ListGroup` headings (the list part already has them) and omit the grouping column from each row's meta.

**Tools:** data-table GV 3, BQ 3, DP 1.

**Risk:** Low to medium. It touches a code path.

**Recommended:** as above.

---

## P-21: Loading and empty tables: skeleton bars sit on the wrong side, and select-all shows with nothing to select

**Where:** `ex-data-table-loading-1280` and `ex-data-table-empty-no-results-1280`.

**What's wrong:**
- In number columns the skeleton bars are left-aligned, so the layout jumps when the figures arrive on the right.
- The header select-all box is drawn on a loading or empty table.

**Fix:** `registry/new-york/ui/data-table.tsx`.
- Lines 820–830: pass `numeric` to the skeleton `<TableCell>` and give the bar `ml-auto`.
- Lines 751–762: render an empty header cell of the same width while loading or `order.length === 0`, instead of a disabled Checkbox.

**Tools:** data-table GV 3, BQ 3, DP 1.

**Risk:** Low.

---

## P-22: The empty state's words don't match its cause

**Where:** `s-queue-1280-empty`, `s-queue-375-empty` and `ex-empty-state-no-results-1280`. A search left nothing, and the button says "Clear filters".

**What's wrong:** a person who typed a search and set no filter is offered to clear filters they don't have.

**Fix:**
- `registry/new-york/ui/empty-state.tsx` lines 34–35: add a `clearSearch` word ("Effacer la recherche" / "Clear search").
- `showcase/src/pages/ops/OpsQueue.tsx` lines 1007–1011: choose the word by what is set.
- The disc and the "0 jobs" band are covered in P-07 and P-04.

**Tools:** empty-state GV 38, DP 1.

**Risk:** Low. It adds a word to an existing part, not a new option.

---

## P-23: The peek title's focus ring hugs the letters

**Where:** `s-queue-1280-focus-title` and `s-queue-375-peek`. The ring sits 1px from the glyphs and shows as soon as the peek opens from the address.

**What's wrong:** a ring on a heading a person can't act on looks like an error, and at 1px it crowds the text.

**Fix:** `registry/new-york/ui/peek.tsx` lines 581–582. The title is `tabIndex={-1}`, a target for programmatic focus only. Use `focus-visible:outline-none`; WCAG 2.4.7 covers keyboard-operable parts, which a heading is not.

**Tools:** peek GV 1, DP 1.

**Risk:** Low.

**Recommended:** no ring.

**Alternative:** `outline-offset: 4px; border-radius: var(--radius)`.

---

## P-24: Floor page: an orphaned step, an inverted heading, and a repeated "Ready"

**Where:**
- `ops-floor-light-375-t01`: the steps wrap, leaving "4 Pack" alone on a line.
- `ops-floor-light-1280`: "Press settings" (`ud-h3`, 14/600) is smaller than its own values (`--text-h2`, 16px).
- "Next in queue" shows "Ready" boxes on most rows, with the rows separated by 12px of space only.

**What's wrong:**
- The floor screen is read from across the room, so hierarchy matters most there.
- A repeated "Ready" is noise; the exception ("Waiting on patches") is the news.

**Fix:**
- `css/components.css` lines 1171–1179 (`.ud-steps`): under 640px, use `display: grid; grid-template-columns: repeat(2, minmax(0, 1fr))`, or show "Step 2 of 4 · Press" alone.
- `showcase/src/pages/ops/OpsFloor.tsx` line 171: the heading takes `--text-h2`.
- Lines 236–238: render the badge only when `!job.ready`.
- Line 217: rows take `py-4`.

**Tools:** steps is used by none of the tools yet (the showcase only). Floor is a reference screen.

**Risk:** Low.

---

## P-25: The search field is the heaviest object in the toolbar

**Where:** `ops-queue-light-1280`, top right: a filled field with a 3:1 border (`--input` `#8a8172`), next to a borderless "+ Filter".

**What's wrong:** the eye goes to the search before the title or the list. In Linear the search is quiet until used.

**Fix:** a toolbar-only look: `[data-slot="app-shell-toolbar"] [data-slot="input"][type="search"]` takes no border and a `--secondary` fill at rest (1.13:1 on the canvas). It gets its border and the focus line on focus.

**Tools:** every tool with a toolbar search (input GV 85, BQ 9, DP 2, XK 2; only the toolbar search changes).

**Risk:** **Rule.** The 3:1 boundary for a field (WCAG 1.4.11, and the field rules in DESIGN.md) is an approved rule. A fill plus the search icon can identify the field instead, but that is a rule amendment. If v5.2.0 must stay fight-free, defer it.

**Recommended:** defer it to the rule track.

**Alternative (fight-free):** keep the border, and make the field's fill `--card` (the panel's own colour) so only the line remains.

---

## Trivial (one line each)

- **Board, 1280:** the 4th column is cut with no scroll cue. Add the same end fade as P-09 on `.ud-board`.
- **Queue, 1280:** opening the check room on hover truncates long titles ("60 team hoodies, crest and numb…"). Acceptable per Δ-215; a 24px wider title column at ≥1280 would avoid it.
- **Queue data:** "Blanks ordered" and "In production" share the purple tone. Give one of them `info` in the showcase's `STATUS` map.
- **Ticked row:** the "Waiting on payment" tag nearly merges into the selected beige (`--interactive-selected` `#f3ead9`). Revisit after P-01.
- **Peek header:** "7 of 14" could name the list ("7 of 14 · All jobs"). Optional.
- **Record, dark:** the tfoot total band takes a different step from light. Align it with `--muted` in both.
- **Property list:** a picker value sits 1px off a plain text value in the same list (`ex-property-list-pickers-and-a-text-1280`). Likely the ghost trigger's border box (`picker.tsx` lines 224–228); confirm when building.

## Not covered by this shoot

- The three "Held for v5.2.0" items in `docs/research/2026-12-components/v5.1.0-fix-batch.md` (the Autocomplete footer slot, CommittedInput's kept figure, the ConfirmDialog refusal's busy words). They are part options, not visible on the ops screens.
- The toast state in the live queue: "Start production" in the peek showed no toast within 1.2s (`s-queue-1280-toast`), so toasts were judged from the workbench examples.
