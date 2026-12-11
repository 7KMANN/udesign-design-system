# Primer and GitHub Projects and Issues: component research for operations

ECH-527, components phase. Written 2026-12-11 on branch `feat/ops-reskin-proposals`. Research, not
a decision: nothing here is approved or released.

The owner picked **B. Clear Ledger** (Primer-like) with **A. Quiet Canvas's cards** for the
operations profile, and he likes GitHub's issue and project tracking. This file goes one level
below `docs/research/2026-12-ops-reskin/primer-geist.md` (foundations: color, radius, type, the
control ladder) and describes Primer and GitHub Projects component by component: anatomy, sizes,
variants, states, keyboard model and API names. It ends with 15 patterns to copy and 5 to leave.

## Versions and how each value was obtained

| Thing | Version read |
|---|---|
| Primer React | `@primer/react@38.49.0`, released 2026-12-10 ([releases](https://github.com/primer/react/releases)) |
| Primer Primitives (tokens) | `@primer/primitives@11.10.1` ([unpkg](https://unpkg.com/@primer/primitives@11.10.1/dist/css/functional/size/size.css)) |
| Primer Behaviors (focus, positioning) | `@primer/behaviors@1.11.0`, released 2026-09-17 ([repo](https://github.com/primer/behaviors)) |
| Primer guideline texts | `primer/design` repository, `content/components/*.mdx`, last pushed 2025-07-02 ([repo](https://github.com/primer/design/tree/main/content/components)) |

Every value carries one tag:

- **[S]** read in the component's CSS module or TypeScript at the pinned tag. Base URL for every
  [S] path below: `https://github.com/primer/react/blob/%40primer/react%4038.49.0/packages/react/src/`
  (for example [Button/ButtonBase.module.css](https://github.com/primer/react/blob/%40primer/react%4038.49.0/packages/react/src/Button/ButtonBase.module.css)).
  Token values resolve through Primitives 11.10.1.
- **[G]** Primer's written guidelines (the `primer/design` MDX files or primer.style).
- **[D]** GitHub Docs or the GitHub changelog.
- **[M]** measured from the live DOM of a public page on github.com on 2026-12-11, logged out,
  viewport emulated at 1440x900, device pixel ratio 1.75. At that ratio a 1px border reports as
  0.57px (one device pixel); it is written here as 1px. Pages measured:
  [public roadmap project, table](https://github.com/orgs/github/projects/4247?layout=table),
  [board](https://github.com/orgs/github/projects/4247),
  [roadmap](https://github.com/orgs/github/projects/4247?layout=roadmap) and
  [issue #1025](https://github.com/github/roadmap/issues/1025).
- **[U]** unverified: an inference or a value I could not confirm.

GitHub's product UI (Projects, the issue page) is closed source. It is built from Primer React (its
class names carry the `prc-` prefix of Primer's CSS modules [M]), plus GitHub-only components.

## The five findings that matter most

1. **Primer runs on one control ladder with one prop vocabulary.** `size="small|medium|large"` is
   28/32/40px on every control (Button, IconButton, TextInput, ActionList item, SegmentedControl,
   ToggleSwitch has small and medium). Slots are always `leadingVisual`, `trailingVisual`,
   `trailingAction`. Variants are named for intent (`primary`, `danger`, `invisible`), never for a
   colour. On a coarse pointer the hit area grows to 44px; the drawn control does not [S].
2. **GitHub keeps two different tables.** Primer's `DataTable` is a native `<table>` with no row
   press, row actions in the last column and a `cellPadding` density prop (28/36/44px rows).
   Projects' table is a `role="grid"` with arrow-key cell focus and inline editing, 37px rows by
   default, a 34px header with no fill, and sticky 44px group headers [S, M]. UDesign needs both, and
   should choose per screen.
3. **The tracking UI is views, not pages.** A view is a tab (layout, filter, group, sort, slice,
   fields) with a dot when it has unsaved changes and an explicit Save. Its state sits in the URL
   (`layout=table`, `groupedBy[columnId]=Status`, `pane=issue&itemId=...`). Clicking a title opens
   the full issue as a peek panel from the right, deep-linked [D, M].
4. **The record page is a main column plus a 296px metadata sidebar.** Each sidebar section
   (Assignees, Labels, Type, Projects with the project's own fields, Milestone, Relationships) is
   a 12px semibold heading over a value, each edited in place through its own picker. The sidebar
   is sticky while the thread scrolls [M, D].
5. **Primer finished leaving styled-components.** Since v38.0.0 (2025-10-27) every component is a
   CSS module styled through `data-size`, `data-variant` and `data-component` attributes under
   `:where()` (zero specificity), with no `sx` and no `Box`. Focus is one shared utility
   (`focusZone`, `focusTrap`) and new behaviour ships behind feature flags. That is the same shape
   as UDesign's registry plus static twin, so Primer's patterns port without a runtime [S].

## 1. Shared values every component uses

Foundations (colour, radius scale, type scale) are in `primer-geist.md`. These are the values the
components below keep referring to [S, Primitives 11.10.1
[size.css](https://unpkg.com/@primer/primitives@11.10.1/dist/css/functional/size/size.css),
[size-coarse.css](https://unpkg.com/@primer/primitives@11.10.1/dist/css/functional/size/size-coarse.css),
[border.css](https://unpkg.com/@primer/primitives@11.10.1/dist/css/functional/size/border.css),
[radius.css](https://unpkg.com/@primer/primitives@11.10.1/dist/css/functional/size/radius.css)].

| Token family | Values |
|---|---|
| Control height | xsmall 24, small 28, medium 32, large 40, xlarge 48 |
| Control padding-inline | condensed 8, normal 12, spacious 16 (xsmall: 4 / 8 / 12) |
| Control padding-block | xsmall 2, small 4, medium 6, large 10, xlarge 14 |
| Control gap (icon to label) | xsmall and small 4, medium and up 8 |
| Minimum target | `--control-minTarget-auto`: 44 on `pointer: coarse`, 16 on fine |
| Control stack gap | 8 on a fine pointer, 12 to 16 on a coarse one |
| Radius | small 3, medium 6 (default), large 12, full |
| Focus | 2px solid outline, offset -2px (drawn inside). On an emphasis fill it adds an inset 3px ring of the on-emphasis colour |
| Overlay tokens | widths xsmall 192, small 320, medium 480, large 640, xlarge 960; heights 256 / 320 / 432 / 600; offset from anchor 4; padding 8 (condensed) or 16 (normal); radius token 6 |
| Spinner | 16 / 32 / 64, stroke 2 |
| Stack gap and padding | condensed 8, normal 16, spacious 24 |

Motion seen in the component CSS [S]: control colour changes 80ms `cubic-bezier(0.65, 0, 0.35, 1)`
with no transition on `:active` (press is instant); checkbox tick 80ms clip-path; overlays and
centred dialogs 200ms scale and fade; side dialogs 250ms slide; tooltip 100ms; spinner one turn per
1000ms linear; skeleton shimmer 1000ms. Every entrance sits inside
`prefers-reduced-motion: no-preference`.

### API conventions (all components)

- `size`: `small | medium | large`. Exceptions: `Label` is `small | large`, `StateLabel` is
  `small | medium`, `Token` adds `xlarge`, `ToggleSwitch` is `small | medium` [S].
- `variant`: intent names. Button `default | primary | danger | invisible | link`; ActionList
  `inset | horizontal-inset | full`; ActionList.Item `default | danger`; Banner
  `critical | info | success | upsell | warning`; Label `default | primary | secondary | accent |
  success | attention | severe | danger | done | sponsors` [S].
- Slots as props on single controls (`<Button leadingVisual={Icon} trailingVisual={...}
  trailingAction={...}>`), as subcomponents in compound ones (`<ActionList.LeadingVisual>`,
  `<PageHeader.TitleArea>`, `<Dialog.Header>`) [S].
- `inactive`: a control that looks unavailable but stays focusable and keeps readable contrast, so
  it can explain why (tooltip or dialog). Distinct from `disabled` [S, types.ts].
- `loading` plus `loadingAnnouncement` (default "Loading") on Button, IconButton, ActionList
  trailing actions, ToggleSwitch [S].
- `block` (full width), `labelWrap`, `count` (a CounterLabel inside the button) [S].
- Styling hooks: `className` only. Data attributes (`data-size`, `data-variant`,
  `data-component="SegmentedControl.Divider"`) are stable selectors, and per-instance values are
  CSS custom properties (`--avatarSize-regular`, `--truncate-max-width`) [S].

## 2. Component catalog

### Button and IconButton

Source [S]: `Button/ButtonBase.module.css`, `Button/types.ts`, `Button/Button.docs.json`.

- **Anatomy:** a 3-column grid `leadingVisual | label | trailingVisual`, then an optional
  `trailingAction` (a chevron for a menu button) pulled 4px outward. Optional `count`
  (CounterLabel) and a keybinding hint chip. Visuals are 16px icons in the muted colour.
- **Sizes:**

  | size | height | padding-inline | gap | font |
  |---|---|---|---|---|
  | small | 28 | 8 | 4 | 12px, weight 500 |
  | medium (default) | 32 | 12 | 8 | 14px, weight 500 |
  | large | 40 | 16 | 8 | 14px, weight 500 |

  Radius 6, border 1px. IconButton is square: 28 / 32 / 40.
- **Variants:** `default` (light grey fill, 1px border, a resting shadow), `primary` (green fill,
  white text), `danger` (red text that fills red on hover), `invisible` (no fill, no border, for
  toolbars and rows), `link` (text, no height).
- **States:** hover, active (also used for `aria-expanded="true"`), focus-visible (2px inside
  outline), disabled, inactive, loading, notification dot (8px accent dot on the button, the icon
  or the leading visual).
- **Loading:** the spinner takes the label's grid cell and the label becomes `visibility: hidden`,
  so the width holds. A live region announces `loadingAnnouncement`.
- **Keyboard:** native `<button>`. IconButton requires `aria-label` or `aria-labelledby` by type,
  and shows that label as a tooltip on hover and focus; `keybindingHint` adds the shortcut to the
  tooltip and sets `aria-keyshortcuts`.
- **API:** `variant`, `size`, `leadingVisual`, `trailingVisual`, `trailingAction`, `count`,
  `block`, `inactive`, `loading`, `loadingAnnouncement`, `labelWrap`, `alignContent`
  (`start | center`), `notificationIndicator`; IconButton adds `icon`, `description`,
  `tooltipDirection`, `keybindingHint`.

### ButtonGroup

Source [S]: `ButtonGroup/ButtonGroup.module.css`.

- Buttons joined edge to edge: each overlaps the next by -1px, inner corners 0, outer corners 6.
- Each button stays its own Tab stop (no roving focus) [U: inferred from markup, not stated].
- Use: a small set of related actions, or a split button (action plus a menu IconButton).

### ActionList

Source [S]: `ActionList/ActionList.module.css`, `ActionList/shared.ts`; guidelines [G]
[action-list.mdx](https://github.com/primer/design/blob/main/content/components/action-list.mdx).

The one row primitive behind menus, navigation, select panels and autocomplete.

- **Anatomy (item):** `spacer (depth) | leadingAction | leadingVisual | label + description |
  trailingVisual | trailingAction`. Lists hold `Group` (with `GroupHeading`, `filled` or
  `subtle`), `Divider` and `Heading`.
- **Sizes:** label 14/20 (12px in small). Rows: small about 28 (4 + 20 + 4), medium 32
  (6 + 20 + 6), large 40 (10 + 20 + 10). Padding-inline 8, gap 8, radius 6. Description 12/16,
  inline beside the label or as a block under it.
- **List variants:** `inset` (default: list padding-block 8, items inset 8 from each side, so the
  hover shape floats), `horizontal-inset`, `full` (flush).
- **States:**
  - hover: transparent control hover fill plus a 1px inset ring;
  - pressed: the active fill;
  - current (`active`, used by NavList): selected fill, semibold label, and a 4px bar 8px outside
    the left edge, inset 4px top and bottom, radius 6, in the accent border colour;
  - selected: a 16px checkbox (radius 3, 80ms tick) for `multiple`, a check icon for `single`;
  - `disabled` (not focusable in a plain list), `inactive` (focusable, warning icon and tooltip, or
    the reason as text inside a menu), `loading` on the trailing action;
  - `danger` items turn red with a red hover fill.
- **Selection:** `selectionVariant="single | radio | multiple"`; items render as
  `menuitemradio` or `menuitemcheckbox` inside a menu, `option` inside a listbox.
- **Dividers:** `showDividers` draws a 1px muted line 7px above each item's text column, hidden
  around the hovered or current item.
- **Nesting:** sub-items indent 8px per level (`--subitem-depth * 8px`).
- **Keyboard:** as a plain list each item is a Tab stop. Inside ActionMenu, SelectPanel and
  Autocomplete the parent installs a focus zone: arrows move, Home and End jump.

### ActionMenu

Sources: [S] `ActionMenu/`, [G]
[action-menu.mdx](https://github.com/primer/design/blob/main/content/components/action-menu.mdx).

- **Anatomy:** `ActionMenu.Button` (or `ActionMenu.Anchor` around an IconButton), then
  `ActionMenu.Overlay` holding an `ActionList` with `role="menu"`. Trailing visuals only for
  keyboard shortcuts or a submenu chevron.
- **Size:** the Overlay: min width 192, radius 12, floating shadow, 4px from the anchor [S].
- **Keyboard [G]:**

  | Where | Key | Action |
  |---|---|---|
  | Trigger | Enter, Space, any arrow | open the menu, focus the first item |
  | Menu | ArrowUp, ArrowDown | move, wrapping |
  | Menu | Home or PageUp, End or PageDown | first, last item |
  | Menu | ArrowRight, ArrowLeft | open a submenu, close it and return to the parent item |
  | Menu | Enter, Space | run the item; the menu closes |
  | Menu | Esc | close, focus returns to the trigger |
  | Menu | Tab | close and move on |

- **Rules [G]:** no inputs, checkboxes or buttons inside a menu; if one item has an icon, all do;
  disabled items stay focusable with `aria-disabled`; inactive items show their reason as text. A
  list that needs filtering is a SelectPanel, never a menu.

### SelectPanel

Sources: [S] `SelectPanel/SelectPanel.tsx`, `SelectPanel.module.css`; [G]
[selectpanel.mdx](https://github.com/primer/design/blob/main/content/components/selectpanel.mdx).

- **Anatomy:** header (title, optional subtitle, close), filter input, scrolling ActionList (single
  or multiple, optional groups), optional notice, optional footer.
- **Sizes [S]:** header padding 8 (top, sides), min height 40; title 14px; subtitle 12px; footer
  padding 8 with Cancel and Save 8 apart; empty or error message padding 24, title 14 semibold,
  body 12.
- **Variants:** `anchored` (default): saves as you go, closes on outside click or Esc. `modal`:
  centred, Save and Cancel required, `onCancel` required. On narrow screens it can go fullscreen
  (flag `primer_react_select_panel_fullscreen_on_narrow`).
- **Behaviour:** single select closes on choice; multiple stays open. Selected items are listed
  first when the panel opens (`showSelectedOptionsFirst`, default true, behind flag
  `primer_react_select_panel_order_selected_at_top`). Never reorder after a choice [G].
- **Keyboard [G]:** focus starts in the filter input; the input and the list act as one unit:
  type to filter, ArrowUp and ArrowDown move (wrapping), Home or PageUp, End or PageDown jump,
  Enter selects, Space types a space, Esc applies and closes. Screen reader updates are debounced
  while typing (38.x changelog).
- **API:** `items`, `selected`, `onSelectedChange`, `filterValue`, `onFilterChange`, `title`,
  `subtitle`, `renderAnchor`, `variant`, `footer`, `message`, `notice`, `loading`, `width`,
  `height` [S].

### NavList

Source [S]: `NavList/NavList.tsx`, `NavList/NavList.module.css`.

- **Anatomy:** ActionList rendered inside `<nav>`, items are links. `NavList.Group` with a heading,
  `NavList.SubNav` for children, `NavList.GroupExpand` for "show more", `TrailingAction`, `Divider`.
- **Sizes:** ActionList medium: 32px rows, 8 padding, 6 radius.
- **Current page:** `aria-current="page"` gives the selected fill, semibold label and the 4px bar.
- **Depth:** up to four levels of SubNav; deeper throws with guidance (the code rejects depth above
  3).
- **Keyboard:** links in Tab order; a parent with a SubNav is a disclosure button
  (`aria-expanded`).

### UnderlineNav and UnderlinePanels

Sources: [S] `internal/components/UnderlineTabbedInterface.module.css`,
`UnderlineNav/UnderlineNav.module.css`; [G]
[underline-nav.mdx](https://github.com/primer/design/blob/main/content/components/underline-nav.mdx),
[underline-panels.mdx](https://github.com/primer/design/blob/main/content/components/underline-panels.mdx).

- **Bar:** min height 48, padding-top 8, padding-inline 16 (`variant="flush"`: 0), a 1px muted
  line along the bottom drawn as an inset shadow.
- **Item:** 32 high, padding 6 by 8, radius 6, 14px, items 8 apart. Optional 16px icon (8px
  gap), optional counter (8px gap). Hover: neutral muted fill.
- **Current:** semibold, plus a 2px underline 8px below the item, sitting on the bar's line, in
  the underline colour (coral in light mode). The item reserves its bold width with an invisible
  bold copy of its text (`data-content` plus `::before`), so the row never shifts.
- **Overflow:** items that do not fit go into a "More" menu; icons can hide below a chosen
  breakpoint (`data-hide-icons-breakpoint`). The loading counter is a 24 by 16 pill that pulses
  every 1.2s, and stands still under reduced motion.
- **Keyboard:** UnderlineNav is links (`aria-current="page"`), Tab and Enter only. UnderlinePanels
  is a tablist with automatic activation: Left and Right move and activate (wrapping), Home and
  End, Tab enters on the active tab and leaves the list.

### SegmentedControl

Sources: [S] `SegmentedControl/SegmentedControl.module.css`; [G]
[segmented-control.mdx](https://github.com/primer/design/blob/main/content/components/segmented-control.mdx).

- **Anatomy:** a track holding Buttons (`leadingVisual` plus label) or IconButtons, with 1px
  dividers (8px from the top and bottom) between unselected neighbours.
- **Sizes:** 32 high (small 28, 12px text); track radius 6, 1px border, track fill; the selected
  segment is a knob inset 4px with its own fill and 1px border; segment padding-inline 12;
  icon-only segments 32 wide.
- **Motion:** where CSS anchor positioning exists, the knob slides between segments (inset,
  200ms ease-in-out); none under reduced motion.
- **Variants:** default, `subtle` (no track, radius 12); `fullWidth` per viewport; a narrow
  viewport can collapse it to a dropdown or icons only [G].
- **Keyboard [G]:** every segment is a Tab stop; Enter or Space selects; **arrow keys do nothing**
  by design; selecting the selected segment does not deselect it.
- **API:** `aria-label` (required), `onChange(index)`, `fullWidth`, `size`,
  `SegmentedControl.Button selected leadingVisual`, `SegmentedControl.IconButton icon aria-label`.

### PageHeader

Source [S]: `PageHeader/PageHeader.module.css`.

- **Anatomy (CSS grid areas):**
  1. `context-area`: parent link, context bar, context actions (shown on narrow screens);
  2. `leading-action | breadcrumbs | title-area (leadingVisual, title, trailingVisual) |
     trailing-action | actions`;
  3. `description`;
  4. `navigation` (an UnderlineNav).
- **Title sizes:** `large` 32px, line height 1.5, weight 400; `medium` 20px, 1.6, weight 600;
  `subtitle` 20px, weight 400. Settable per viewport (`narrow`, `regular`, `wide`).
- **Spacing:** context area padding-bottom 8, 14px text, items 8 apart; leading action
  padding-right 8; trailing action padding-left 8; description padding-top 8; `hasBorder` draws a
  1px bottom line with 8 below the content when there is no navigation.
- **Measured [M]:** the issue title on github.com is PageHeader large at 32/40 weight 400 (the line
  height is overridden from the token's 48).

### PageLayout and SplitPageLayout

Sources [S]: `PageLayout/PageLayout.module.css`, `PageLayout/usePaneWidth.ts`,
`SplitPageLayout/SplitPageLayout.tsx`.

- **Regions:** `Header`, `Content`, `Pane` (start or end), `Sidebar` (new: a full-height region
  beside everything), `Footer`.
- **Padding:** `none`, `condensed` 16, `normal` 16 then 24 from 1012px.
- **Container widths:** `medium` 768, `large` 1012, `xlarge` 1280, `full`.
- **Pane widths (below 768 / from 768 / from 1012):** small 100% / 240 / 256; medium 100% / 256 /
  296; large 100% / 256 / 320. On a phone the pane stacks above or below the content.
- **Resizable pane:** a `col-resize` drag handle; arrow keys resize in 3px steps; the width can
  persist in `localStorage` (`widthStorageKey`); custom `{min, default, max}`; the maximum is the
  viewport minus 511px (959px from 1280).
- **Sticky pane:** `position: sticky` under an `offsetHeader`, scrolls on its own.
- **Dividers:** `none`, `line` (1px), `filled` (an 8px band with a line on each side), per
  viewport.
- **SplitPageLayout:** PageLayout preset to full width and no outer padding, pane at `start`,
  sticky, `normal` padding, `line` dividers, content `large`. For settings-style pages.

### DataTable and Table

Sources: [S] `DataTable/Table.module.css`, `Pagination.module.css`, `TableBulkActions.module.css`,
`DataTable.accessibility.md`; [G]
[data-table.mdx](https://github.com/primer/design/blob/main/content/components/data-table.mdx).

- **Container grid:** `title | actions`, a divider, subtitle, filter, table, footer. Title 14/20
  semibold; subtitle 12px; actions 8 apart and right-aligned; divider 1px with 16 above and 8
  below.
- **Table:** 12px text on a 20px line (`--table-font-size: 0.75rem`), 1px default border around
  the table, outer radius 6, white body.
- **Header:** muted fill, muted text, semibold; a sorted column's header text turns default ink.
  The sort icon is hidden until hover or focus, then shows the direction.
- **Density (`cellPadding`):**

  | value | padding (block / inline) | row height |
  |---|---|---|
  | condensed | 4 / 8 | 28 + 1px line |
  | normal (default) | 8 / 12 | 36 + 1px line |
  | spacious | 12 / 16 | 44 + 1px line |

  The first and last cell of every row pad 16 on the outside.
- **Rows:** a 1px line under every cell. Hover fills the row with the transparent control hover.
  No press state, no click on the row. A row header cell (`scope="row"`) is semibold and default
  ink. Figures right-align (`align="end"`).
- **Columns:** width `grow`, `growCollapse`, `auto` or explicit, with `minWidth` and `maxWidth`.
- **Row actions [G]:** last column, no visible header. One action shows inline; more than one go
  into a menu (an IconButton opening an ActionMenu).
- **Sorting [G]:** a sortable table starts with one column sorted; the first click on another
  column sorts ascending; clicking the sorted column toggles direction.
- **Selection and bulk actions (2026):** a checkbox column; when rows are selected, a bulk-action
  cell replaces the header from the second column on (muted fill, count in muted semibold, actions
  8 apart at the end). Selection changes are announced; focus is recovered when the bar goes away.
- **Groups (2026):** `Table.Group` renders a full-width group header cell (muted fill,
  `th scope="colgroup"`) over its own `<tbody>`; groups collapse and carry their own selection
  checkbox described with the member count.
- **Loading:** `Table.Skeleton` rows whose text bars cycle through 85, 67.5, 80, 60 and 75% widths.
- **Pagination footer:** padding 8 by 16, 1px border with no top, bottom radius 6; range text
  12px; page buttons at least 32 by 32, 14px, radius 6. It uses `<button>`, not links, because a
  page is a data request. Suggested page size: 20 rows [G].
- **Keyboard:** native table semantics, not a grid; only the controls inside are Tab stops.

### Label, StateLabel, CounterLabel

Source [S]: `Label/Label.module.css`, `StateLabel/StateLabel.module.css`,
`CounterLabel/CounterLabel.module.css`.

| Component | Shape | Sizes | Text | Use |
|---|---|---|---|---|
| Label | pill, 1px coloured border, no fill | small 20 high, padding 6; large 24, padding 8 | 12px weight 500 | metadata: a type, a category |
| StateLabel | pill, solid emphasis fill plus a 1px inset ring of the same role | small 24 (padding 4 by 8, 12px); medium 32 (padding 8 by 12, 14px) | semibold, 16px line, white | the one lifecycle state of a record, always icon + colour + word |
| CounterLabel | pill, radius 20, 1px border | about 18 high, padding 2 by 6 | 12px semibold, line height 1 | a count next to a tab, button or column title |

- StateLabel `status` values: `issueOpened`, `issueClosed`, `issueClosedNotPlanned`,
  `issueDraft`, `pullOpened`, `pullClosed`, `pullMerged`, `pullQueued`, `draft`, `unavailable`,
  `open`, `closed`, `alertOpened`, `alertFixed`, `alertDismissed`, `alertClosed`. Each maps to an
  Octicon and a role colour (open green, done purple, closed red, neutral grey, attention yellow).
- CounterLabel `variant`: `primary` (solid) or `secondary`. An empty counter renders nothing
  (`:empty` is hidden).
- Measured [M]: the issue page's "Open" StateLabel is medium, 32 high. The board's column counter
  is 17 high, padding 2 by 6, on the neutral muted fill.

### Token and IssueLabelToken

Source [S]: `Token/TokenBase.module.css`, `Token/Token.module.css`,
`Token/IssueLabelToken.module.css`.

- **Sizes:** small 16 high (padding 4, 12px), medium 20 (padding 6, 12px, default), large 24
  (padding 8, 14px), xlarge 32 (padding 12, 14px). Semibold, pill.
- **Token:** neutral muted fill, muted text, muted border. Interactive hover adds a resting shadow;
  `isSelected` gives the emphasis border. `leadingVisual` (an avatar or icon, 4px gap, 6 in large);
  a remove button when `onRemove` is set.
- **IssueLabelToken:** takes a user-chosen hex and computes, in CSS, the text colour (black or
  white from perceived lightness) and the border. Light theme: solid fill. Dark theme: 18% alpha
  fill with a lightened text colour. Deprecated in 2026 for `IssueLabel` in
  `@primer/react/experimental` (changelog).
- **Measured [M]:** a single-select value in a Projects table cell is a medium Token: 20 high,
  padding 0 6, 12px semibold, light grey fill, 1px border, pill.

### Timeline

Source [S]: `Timeline/Timeline.module.css`.

- **Item:** padding 16 top and bottom, margin-left 16; a 2px muted vertical line on the left.
- **Badge:** 32 by 32 circle with a 2px border in the page colour (it cuts the line), margin-left
  -15; variants `accent`, `success`, `attention`, `severe`, `danger`, `done`, `open`, `closed`,
  `sponsors` fill the circle.
- **Condensed:** padding-top 4, a borderless 16-high badge, so a run of small events packs tight.
- **Body:** 14px, 5px down from the badge top; **actions** slot at the end, min 32 high, 8 apart.
- **Break:** a 24-high gap with a 4px top border, for "N hidden items".
- **Narrow:** under a 480px container, actions drop under the body.
- Always an `<ol>` of `<li>` since 2026.
- Measured [M]: the Projects peek and the issue page list events ("added this to GitHub Public
  Roadmap") with this Timeline.

### Dialog

Sources: [S] `Dialog/Dialog.module.css`; [G]
[dialog.mdx](https://github.com/primer/design/blob/main/content/components/dialog.mdx).

- **Widths:** small 296, medium 320, large 480, xlarge 640 (default 640); min 296; max the
  viewport minus 64. **Heights:** `auto` (default), small 480, large 640; max the viewport minus
  64. Must work down to 320 by 256 [G].
- **Shape:** radius 12, floating small shadow, backdrop.
- **Header:** padding 8, inner padding 6 by 8; title 14px semibold; subtitle 12px, 4 below; a 1px
  line under the header; close IconButton.
- **Body:** padding 16, scrolls.
- **Footer:** padding 16, buttons 8 apart, end-aligned, wrap. The 1px line above the footer
  appears only when the body actually scrolls (a scroll-driven animation sets `--can-scroll`).
- **Positions:** `center` (aligned top, centre or bottom, 64 from the edge), `left` or `right`
  (full-height side sheets, radius only on the inner side). Narrow screens: `center`, `bottom`
  (sheet) or `fullscreen`.
- **Motion:** centred: scale from 0.5 plus fade, 200ms `cubic-bezier(0.33, 1, 0.68, 1)`; side and
  bottom sheets slide 250ms; only under `prefers-reduced-motion: no-preference`.
- **Keyboard [G]:** focus is trapped; on open the first interactive element gets focus (usually
  close; an input first for a palette); Esc closes and returns focus to the trigger.
- **API:** `title`, `subtitle`, `footerButtons` (each with `buttonType` `default | primary |
  danger | normal` and `autoFocus`), `width`, `height`, `position`, `onClose`, `renderHeader`,
  `renderBody`, `renderFooter`. `ConfirmationDialog` covers confirm and cancel.

### Banner and Flash

Source [S]: `Banner/Banner.module.css`, `Flash/Flash.module.css`.

- **Banner:** grid `icon | content | actions and dismiss`; 1px border in the tone's muted border,
  tone muted fill, radius 6, padding 8; icon cell padding 8; content margin 8 top and bottom,
  14/20, title semibold.
  - `variant`: `critical`, `info`, `success`, `upsell`, `warning`.
  - `layout="compact"`: padding 4.
  - `flush`: no side borders and no radius, for full-width placement.
  - `actionsLayout`: `default` (container query decides), `inline`, `stacked`.
  - Slots: `primaryAction`, `secondaryAction`; `onDismiss` adds the close button; `hideTitle`.
- **Flash:** the older notice: padding 16, radius 6, 1px border, `default | success | danger |
  warning`, `full` drops the radius and side borders. New work uses Banner.

### Blankslate (empty state)

Source [S]: `Blankslate/Blankslate.module.css`.

| size | padding (spacious) | heading | description | visual |
|---|---|---|---|---|
| small | 16 (44 by 28) | title small, 16px | body medium, 14px | 24 |
| medium | 32 (80 by 40) | title medium, 20px | body large, 16px | default |
| large | 32 (80 by 40) | title large, 32px | body large, 16px | default |

- Centred, balanced wrap. Optional 1px border with radius 6, `narrow` caps it at 485 wide.
- Slots: `Visual`, `Heading`, `Description`, `PrimaryAction` (a button), `SecondaryAction` (a
  link). Actions 16 below the text.
- Under a 544px container it compacts itself (container query).

### TreeView

Sources: [S] `TreeView/TreeView.module.css`, `useRovingTabIndex.ts`; [G]
[tree-view.mdx](https://github.com/primer/design/blob/main/content/components/tree-view.mdx).

- **Row:** min height 32 on a fine pointer, 44 on a coarse one; toggle column 16 (24 on coarse);
  indent 8 per level; padding-inline 8; gap 8; radius 6; 14px.
- **States:** hover fill; current (`aria-current`) gets the selected fill and a 4 by 24 bar 8px
  left of the row; focus is a 2px inset accent ring. Tree guide lines (1px muted) show only on
  hover or while focus is inside.
- **Keyboard [G]:** one Tab stop (roving tabindex); ArrowDown and ArrowUp move; ArrowRight opens
  a closed node or moves to its first child; ArrowLeft closes an open node or moves to the parent;
  Home and End; Enter activates; typing a letter jumps to the next matching node. Focus returns to
  the last focused node when you come back.
- **Extras:** async subtrees with loading items, `LeadingAction`, `TrailingVisual`, `truncate`.

### Pagination

Source [S]: `Pagination/Pagination.module.css`.

- Page buttons 32 high, min width 32, padding 8 by 6, 4 apart, radius 6. Previous and Next carry
  1em chevrons. Current page: solid accent fill with white text. Gaps (ellipsis) are hidden from
  assistive tech. These are links (`href` per page), unlike DataTable's buttons.
- API: `pageCount`, `currentPage`, `onPageChange`, `hrefBuilder`, `marginPageCount`,
  `surroundingPageCount`, `showPages` (per viewport).

### Breadcrumbs

Source [S]: `Breadcrumbs/Breadcrumbs.module.css`.

- 14px items; the separator is a thin line 0.8em high, 0.1em wide, rotated 15 degrees, 0.5em each
  side. The current item has `aria-current` and is semibold.
- `overflow`: `wrap`, `menu` or `menu-with-root`: hidden crumbs collapse into a menu button once
  they no longer fit beside their siblings (reworked in 2026).

### Avatar and AvatarStack

Source [S]: `Avatar/Avatar.tsx`, `Avatar.module.css`, `AvatarStack/AvatarStack.module.css`.

- **Avatar:** default 20px, any pixel size or a per-viewport size; circle with a 1px ring;
  `square` gives a radius of `clamp(4px, size - 24px, 6px)`.
- **AvatarStack:** avatars overlap by 55% of their size; `variant="cascade"` or `stack`; with three
  or more it compacts further; it spreads apart on hover or focus (`disableExpand` turns that off);
  `alignRight`.

### RelativeTime

Source [S]: `RelativeTime/RelativeTime.tsx`.

- Wraps the `<relative-time>` custom element. `format` (`relative`, `duration`, `elapsed`,
  `micro`, `auto`), `tense`, `threshold` (past it, show the absolute date), `prefix`; the full date
  is the `title`. 2026 added `absoluteFormat="compact"` and a forwarded ref (changelog).

### Truncate

Source [S]: `Truncate/Truncate.tsx`.

- `maxWidth` (default 125px), `inline`, `expandable` (shows in full on hover), `title` required so
  the whole text is reachable.

### Tooltip

Source [S]: `TooltipV2/Tooltip.module.css`.

- Built on the HTML `popover` attribute. Max width 250, padding 4 by 8, 12px text, radius 6, dark
  fill, 100ms appear.
- `direction`: n, s, e, w and the four corners. `type`: `label` (names the trigger) or
  `description`. IconButton creates its own from `aria-label`.
- Shows on hover and on focus; Esc hides; never holds interactive content. Empty text never opens
  (2026).

### Overlay and AnchoredOverlay

Source [S]: `Overlay/Overlay.module.css`, `AnchoredOverlay/AnchoredOverlay.module.css`,
`FeatureFlags/DefaultFeatureFlags.ts`.

- **Overlay:** min width 192, max the viewport minus 32, radius 12, floating small shadow, fades
  in. Widths: small 256, medium 320, large 480, xlarge 640, xxlarge 960, auto (note: the
  component's own small is 256, not the 320 of the token). Heights and max heights: xsmall 192,
  small 256, medium 320, large 432, xlarge 600, auto, fit-content. `responsive="fullscreen"` on
  narrow screens.
- **AnchoredOverlay:** `renderAnchor`, `side` (`outside-bottom`, `outside-top`, `outside-left`,
  ...), `align` (`start | center | end`), 4px from the anchor, flips when it would leave the
  screen; `onOpen` and `onClose` report the gesture (anchor click, outside click, Escape, Tab);
  `focusTrapSettings` and `focusZoneSettings` pass through.
- **Positioning:** JavaScript (`anchoredPosition` from `@primer/behaviors`) by default. A CSS
  anchor-positioning path (`anchor()`, `position-try-fallbacks`, `popover`) is built but stays off
  by default (`primer_react_css_anchor_positioning: false` in 38.49.0).

### Autocomplete

Source [S]: `Autocomplete/`.

- `Autocomplete.Input` (a TextInput), `Autocomplete.Overlay`, `Autocomplete.Menu` (an ActionList
  listbox) with `selectionVariant` single or multiple, `addNewItem`, `loading` (spinner, padding
  16) and an empty message (padding 16).
- **Keyboard:** focus stays in the input; arrows move an `aria-activedescendant` highlight (the
  focus zone's active-descendant mode); Enter picks; Esc closes. For several values it pairs with
  `TextInputWithTokens` (tokens wrap inside the field; padding 6 by 12).

### FormControl, TextInput, Checkbox and Radio groups

Sources [S]: `FormControl/*.module.css`, `internal/components/InputLabel.module.css`,
`InputValidation.module.css`, `TextInputWrapper.module.css`, `Checkbox/Checkbox.module.css`,
`Radio/Radio.module.css`.

- **FormControl:** `FormControl.Label` (14px semibold, a required marker), the control,
  `FormControl.Caption` (12px muted), `FormControl.Validation` (12px semibold with an icon, success
  or error colour). Parts 4 apart. Checkbox, radio and switch use the horizontal layout: control
  then label 8 apart. IDs and `aria-describedby` are wired automatically.
- **TextInput:** small 28 (min height, padding 3 by 8, 12px), medium 32, large 40 (padding 10 by
  8); 14/20 text; 1px control border, radius 6, a faint inset shadow. Focus: accent border plus a
  2px accent outline. Error: danger border and danger outline on focus. Slots `leadingVisual`,
  `trailingVisual`, `trailingAction`; `loading`; `monospace`; `contrast`.
- **Checkbox:** 16px box, radius 3, checked and indeterminate fill with the checked control
  colour, 80ms tick drawn with a clip-path.
- **Radio:** 16px circle; checked is a 4px thick border in the checked colour around a light
  centre.
- **CheckboxGroup and RadioGroup:** a `fieldset` with `Label` (the legend), `Caption`,
  `Validation`; `required`, `disabled`. Keyboard is native: Tab per checkbox; for radios, Tab
  enters the group and arrows move and select.

### ToggleSwitch

Source [S]: `ToggleSwitch/ToggleSwitch.tsx`, `ToggleSwitch.module.css`.

- A `<button aria-pressed>`, not a checkbox. Medium 64 by 32, small 48 by 24, radius 6 (not a
  pill). The knob moves in 80ms; on a coarse pointer an invisible layer brings the hit area to 44
  high.
- An "On" or "Off" word beside it (`statusLabelPosition` `start | end`, `buttonLabelOn`,
  `buttonLabelOff`), so the state is never colour alone. `loading` shows a spinner beside it.

### Spinner and SkeletonBox

Source [S]: `Spinner/Spinner.tsx`, `Skeleton/SkeletonBox.module.css`, `Skeleton/skeleton.module.css`.

- **Spinner:** small 16, medium 32 (default), large 64; 2px stroke; one turn per second, linear.
  `srText` defaults to "Loading". `delay`: `short` 300ms, `long` (or `true`) 1000ms, or a number,
  so a fast answer never flashes a spinner.
- **SkeletonBox:** 16 high by default, radius 3, shimmer on the compositor (2026). Siblings:
  `SkeletonText` (lines at a text size), `SkeletonAvatar`.

## 3. How Primer is built today

### Styling: CSS modules, no runtime

- `@primer/react@38.0.0` (released 2025-10-27) removed styled-components and styled-system from
  its dependencies, removed the `sx` prop from every component, and removed the `Box` export
  ([changelog 38.0.0](https://github.com/primer/react/blob/%40primer/react%4038.49.0/packages/react/CHANGELOG.md)).
  A bridge package, `@primer/styled-react`, carried `Box` and `sx` for consumers during the move;
  whether it is still published is [U].
- Each component has a `.module.css` file. On github.com the generated classes read
  `prc-<Component>-<class>-<hash>`, for example `prc-Button-ButtonBase-9n-Xk` [M].
- Variants and sizes are attribute selectors inside `:where()`, so they carry zero specificity and
  a consumer `className` always wins [S].
- Shared CSS comes from `@primer/postcss-preset-primer`: mixins `focusOutline`,
  `focusOutlineOnEmphasis`, `activeIndicatorLine`, `buttonReset`, and custom media
  (`--viewportRange-narrow`, `-regular`, `-wide`) from the Primitives [S,
  [mixins](https://github.com/primer/react/tree/%40primer/react%4038.49.0/packages/postcss-preset-primer/src/mixins)].
- Layout without `Box` is `Stack` (gap and padding `condensed | normal | spacious`, `wrap`
  including `balance` since 2026) [S].
- Staged changes ship behind feature flags with a provider; ten are defined in 38.49.0, all off by
  default (CSS anchor positioning, SelectPanel fullscreen on narrow, selected-first ordering,
  ActionList item gap, Blankslate compact default, and others) [S].
- 2026 work: React Compiler on ActionMenu and TreeView, compositor-only shimmer, and an MCP server
  for coding agents, `@primer/mcp` 1.1.3 ("connects AI tools to the Primer Design System"), plus
  component docs for "your installed version" [S, changelog].

### Design tokens (Primitives)

- Tokens are CSS custom properties in two layers: `base` (`--base-size-8`,
  `--base-duration-200`, `--base-easing-easeOut`) and `functional` (`--control-medium-size`,
  `--overlay-width-small`, `--text-body-size-medium`, colour roles per theme) [S].
- Components use only functional tokens plus a few `--base-size-*` steps. Size tokens include
  coarse and fine pointer files that redefine `--control-minTarget-auto` and stack gaps [S].
- Themes switch with `data-color-mode`, `data-light-theme`, `data-dark-theme` (see
  `primer-geist.md`).

### Overlays

- `Overlay` (the surface), `AnchoredOverlay` (surface plus trigger plus positioning, used by
  ActionMenu, SelectPanel, Autocomplete), `Dialog` (modal), `Tooltip` (popover API), `Portal`.
- Positioning is `anchoredPosition` from `@primer/behaviors` today; CSS anchor positioning is
  built and flagged off [S].

### Focus management and accessibility

- **`focusZone`** ([docs](https://github.com/primer/behaviors/blob/main/docs/focus-zone.md)):
  makes a container one Tab stop and moves focus with chosen keys (`ArrowVertical`,
  `ArrowHorizontal`, `HomeAndEnd`, `PageUpDown`, also `JK`, `HL`, `WS`, `AD`). It manages
  `tabindex` itself (roving tabindex). `focusOutBehavior` `stop | wrap`; `focusInStrategy`
  `previous` (default: return to the last focused item), `first`, `closest`. An active-descendant
  mode keeps DOM focus in a text field and moves `aria-activedescendant` instead, used by
  SelectPanel and Autocomplete.
- **`focusTrap`**: keeps Tab inside a dialog or modal overlay and restores focus on close.
- **TreeView** has its own roving tabindex and typeahead (`useRovingTabIndex`, `useTypeahead`).
- Announcements go through a shared live region (`live-region/`): button loading, SelectPanel
  result counts (debounced), DataTable selection counts [S].
- Every component doc records an accessibility review date, for example Button `a11yReviewed:
  2025-01-08` [S]. The CSS carries `forced-colors` rules for High Contrast mode throughout [S].

## 4. GitHub Projects and Issues, as components

### Project frame

| Part | What it is | Measured or documented |
|---|---|---|
| View tabs | folder-style tabs, one per saved view, "New view" at the end | 37 high, padding 8 by 16, 14/20; the selected tab is white with a 1px border and 6px top corners [M]. A dot marks unsaved changes; tabs drag to reorder [D] |
| Filter bar | one text field with qualifier syntax, autocomplete and syntax colouring, item count and a clear button at the end | about 32 high, radius 6, 1px border; count "187" at the right [M]. Cmd or Ctrl+F focuses it [D] |
| View button | opens the view menu | Button medium, 32 high [M] |
| View menu | layout switch (Table, Board, Roadmap) on top; rows "Fields", "Group by", "Sort by", "Slice by", each showing its current value at the right; switches "Show hierarchy", "Show agent sessions"; Discard and Save at the bottom | overlay 300 wide, radius 12, floating shadow (1px ring at 25% plus two soft drops); rows 32 high, switch rows 36 [M] |
| URL | the view state | `layout=table`, `groupedBy[columnId]=Status`, `pane=issue&itemId=...&issue=owner|repo|number` [M] |

Views [D: [managing views](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/managing-your-views)]:
sorting, reordering, filtering or grouping shows a dot on the tab; **Save changes** in the view
menu keeps it for everyone, otherwise only you see it. Views duplicate, rename and delete from the
same menu.

### Table layout

Sources: [M] the public roadmap table; [D]
[table layout](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-table-layout),
[keyboard shortcuts](https://docs.github.com/en/get-started/accessibility/keyboard-shortcuts).

- **Structure [M]:** `role="grid"`, white, with grid lines. Column widths are CSS variables per
  column on the root (`--column-Status-width: 200`), and row height is one variable
  (`--table-cell-height: 37px`, `--table-cell-padding-y: 12px`).
- **Header row [M]:** 34 high, no fill, 12/18 semibold in the muted colour, padding 8 by 12. Each
  header has a 28px IconButton for its column menu (sort, group, hide, ...).
- **Rows [M]:** 37 high by default, 14/21 text, a 1px line in the muted border colour (70%
  alpha) between rows.
- **Columns [M]:** row number and drag handle 60; Title (here 589, resizable); every field 200 by
  default; an "add field" column 50 wide holding a plus button.
- **Title cell [M]:** padding 12; a 20px space for the hierarchy chevron; a 16px state icon (green
  for open); the title link 14/20; the `#number` muted after it.
- **Field cells [M]:** a single-select value is a Token medium (20 high, pill); labels are Label
  pills 20 high, 4 apart.
- **Grouped [M]:** a group header row 44 high, sticky under the column header (`top: 34px`),
  padding-left 16: collapse chevron, a coloured status dot, the group name, a counter, and a group
  actions menu. Field sums appear in each group header [D]. Dragging an item into a group sets
  that field [D]. Not groupable: title, labels, reviewers, linked pull requests [D].
- **Hierarchy [D]:** "Show hierarchy" nests sub-issues under parents in the table, expandable to
  eight levels, and keeps grouping, slicing, sorting and filtering
  ([changelog 2026-01-15](https://github.blog/changelog/2026-01-15-hierarchy-view-now-available-in-github-projects/),
  GA 2026-03-19).
- **Row height [D]:** four presets in the view options: Single, Medium, Tall, Extra Tall
  ([changelog 2026-06-25](https://github.blog/changelog/2026-06-25-saved-views-for-repository-issues-and-adjustable-row-heights-in-projects)).
  Only the 37px default was measurable logged out; the other three heights are [U].
- **Slice by [D]:** a side list of one field's values; clicking a value filters the view and
  respects the current filter.
- **Built-in fields seen [M]:** Assignees, Status, Labels, Repository, Milestone, Linked pull
  requests, Reviewers, Type, Parent issue, Sub-issues progress, Created, Updated, Closed, plus
  custom fields.
- **Keyboard [D]:**

  | Key | Action |
  |---|---|
  | Arrows | move cell focus |
  | Enter | edit the focused cell (toggle) |
  | Esc | cancel the edit |
  | Cmd or Ctrl+Shift+\ | open the row actions menu |
  | Shift+Space | select the item |
  | Shift+Up, Shift+Down | extend the selection |
  | Space | open the selected item (the peek) |
  | e | archive the selected items |
  | Cmd or Ctrl+F | focus the filter |

### Board layout

Sources: [M] the public roadmap board; [D]
[board layout](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-board-layout).

- **Board [M]:** padding 8 by 16; columns side by side, scrolling horizontally.
- **Column [M]:** 350 wide, muted fill, 1px border, radius 6. Header 44 high, padding 8, 8, 4,
  16; a status dot, the title 14/21 semibold, a counter. Column limits show as count over limit and
  highlight when exceeded, without blocking [D]. Field sums sit at the top of each column [D].
- **Card [M]:** 318 wide (8 from the column edge), white, 1px border, radius 6, resting shadow
  (two 1 to 2px drops at 3 to 4% alpha), 8 between cards. Inside: padding 8 top and 12 bottom,
  content 12 from the sides; a repository and number line; the title 14/18 regular; a row of 20px
  labels 4 apart, 8 below the title.
- **Interaction [D]:** drag one or several cards across columns to change the field; with a sort
  on, cards cannot be reordered inside a column. Clicking a value on a card filters by it.
  Keyboard: Enter or Shift+Space picks up, arrows move one step, Cmd or Ctrl+arrows move to the
  end, Enter drops, Esc cancels.

### Roadmap layout

Sources: [M] CSS variables on the public roadmap; [D]
[roadmap layout](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-roadmap-layout).

| Variable [M] | Value |
|---|---|
| `--roadmap-row-height` | 40 |
| `--roadmap-group-header-height` | 44 |
| `--roadmap-pill-height` | 28 (the item bar) |
| `--roadmap-pill-border-radius` | 5 |
| `--roadmap-pill-padding` | 8 |
| `--roadmap-title-column-default-width` | 420 (min 75, max 1000) |
| `--roadmap-number-column-width` | 60 |
| `--roadmap-date-column-width` | 120 |
| `--roadmap-item-grab-handle-width` | 21 |
| `--omnibar-height` (the add-item row) | 45 |

Controls [M, D]: Markers (iterations, milestones, item dates as vertical lines), Sort, Date fields
(which fields are start and target), zoom Month, Quarter or Year, Today. Bars drag to change dates.

### The peek (side panel)

Source [M]: opening an item from the table.

- Clicking a title opens the item over the view from the right and writes it into the URL
  (`pane=issue&itemId=88046209&issue=github|roadmap|1025`), so the peek is shareable and survives
  a reload.
- At a 1440 viewport the panel is 1280 wide and full height under the global header; white; radius
  12 on its two left corners; a large shadow (`0 40px 80px` at 24% alpha). Whether it resizes is
  [U].
- It renders the full issue view, not a summary: PageHeader title 32/40 weight 400 with the number,
  a medium StateLabel, a repository token, the body as the first comment, the Timeline of events,
  and the metadata sidebar on the right (same as the issue page below). The project's own fields
  (Status, custom fields) are rows 28 high inside a "Projects" box in that sidebar, editable in
  place.

### The issue page

Sources: [M] issue #1025; [D]
[changelog 2025-09-11](https://github.blog/changelog/2025-09-11-a-rest-api-for-github-projects-sub-issues-improvements-and-more/),
[changelog 2025-04-09](https://github.blog/changelog/2025-04-09-evolving-github-issues-and-projects/),
[sub-issues](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/adding-sub-issues),
[issue types](https://docs.github.com/en/issues/tracking-your-work-with-issues/configuring-issues/managing-issue-types-in-an-organization).

- **Layout [M]:** a content container max 1280 wide with 24 padding on each side; the main column
  (912 at a 1440 viewport), 24 gap, then the metadata sidebar 296 wide (PageLayout's medium pane
  width from 1012px). A compact sticky header appears once the title scrolls away.
- **Header [M]:** PageHeader: title 32/40 weight 400 and `#number`; StateLabel medium; actions
  (Edit, New issue, copy link).
- **Body and comments [M]:** each comment is a bordered box with a header row (avatar, author,
  time, role chip such as "Collaborator", a menu) and a body with padding 16; reactions under it.
- **Metadata sidebar [M, D]:** sections 8 apart, each a 12/18 semibold muted heading over its
  value (about 56 high when empty: "No one assigned"). Order: Assignees, Labels, Type, Projects
  (with that project's fields), Milestone, Relationships (parent and sub-issues), Development,
  Notifications, Participants. Since September 2025 the sidebar stays visible while the thread
  scrolls [D].
- **Sub-issues [D]:** up to 100 per parent, eight levels deep; "Create sub-issue" under the body
  (a dialog with title, description, type, assignees, labels, projects, milestone and "Create more
  sub-issues"), or "Add existing issue". Progress shows in projects as a field. Shortcuts: Alt+Shift+C
  create, Alt+Shift+A add existing, Alt+Shift+P edit parent (Option on a Mac).
- **Issue types [D]:** up to 25 per organisation; defaults task, bug, feature; each has a name, a
  description and a colour; shown on lists and on the issue; filterable (`type:"bug"`).
- **Issue list [D]:** a filter bar with autocomplete and syntax highlighting; AND, OR and
  parentheses (`is:issue type:Bug OR type:Feature`); "create more" to stay in the new-issue form;
  saved views for repository issues (2026-06-25). Keys: C new issue, Cmd or Ctrl+/ search, L
  labels, A assignee, M milestone, U author, O or Enter open.

### Filter syntax (Projects)

Source [D]: [filtering projects](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/filtering-projects).

| Pattern | Example | Meaning |
|---|---|---|
| field:value | `status:"In progress"` | match a field |
| space | `label:bug status:Todo` | AND |
| comma | `label:bug,support` | OR inside one field only |
| repeated | `assignee:a assignee:b` | must have both |
| hyphen | `-assignee:octocat` | NOT |
| comparison | `points:<=10`, `date:>=2022-06-01` | number, date, iteration |
| range | `priority:1..3`, `date:@today..@today+7` | inclusive range |
| wildcard | `label:*bug*`, `title:API*` | partial match |
| presence | `has:assignee`, `no:label`, `-no:FIELD` | empty or not |
| keywords | `@me`, `@today`, `@current`, `@next`, `@previous` | relative values |
| state | `is:open`, `is:closed`, `is:issue`, `is:pr`, `is:draft`, `reason:"not planned"` | lifecycle |
| time | `updated:>@today-1w` | last update |
| hierarchy | `parent-issue:org/repo#4`, `type:"bug"` | sub-issues and types |

A new item added while a filter is active takes the filter's values (adding under
`status:"In progress"` sets that status) [D].

## 5. What UDesign should copy, and what it should not

The binding rules apply to every item: one accent-filled control per screen and none in chrome,
navigation or a repeated block; a pressed state on everything interactive; `Button pending`; motion
roles only; tokens only; `Pressable` for clickable rows, and no press on a `TableRow`.

### Copy these 15

1. **One `size` prop on every control, mapped to the ladder.** `small | medium | large` = 28 / 32
   / 40 on a fine pointer, the hit area at 44 on a coarse one (Primer's `--control-minTarget-auto`).
   Same names on Button, IconButton, Input, select trigger, ChoiceGroup, Switch. *Why:* one rule an
   agent cannot get wrong, and it is already UDesign's D-33 split.
2. **The slot vocabulary.** `leadingVisual`, `trailingVisual`, `trailingAction` as props on single
   controls; `X.LeadingVisual` subcomponents in compound ones; `data-size`, `data-variant`,
   `data-component` as the only styling hooks, inside `:where()`. *Why:* the static twin
   (`ud-*` classes) can use the same attributes, so React and no-React pages share one CSS.
3. **`inactive` beside `disabled`.** Focusable, readable, says why (tooltip or dialog). *Why:*
   operations screens are full of "you cannot ship this yet"; a dead disabled button explains
   nothing.
4. **One row primitive (ActionList) behind menus, nav, pickers and comboboxes.** Rows 28 / 32 /
   40, padding 8, radius 6, inset 8 from the surface, description inline or below, the current
   item marked by a 4px bar. *For UDesign:* the bar and the selected fill use
   `--interactive-selected-border` and `--interactive-selected`, never the accent (rule 5).
5. **ActionMenu for commands, SelectPanel for values.** A menu never filters and never holds
   inputs; a value picker (assignee, status, client, garment) is a panel with a filter field,
   selected items first, single closing on choice, multiple staying open, and a modal variant with
   Save and Cancel. *Why:* this is how every property in ECHELON and GlobalVision will be edited.
6. **Two tables, chosen per screen.** A read table is a native `<table>` (Primer DataTable): no
   row press, one visible row action in the last column, the rest in a ghost IconButton menu. An
   edit table is a grid (Projects): arrow keys between cells, Enter to edit, Esc to cancel.
   *Why:* matches "a TableRow has no press state" and gives inline editing a real keyboard model.
7. **Density as one variable per view.** Projects drives every row from `--table-cell-height`;
   Primer DataTable from `cellPadding`. UDesign: `--row-height` 36 / 44 / 48 / 56 (compact,
   default, comfortable, floor), chosen per view and saved with it.
8. **Bulk actions replace the header row.** Select rows, and the header becomes "N selected" plus
   the actions, with the change announced and focus recovered when it closes. *Why:* no floating
   toolbar to cover rows, and the screen's one accent can move there when a bulk commit is the
   screen's main action.
9. **Sticky group headers with sums.** 44 high, under the column header: chevron, status dot (with
   the word, ban 11), name, counter, field sums, a group menu. Dragging into a group sets the
   value. *Why:* "group by status, sum the quantities" is the core of a production board.
10. **Saved views as tabs with a dirty dot, state in the URL.** Layout, filter, group, sort, slice,
    density and the open item all live in the query string; the tab shows a dot until Save. *Why:*
    a link to "late orders grouped by client" is shareable, and back and forward just work.
11. **A filter bar with qualifier syntax.** `status:`, `client:`, `assignee:@me`, `-label:`,
    `due:<@today`, `qty:10..50`, `has:`/`no:`, comma for OR, autocomplete for fields and values,
    syntax colouring. A new item created under a filter takes its values. *Why:* one field replaces
    rows of dropdowns, and power users get speed without hurting beginners.
12. **The peek is the full record, deep-linked.** Title click opens the item from the right with
    `?item=` in the URL; Esc closes and returns focus to the row; Space opens the selected row.
    *For UDesign:* a `Sheet` at the side, full record inside, its own one accent (rule 5).
13. **The record page: main column plus a 296px property sidebar.** Sections 8 apart, each a 12px
    semibold muted heading over its value, each edited in place by its own picker, sticky while the
    thread scrolls; a Timeline of events in the main column. *Why:* it fits orders, clients and
    jobs as well as issues, and it is the layout the owner already reads every day.
14. **Zero-shift details.** A counter with nothing to count renders nothing; a tab reserves its bold
    width before it is current; a dialog's footer line appears only when the body scrolls; a
    spinner waits 300ms before it shows. *Why:* each removes a jump that reads as a bug, and the
    first is already UDesign's rule for empty elements.
15. **One focus utility for every composite widget.** A focus zone (arrows, Home and End, focus
    returns to the last item, active-descendant mode for comboboxes) and a focus trap for dialogs,
    shared by menus, pickers, trees and the grid. *Why:* keyboard behaviour is consistent because
    it is one piece of code, not twelve.

### Do not copy these 5

1. **Accent-coloured position markers.** Primer fills the current pagination page with the accent,
   draws the NavList and TreeView bar in the accent, and underlines tabs in coral. In UDesign that
   puts the accent in navigation and repeated blocks (rule 5, ban 26). Mark position with ink, a
   selected fill and the selected border role.
2. **Bordered, shadowed cards.** Primer's `Card` and the Projects board card draw a 1px border and
   a resting shadow. The owner chose A's cards (no border, one tone step off the surface), and ban
   21 forbids a shadow on an operations content card. Keep Projects' board *structure* (columns,
   header with count and sums, 8px between cards), not its card skin.
3. **12px table text.** DataTable's default body is 12px on a 20px line. GitHub's own Projects
   table uses 14px in cells and keeps 12px for headers only. UDesign's operations body is 14px and
   the shop floor needs more, so cells stay at the body size.
4. **Primer's loading and entrance mechanics.** Button loading hides the label with
   `visibility: hidden` and relies on a live region; UDesign keeps the label transparent so the
   accessible name stays (D-39). Dialog enters by scaling from 0.5 over 200ms with a literal
   cubic-bezier; UDesign uses its `--motion-*` roles and intensity cap (rule 4, ban 19).
5. **SegmentedControl's keyboard model.** Every segment is its own Tab stop and the arrow keys do
   nothing. UDesign's ratified `ChoiceGroup` is a radio group with one Tab stop and arrows that
   move and choose (D-49), which is faster on a keyboard and matches the platform. Keep it; copy
   only the visual (track, 4px inset knob, 32 high).

## Not finished or not verifiable

- Pixel heights of the Medium, Tall and Extra Tall row presets in Projects: the option is not shown
  to a logged-out visitor, so only the 37px default is measured.
- Whether the Projects peek panel resizes, and its width rule at other viewports (1280 at 1440 is
  the one measurement).
- The new `IssueLabel` (experimental) and `SelectPanel2`, `Tabs` in `@primer/react/experimental`
  were listed but not read.
- Primer's GitHub-only components (the Projects grid, the filter bar with syntax colouring, the
  sticky issue header) are closed source; they are described from the live DOM only.
- `primer/design` guideline files were last pushed 2025-07-02; where they and the 38.49.0 source
  differ, the source was used.
- Comment box radius on the issue page and the exact SelectPanel default width were not measured.
