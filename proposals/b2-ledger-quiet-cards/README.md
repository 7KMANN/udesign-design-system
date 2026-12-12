# Pick: Clear Ledger with Quiet Canvas cards

**Status: archived.** Kaleb chose A (D-69). This overlay was drawn on the v3.10.0 base and no longer renders as designed on v4.0.0; it stays as history.

**Pitch:** B's white ledger (light dividers, 32px controls on a mouse, a density per view) with A's
cards: no border, no header band, one stone step off the page.

The owner's pick for ECH-527 (operations profile reskin), 2026-12-11: B. Clear Ledger, but with A.
Quiet Canvas's cards. Research: `docs/research/2026-12-ops-reskin/`. Parents:
[`../b-clear-ledger/README.md`](../b-clear-ledger/README.md) and
[`../a-quiet-canvas/README.md`](../a-quiet-canvas/README.md). Not released; no product may adopt it.

## How to see it

Run the showcase (`npx vite`) and open
`?page=ops-record&design=operations&proposal=b2-ledger-quiet-cards`, or pick "Pick: Clear Ledger with
Quiet Canvas cards" in the Proposal control. It is the recommended proposal, so Compare opens on it.
Pages where the cards show: Project record (`ops-record`), Shop floor (`ops-floor`), Metrics and
collection (`dashboard`), System matrix (`system`). Job queue and Table have no cards, so they look
exactly like B.

The overlay is `tokens.css`, loaded after `dist/tokens.css`. It overrides the operations profile only;
presentation and the motion roles are untouched.

## What came from where

| From | What |
|---|---|
| B | Everything on the page: white page and sidebar, light divider (#e4ded0 / #474036), stone table headers, Geist with tabular figures, 32/28/40 controls on a mouse and 44 on touch, density per view (compact 36, default 44, comfortable 48, floor 56), 6px corners (3px checkbox), 16px padding, the type scale, 500-weight badges, the inset focus ring with a page-colour band, the 36px table header row, overlays on `--shadow-3` with a 1px ring. Every root and dark token B sets is kept, value for value. |
| A | The card: no border, no header band, the card is one tone step off what it sits on, and inside it the fills and the state ladder step with it (A's "canvas ladder": hover #efe9dd, pressed #e4ded0, secondary #e9e3d6, muted text #685f52). |
| Dropped from B | The card treatment: the bordered 6px box, the muted header band on a `CardHeader` that holds a `CardTitle`, its bottom rule, and the rule that removed the next block's top border and padded it. |
| Dropped from A | Everything else: the stone canvas, the inset white work panel and its rim, the borderless sidebar, no row lines in panes, 10px card corners, the 13px secondary text, A's single density. |

## The decision: which tone is the card

B's page is white, not A's stone canvas, so A's "white card on stone" cannot carry over as is. Three
options were built and screenshotted at 1280 and 375 in both themes.

| Option | Light | Dark | Result |
|---|---|---|---|
| 1. Stone cards on the white page | card #f4f1ea on #ffffff, 1.13:1 | card #11100e on #191714, 1.06:1 (A's dark cards) | Light: kept. Dark: dropped. The inset wells and the progress ring track are #11100e too, so the artwork well and the ring track vanished into the card. |
| 2. White chrome, stone page region, white cards | page #f4f1ea, cards #ffffff | page #11100e, cards #191714 | Dropped. The job queue list turns stone, so B's white ledger is gone on the screen used most. B's hover (#f8f6f1) is lighter than the stone (1.04:1) and the selected row (#f3ead9) is 1.06:1 on stone, so the ladder and the selection had to be rebuilt: this is A without its panel. |
| 3. The card is the muted step, both themes (chosen) | card #f4f1ea on #ffffff, 1.13:1 | card #211e1a on #191714, 1.08:1 | Chosen. Cards read without lines in both themes, and the rule is one sentence: **a card is the table-header tone** (`--muted`), stone on white in light, one step lighter in dark. |

Why option 3:

- **Nothing else moves.** The queue, the table and the shell are B, pixel for pixel. Only cards change.
- **One material.** The card and the table header row share #f4f1ea (#211e1a in dark), and in light
  so does the secondary button outside a card. The screen keeps three tones: white page, stone step,
  warm selection.
- **Dark reads as raised.** A lighter card on the page holds its fields (which keep the page colour,
  #191714) as darker wells, keeps the artwork well and ring track visible, and avoids the "hole in
  the page" look of option 1's dark card.
- **Light reads as A did.** Stone cards on white are exactly what A showed inside its white work panel.

Inside a card the fills move with it so nothing disappears on the stone:

| Inside a card | Light | Dark | Why |
|---|---|---|---|
| `--card` (the card's own fill, reset on the card) | #f4f1ea | #211e1a | the tone step; a choice or sticky header that reads `--card` matches |
| `--secondary`, `--muted` | #e9e3d6 | #302b25 | B's #f4f1ea / #2b2722 would vanish into or sit too close to the card |
| `--interactive-hover` | #efe9dd | #2b2722 | B's light hover (#f8f6f1) is lighter than the card. Dark #26231e was tried first: 1.06:1, a row hover was barely visible in the shots |
| `--interactive-pressed` | #e4ded0 | #35302a | past hover and secondary |
| `--interactive-selected` | #ecdfc8 | #382f25 (B's) | B's #f3ead9 is 1.06:1 on the stone card; #ecdfc8 is 1.17, the same step B's selection has on white (1.19) |
| `--surface-sunken` (wells) | #efe9dd (B's) | #191714 | dark wells step back to the page instead of B's #11100e, so a sunken table header is not a heavy band |
| `--muted-foreground` | #685f52 (A's) | #c4b9a8 (B's) | #706759 is 4.15:1 on the pressed step; #685f52 is 4.68 |
| `--background` (fields, outline buttons, checkbox) | #ffffff, unchanged | #191714, unchanged | white wells on stone; darker wells on the dark card |
| border | transparent, 1px kept | same | nothing inside shifts by a pixel |

## Spec: what changes against B

Every value below is new. Everything not listed is B's value (see B's spec tables).

| Token (new) | Light | Dark | Read by |
|---|---|---|---|
| `--card-surface` | #f4f1ea | #211e1a | the card rule: `--card` on `[data-slot="card"]` and `.ud-card` |
| `--card-secondary` | #e9e3d6 | #302b25 | `--secondary` and `--muted` in a card |
| `--card-hover` | #efe9dd | #2b2722 | `--interactive-hover` in a card |
| `--card-pressed` | #e4ded0 | #35302a | `--interactive-pressed` in a card |
| `--card-selected` | #ecdfc8 | #382f25 | `--interactive-selected` in a card |
| `--card-sunken` | #efe9dd | #191714 | `--surface-sunken` in a card |
| `--card-muted-foreground` | #685f52 | #c4b9a8 | `--muted-foreground` in a card |

Removed from B's `tokens.css`: the four `card-header` band rules. Kept from B: the table-head rule,
which gives a table header the muted fill on the page and a transparent one inside a card.

## Contrast

Computed with WCAG 2 relative luminance, the same formula as `tests/contrast.test.mjs` (scratch
script `contrast.mjs`). Only the pairs the card creates: every pair outside a card is B's, unchanged,
and B's README lists them. 0 failures.

### Light: inside a card

| Text | card #f4f1ea | hover, well #efe9dd | secondary, muted #e9e3d6 | pressed #e4ded0 | selected #ecdfc8 |
|---|---|---|---|---|---|
| foreground #1b1b1b | 15.27 | 14.25 | 13.47 | 12.84 | 13.09 |
| muted text #685f52 | 5.56 | 5.19 | 4.91 | 4.68 | 4.77 |
| accent text #75522e | 6.20 | 5.78 | 5.47 | 5.21 | 5.31 |
| danger text #8c2d26 | 7.39 | 6.90 | 6.52 | 6.22 | 6.34 |
| warning text #6f4700 | 7.22 | 6.74 | 6.37 | 6.08 | 6.19 |
| focus ring #9e7545 (3:1) | 3.66 | 3.42 | 3.23 | 3.08 | 3.14 |

### Dark: inside a card

| Text | card #211e1a | hover #2b2722 | secondary, muted #302b25 | pressed #35302a | well, field #191714 | selected #382f25 |
|---|---|---|---|---|---|---|
| foreground #f4f1ea | 14.71 | 13.15 | 12.43 | 11.58 | 15.86 | 11.62 |
| muted text #c4b9a8 | 8.58 | 7.66 | 7.24 | 6.75 | 9.24 | 6.78 |
| accent text #dec5a6 | 9.99 | 8.93 | 8.44 | 7.86 | 10.77 | 7.89 |
| danger text #f0a59d | 8.36 | 7.47 | 7.06 | 6.58 | 9.01 | 6.60 |
| warning text #ecc274 | 9.91 | 8.85 | 8.37 | 7.80 | 10.68 | 7.83 |
| focus ring #dec5a6 (3:1) | 9.99 | 8.93 | 8.44 | 7.86 | 10.77 | 7.89 |

The Button ring is drawn inside with a band of `--background`, so in a card it meets the band (4.13
light, 10.77 dark) on one side and the card on the other (3.66, 9.99). Checked in the browser with a
keyboard Tab onto "Save notes" in the Notes card, both themes.

### Hover and pressed ladder in a card (1.03:1)

| Pair | Light | Dark |
|---|---|---|
| hover vs card | 1.072 | 1.119 |
| hover vs secondary | 1.058 | 1.058 |
| pressed vs secondary | 1.049 | 1.073 |
| pressed vs hover | 1.109 | 1.135 |
| pressed vs card | 1.189 | 1.271 |
| secondary vs card | 1.134 | 1.184 |

### Task marks in a card (3:1, as the test asks on card and row hover)

| Mark | Light card / hover | Dark card / hover |
|---|---|---|
| day | 4.63 / 4.32 | 8.02 / 7.16 |
| business | 5.31 / 4.96 | 6.81 / 6.08 |
| ideas | 4.90 / 4.58 | 6.93 / 6.19 |
| dev | 4.52 / 4.21 | 8.64 / 7.72 |
| priority | 4.87 / 4.54 | 7.23 / 6.46 |
| tick | 4.81 / 4.49 | 9.99 / 8.93 |

### Fills and lines (for information, no threshold)

| Pair | Light | Dark |
|---|---|---|
| card on page | 1.13 | 1.08 |
| field (page colour) on card | 1.13 | 1.08 |
| divider on card | 1.19 | 1.62 |
| field line on card | 1.40 | 3.23 |
| well on card | 1.07 | 1.08 |
| selected on card | 1.17 | 1.27 |

The card has no line, so 1.13 and 1.08 are all that separate it from the page. That holds at 375 and
1280 in the shots because cards are separated by a 16px gap and carry a heading. It would not hold for
a card that touches another card or a stone table header: see the open issues.

## Needs a component change

The two parents' lists merged. Dropped because they no longer apply: A's row-divider token (B keeps
row lines), A's control radius split (B uses 6 for controls and nav), A's chip radius (B keeps pills),
A's inset row pill, A's peek width, A's lockup offset, A's panel rim and clipping, A's dialog
`data-slot` ladder (no panel ladder here). Dropped from B: none.

1. **Card reads no card tokens.** `Card` and static `ud-card` draw `border border-[var(--border)]` and
   `bg-[var(--card)]`. The overlay reaches them with a `data-slot` rule that resets `--card` and the
   ladder on the card itself. Wanted: Card reads `--card-surface`, `--card-border` (transparent here)
   and sets the in-card fills and ladder, so a static page and React agree without an overlay rule.
2. **Tone cards lose their tone border too.** The rule clears every card border, so the System
   matrix tone samples and the dashboard's metric cards show a tone fill with no edge (their label
   still carries the meaning). Decide: a tone card keeps its tone border (a Card `tone` variant), or
   none does.
3. **A card inside a card gets the same tone.** `--card-surface` is absolute, so nesting gives no
   step. Either nesting is banned in operations, or the card tokens step relative to what they sit on.
4. **Selected rows have no marker.** `TableRow` marks `data-state=selected` with the fill only. On a
   card the overlay strengthens the fill to 1.17:1, but DESIGN.md "Interaction states" asks for more
   than a colour shift. A 2px bar (as the queue row has) belongs in `TableRow`.
5. **One hover serves rows and secondary buttons.** Outside a card B's light hover is lighter than
   the secondary fill; inside a dark card the secondary button goes darker on hover, then lighter on
   press. Every step passes 1.03:1, but the direction changes with the surface. Wanted:
   `--secondary-hover` and `--secondary-pressed` read by the secondary Button.
6. **Checkbox draws its box in `--border`** (B 1). Empty box 1.34:1 on white, 1.75 dark. In a light
   card it reads better (a white box on stone) but still fails 3:1. It should read `--border-strong`.
7. **Dialog and Card share `--radius-lg`** (B 2). Cards want 6 and overlays 12. Dialog, SelectContent
   and Tooltip should read `--radius-overlay`.
8. **Focus offset is a literal** (`outline-offset-2`) in Tabs, ChoiceGroup, Switch, Slider, Pressable
   and the checkbox (B 3, A 4). Only Button is reached. They should read `--focus-ring-offset`.
9. **The table container has no `data-slot`** (B 4). A standalone table cannot become a card; the
   ops-table page stays a full-pane table, and only tables inside a Card sit on the card tone.
10. **Field block padding is a literal `py-2`** in NativeSelect, SelectTrigger, Input and Textarea
    (B 5, A 3). At 32px it clips the native select's value; the overlay zeroes it for NativeSelect.
11. **AppShellToolbar forces its children to `--control-height-compact`** (B 6). A 48px header wants
    32; that needs `--toolbar-control-height`.
12. **Pane padding and card padding are one token** (B 7), so a 24px page gutter from 1280px cannot
    be set without also widening every card.
13. **Cards do not go edge to edge under 544px** (B 8). That needs a `bleed` option on Card or a pane
    rule; at 375 they stay inset 16px with a 6px radius. Without a border the inset reads fine.
14. **No `size="large"` on Button** (B 9). 40px exists only inside `data-density="floor"`.
15. **The sidebar does not collapse or resize** (B 10, A 9). It steps 224 to 256 at lg instead of
    collapsing to an icon rail.
16. **The current nav item has no marker bar** (B 11). A registry NavItem would let it carry a bar
    like a selected row (never the accent).
17. **AppShell does not set the body size** (A 7). Queue row titles render at the browser's 16px
    because nothing on the shell sets `font-size: var(--text-body)`.
18. **Showcase pages, not tokens:**
    - the dashboard's metric values and some fixtures read `--font-data`, so they stay mono (B 12,
      A 13);
    - ops-table group rows set `--muted` themselves, so they share the column header's fill (B 12);
    - queue rows are always two lines, so compact cannot reach 36 there (B 12);
    - the dashboard's collection table (`.collection-table th`) fills its header with
      `--surface-sunken`, not the registry table head, so inside its card it keeps a header fill;
    - the record page's phone line list draws a top rule right under the card title, which reads as
      the header rule the card no longer has;
    - on the System matrix, "Choices" and "Fields and controls" stretch to a taller neighbour (ban
      31). With a border that left an empty frame; on a stone card it is now a large empty block.

## Becomes a token at release

B's table, minus the card-header band row, plus the card rule:

| Rule in `tokens.css` | Becomes |
|---|---|
| `[data-slot="card"]`, `.ud-card`: `--card` from `--card-surface`; `--secondary`, `--muted`, `--interactive-*`, `--surface-sunken`, `--muted-foreground` from the `--card-*` tokens; border transparent | Card reads `--card-surface`, `--card-border`; the in-card tokens kept under their names |
| `.ud-display`, `.ud-h1` at weight 600 with 40 and 32px leading | `--fw-title` and leading per role |
| `.ud-h2`, `.ud-h3` read `--text-h2`, `--text-h3` | the helpers read their tokens |
| `.ud-label` leading 16px | `--text-label-leading` |
| `table-head` on `--muted`, `height: var(--row-height-head)`; transparent in a card | `--table-head-fill`, `--row-height-head` |
| `table-head`, `table-cell` that are not first or last: `--cell-padding-x: 12px` | `--cell-padding-x-inner` |
| `button:focus-visible`: offset `--focus-ring-offset` and a `--background` band | Button reads `--focus-ring-offset` |
| `app-shell-toolbar > *`: `--control-height` from `--toolbar-control-height` | `--toolbar-control-height` read by AppShellToolbar |
| `native-select > select`: block padding 0 | `--field-padding-y` |
| `badge`: weight 500 | `--badge-weight` |
| New tokens declared here: `--radius-overlay`, `--row-height-head`, `--toolbar-control-height`, the seven `--card-*` tokens | build map entries and contract tests |

B's supersessions carry over unchanged (B's README, "What it supersedes"). The card adds no new one:
"card" in DESIGN.md "Components" (`{colors.hairline}` boundary) is amended, which needs the owner's
visual approval like the rest.

## Critique

- **Works:** the record and floor pages lose B's "five boxes with five bands" weight. Each card is one
  quiet stone block with a plain heading, and tables, fields and lists inside it still read.
- **Works:** the queue and the table, the screens used most, are untouched B. The pick changes only
  what it was asked to change.
- **Works:** one rule covers both themes: a card is the table-header tone.
- **Does not work yet:** 1.13 and 1.08 are low. Cards hold because of the 16px gap and their
  headings; two cards butting, or a card beside a stone table header, would merge.
- **Does not work yet:** the in-card ladder is a second ladder. It passes every test, but a secondary
  button's hover goes a different direction on and off a card (issue 5), and tone cards lost their
  border without anyone deciding it (issue 2).
