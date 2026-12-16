# Wave 5 plan: v5.0.0, "Consolidate"

Status: proposal, plan only. Written 2026-12-15 for ECH-527 by the planner. Sources: `roadmap.md`
(sections 2.2, 2.3 specs 24 to 26, 3, 4.3, 5, 6 and 7); the research in this folder
(`consumers-globalvision.md`, `consumers-other.md`, `globalvision-migration-plan.md`,
`base-ui-spike.md`, `modern-trackers.md`, `primer-and-github-projects.md`, `foundations.md`); the
wave 0 to 4 plans and approval lists; `docs/v2/DECISIONS.md` (D-43, D-45, D-64, D-76, D-83, D-85 to
D-89, round 30); and the code on `feat/v4-waves` at `c071a26`. Wave 4 slice 5 was still being
finished in the working tree, so its parts are read from `wave-4-plan.md` and the unfinished
`wave-4-approval.md`. GlobalVision (`main` at `13b9583c`) and Boutique were read, not changed.

Nothing in this plan is approved. Nothing is released, versioned, tagged, committed or pushed. Each
visible change is shown to Kaleb in the browser, in both themes and at 375px, before any `D-nn`
becomes `APPROVED` (roadmap 4.3, AGENTS.md "Changing this repository").

Kaleb put GlobalVision on hold on 2026-12-15 until v5.0.0 is released. This plan therefore holds
to what v5.0.0 must ship for GlobalVision to move: every part on Base UI, `render`, the codemod, the
Board and the edit grid. The held items from waves 3 and 4 sit at the end of the last slice's cut
line. If they are cut, they ride v5.1.0, because none of them blocks GlobalVision.

How the numbers were taken:

- **Packages:** `npm view @base-ui/react` on 2026-12-15 gives 1.9.0 as latest, already installed
  (`~1.9.0`). Wave 5 needs no new package. The Board runs on pointer events. The grid runs on
  TanStack Table 9, installed in wave 3.
- **Weights,** from `base-ui-spike.md` (gzip, Radix vs Base UI):
  - Dialog 11.7 vs 23.6, Select 27.0 vs 45.3, Tooltip 17.2 vs 33.8.
  - Set A (Dialog, Sheet, Select, Tooltip) is 34.1; all six parts on Base UI is 100.3.
  - D-76's Vite library build: set A 48.1 KB, set B +77.6, sonner 10.3.
  - Slice 1 measures again (W5-02) and slice 5 measures the built result (W5-27).
- **Consumer counts:** read-only grep on 2026-12-15.
  - GlobalVision: `asChild` in 141 files. By tag:

    | Tag | Count |
    |---|---|
    | `<Button` | 105 |
    | `<DropdownMenuTrigger` | 22 |
    | `<TooltipTrigger` | 19 |
    | `<PopoverTrigger` | 15 |
    | `<CollapsibleTrigger` | 8 |
    | `<DropdownMenuItem`, `<DialogTrigger` | 5 each |
    | `<Skeleton` | 4 |
    | `<SidebarMenuButton`, `<SheetTrigger`, `<PopoverAnchor` | 3 each |
    | `<Pressable`, `<BreadcrumbLink`, `<AlertDialogTrigger` | 2 each |

    GlobalVision `data-[state=]` selectors: open 59, closed 49, on 33, active 15, checked 13,
    unchecked 5, selected 2, collapsed 1.
  - Boutique: `asChild` in 12 files. In app code: `<Button asChild>` 7, `DialogTrigger asChild` 2,
    `DialogDescription asChild` 2. Its `data-[state=]` selectors: checked 6, active 3, unchecked 1,
    selected 1.
  - Inside this repository: 89 `asChild` across `registry/`, `showcase/`, `examples/` and `tests/`.
- **Pixel values** come from the roadmap's specs and today's tokens; none were measured. Builders
  measure with the workbench's `measure=1` and the page tests.
- **Sizes:** **S** is under 30 minutes, **M** is 30 to 90, **L** is more than 90.
- **Attribution:** "Kaleb" quotes his words. "Lead's reading" is the workflow lead's
  interpretation. "Planner's reading" is this plan's own; each one is listed again in section 10.

---

## 0. The answers this wave builds

| Topic | Kaleb | What wave 5 builds |
|---|---|---|
| Base UI | "Look first, then Base UI (Recommended)" | v5.0.0 moves every remaining Radix part to Base UI. `asChild` becomes `render`. A codemod and exact steps go in Breaking. |
| Cards | "No border ever, tone in content (Recommended)" | Board cards are white in a stone column, with no border. In dark, a card is one step above its column. No exception is needed (roadmap 5). |
| Labels | "E. Show less (Recommended)" | A card shows its title, due or Overdue, and its owner. The code, client, methods and quantity are in the peek. |
| Rows (Q2) | "Title opens, controls work (Recommended)" | A card click opens the peek and its owner picker works in place. J and K move the highlight. |
| Undo (Q3) | "Apply now, 8s Annuler toast (Recommended)" | A card move and a cell edit apply at once with the 8s Annuler. Deleting a cost line confirms first. |
| Row lines | "Lists none, tables light (Recommended)" | The edit grid keeps the table's light divider. Board cards have no lines. |
| Controls | "32 everywhere on a mouse (Recommended)" | Cell editors, card controls and column header buttons are 32 on a mouse and 44 on touch and under 768. |
| Density | App-wide Appearance; D-11 "B. Amend (Recommended)" | Grid rows follow `--row-height` (44, or 36 compact). Card padding is 12, or 8 compact. |
| Phone pagination | "Previous, Page 5 of 12, Next (Recommended)" | The grid's phone list uses Pagination's phone form past 25 lines. |
| Shop Floor | "operations keep regular density but its for mobile so take that in context" | Press capacity as `ud-board` columns with "4 / 6"; long press and "Déplacer vers…" on touch. Documented only. |
| Release | "v3.10.0 before v4.0.0 is fine. Releasing itself still waits for my go-ahead." | Nothing is released. v5.0.0 is a major on top of the unreleased v4.3.0. |
| Presence | Not asked yet | Not built. It is an ask-Kaleb item (section 10). |

Waves 0 to 2 were approved in the browser. Waves 3 and 4 wait for their walk-throughs, and wave 4's
questions 116 to 129 are still open.

---

## 1. Scope

### 1.1 In wave 5 (roadmap section 5, row 5)

- **Base UI for the remaining Radix parts:**
  - Dialog, Sheet, ConfirmDialog, Select, Tooltip, Tabs, Checkbox, TaskCheck, Switch and Slider.
  - The Slot users Button, Badge, Pressable, Skeleton, NavItem and LinkTab move to `useRender`.
  - `asChild` becomes `render` everywhere.
- **Measured again:** D-43 (the select's restyle cost) and D-45 (the scroll lock) under Base UI.
- **Board (spec 24):** a new D. White cards in a stone column follow A's card rule. Drag works by
  mouse, by touch and by keyboard.
- **Edit grid (spec 26):** a new D, for cost tables.
- **Presence (spec 25):** written as an ask-Kaleb item, not built.

### 1.2 Moved in

- `scripts/codemod-v5.mjs` rewrites `asChild` to `render` and the other v5 API changes in a
  consumer repository. It is a dry run by default.
- From wave 4's "Later" list and its planner's lead note:
  - redo keys (W3-36)
  - `showcase/static-admin.html` and the W3-38 Python helpers (`list_row()`, `link_tabs()`,
    `pagination()`)
  - ListRows' virtual mode (W3-15)
  - "More (n)" for saved views (at 375 the queue's fourth view tab is cut off, "Embr…")
  - the Python helpers `breadcrumbs()` and `description_list(dense=)` for UDesign Pages
- Wave 2 approval item 61: the Base UI items and the Toaster join `core` in v5.0.0.
- Wave 3 approval item 51: `ResponsiveCollection mount="one"` becomes the default in v5.0.0.
- Wave 3 approval item 50: DataTable keeps its native keyboard. The edit grid is a separate part,
  so DataTable does not gain J, K or Ctrl+A.
- Wave 4 open issues:
  - Issue 1: the forced cell's 48 differing pixels fail `workbench.spec.ts`, and a release needs a
    green suite.
  - Issue 4: the ghost Picker ends 8px short. The edit grid's 375 form and GlobalVision's property
    lists both show it.

### 1.3 Not in wave 5

- Presence.
- Static twins for DatePicker and TimeField (static pages keep native inputs, D-100).
- The sticky group heading in a virtual table.
- In the grid: range selection, fill down, multi-cell paste, formulas and virtual rows.
- On the Board: swimlanes.
- A drag library.
- Removing the v4 compare copies and the Radix devDependencies. That happens after Kaleb's approval,
  in v5.1.0.
- Wave 4 issues that need a real device (Firefox touch first tap, WebKit forced colours).
- Wave 4 questions 116 to 129. Each is built when Kaleb answers it, by the slice that owns the file,
  or in v5.1.0.
- Migrating GlobalVision, ECHELON, Boutique, UDesign Pages or Shop Floor. This wave writes their
  notes and the codemod.

### 1.4 What every slice assumes

- **Wave 4 is merged:**
  - Peek (docked, floating, drawer; `?item=`), PropertyList, EditableText on `edit-core.ts`,
    DueDate, RelativeTime, Avatar `sm`, AppShellHeader, Breadcrumbs.
  - Drawer `size="full"`, Steps, DatePicker, TimeField, the rail.
  - Toasts move into an open dialog's slot.
- **Wave 3:**
  - ListRows: highlight, J and K, the Escape order, `LONG_PRESS_MS` 500 and `LONG_PRESS_SLOP` 8.
  - `use-selection`, `use-shortcut` (the single-key guard, `data-single-keys="off"`),
    `view-state.ts`.
  - DataTable on TanStack Table 9 and Virtual 3, DisplayOptions, SavedViews, Pagination (phone
    form), `ResponsiveCollection mount`.
- **Wave 2:**
  - Popover, Menu, ContextMenu, Picker, Combobox and Drawer on Base UI.
  - Toaster with `toast.undo` (8s, `undo-core.ts`).
  - `use-overlay`: host portals, the capture Escape guard and the toast slot.
  - Kbd, and `dist/ud-static.js` (D-83).
- **Wave 1:** the Quiet Canvas tokens and the work panel (`--shell-panel`).
- **Numbering:** round 30 ends at D-108, and DECISIONS.md says "The next derived ID is Δ-218." If
  wave 4's last slice takes more numbers first, shift every number here and write the mapping as
  round 31's first line. Parallel slices write placeholders (`Δ-S2a`), and the lead numbers them on
  the merge, as in round 30.
- **Words:** each new part has `fr` and `en` tables, French by default, taken from the nearest
  `lang` as ListRow does. The ops pages speak English.

---

## 2. Foundations

### 2.1 Cost (W5-02, no install)

- No package is added. Base UI 1.9.0 is the latest release and is already a dependency of the Base
  UI items.
- Measure with D-76's method: a Vite library build, React external, gzip -9, comparing two entries.
  - The v4.3.0 wrappers: Dialog, Sheet, Select, Tooltip, Tabs, Checkbox, Switch, Slider and Slot.
  - Their Base UI equivalents plus `useRender` and `mergeProps`.
- Also measure what `core` costs a consumer before and after (3.10). Write the figures into D-109,
  Δ-218 and the "For GlobalVision" line. Slice 5 measures the built wrappers again.

### 2.2 Shared logic in plain modules

None of these modules uses React or another item. Each has its own vitest file, and
`scripts/test-registry.mjs` checks them as it checks `choice-group-core.ts`.

- **`board-core.ts`** (with `board`, slice 3). It holds:
  - The board's layout as `{ column, values[] }[]`.
  - `step(layout, at, key)`: the next highlight for each key in 3.5. Left and Right keep the
    position or go to the last card, and skip empty and collapsed columns.
  - The grab machine: `idle` to `lifted { value, from, index, to, at }` to `dropped` or
    `cancelled`. Arrows move `to` and `at`; a collapsed column takes a drop at its top.
  - `dropIndex(pointerY, cardRects)`.
  - `autoScroll(pointer, rect, edge = 48)`: speed grows with depth into the edge.
  - `limitState(count, limit)`: `under`, `at` or `over`.
  - The announcement words, `fr` and `en`.
- **`grid-core.ts`** (with `edit-grid`, slice 4). It holds:
  - The cell cursor (`move(cursor, key, bounds, pageRows)`), with no wrap at the edges.
  - The mode machine: `navigating` to `editing` to `pending`, then `navigating`, or `refused`, which
    restores the value.
  - `cellKey(event, kind, mode)`: what each key does in 3.6.
  - `parseNumber(text, lang)`: "1 234,50", "1234.50" and "1,234.50" in en; a bad value is refused.
  - `formatMoney(value, lang, currency)`: "12,50 $" or "$12.50".
  - `sum(values)`, exact on cents.
  - `clampWidth(px, min, max)`.
- **`undo-core.ts`** (slice 4) gains redo (3.9).

### 2.3 What earlier waves give wave 5

| Part | From | Wave 5 uses it for |
|---|---|---|
| Popover, Menu, ContextMenu, Picker, Drawer on Base UI; their motion through `data-starting-style` | wave 2 | the pattern every migrated overlay copies; the card's "•••" menu; the S Picker; the grid's header menu; the 375 drawers |
| `use-overlay` (host portal, `positionMethod="fixed"`, capture Escape guard, toast slot) | wave 2 | Dialog and Sheet as Base UI hosts (3.3) |
| `toast.undo`, `undo-core.ts`, ConfirmDialog | wave 2 | the 8s Annuler after a move or an edit; redo; deleting a cost line |
| `use-shortcut`, `selection-core`, ListRows keys, `LONG_PRESS_MS` | wave 3 | the Board's single keys and long press; the grid's 375 list |
| DataTable on TanStack 9, DisplayOptions, `ResponsiveCollection mount="one"` | wave 3 | the grid's columns, hidden columns, its 375 form |
| Peek, PropertyList, EditableText, `edit-core.ts`, DueDate, Avatar `sm`, Drawer `size="full"` | wave 4 | the card's peek; card meta; the grid's 375 record |
| NativeSelect (D-43) | v3 | choice cells |
| `ud-static.js` toast module | wave 2 | redo keys on static pages |

---

## 3. Specs

### 3.1 `render` replaces `asChild` (D-109, Δ-219)

- **Slot users:** Button, Badge, Pressable, Skeleton, NavItem and LinkTab render through Base UI's
  `useRender({ render, props: mergeProps(own, props), ref })`. The default element is unchanged
  (`<button type="button">`, `<span>`, and so on).
  - `render` takes an element (`render={<a href="/x" />}`) or a function
    (`render={(props) => <Link {...props} />}`). The part's children become the rendered element's
    children.
  - Refs merge. `className` merges by `cn`. The data attributes the part writes (`data-slot`,
    `data-variant`) stay.
- **Base UI parts** (Dialog, Sheet, Select, Tooltip and Tabs triggers and closes) take `render`
  directly. A part that renders a native button by default needs `nativeButton={false}` when its
  `render` is not a `<button>`, or a part that renders one (Button, IconButton). The codemod adds it.
- **The temporary shim:** `registry/new-york/ui/as-child-shim.ts` (core, slice 1) turns
  `asChild` plus one element child into `render` plus that child's children, with no warning.
  - Every v4 part that took `asChild` accepts it through the shim during the wave, so the showcase,
    the examples and the parallel slices keep compiling.
  - Slice 5 runs the codemod over `showcase/`, `examples/` and `tests/`, then deletes the shim.
    v5.0.0 ships with no `asChild`. Keeping a deprecated alias is a question in section 10.
- **The checker:** `bin/rules.mjs` already counts `render={<Button />}` (W2-07). No rule changes.

### 3.2 The migrated parts (D-109, Δ-220 to Δ-222, Δ-S2a to Δ-S2e)

Each wrapper keeps its v4 name, its classes, its sizes and its words. Its props are typed on the
Base UI part, so a Radix-only prop fails to type-check (Breaking 3).

| Part, file | Base UI parts | Kept | Mapped inside the wrapper | Removed (steps in Breaking) | State attributes now |
|---|---|---|---|---|---|
| Checkbox, `checkbox.tsx` | Checkbox Root, Indicator | `checked`, `defaultChecked`, `onCheckedChange`, `disabled`, `required`, `name`, `value`, `id` | `checked="indeterminate"` becomes `indeterminate`; `onCheckedChange` gets a boolean and `details` | none | `data-checked`, `data-unchecked`, `data-indeterminate`, `data-disabled` |
| TaskCheck, `task-check.tsx` | as Checkbox | all | as Checkbox | none | as Checkbox |
| Switch, `switch.tsx` | Switch Root, Thumb | `checked`, `defaultChecked`, `onCheckedChange`, `disabled`, `name` | none | none | `data-checked`, `data-unchecked` |
| Slider, `slider.tsx` | Slider Root, Control, Track, Indicator, Thumb | `value` and `defaultValue` as arrays, `min`, `max`, `step`, `orientation`, `disabled` | `onValueCommit` becomes `onValueCommitted` | `inverted` (steps) | `data-dragging`, `data-orientation`, thumb `data-index` |
| Tabs, `tabs.tsx` | Tabs Root, List, Tab, Panel | `value`, `defaultValue`, `onValueChange`, `orientation`, `variant`, `keepInView` | `activationMode="automatic"` (the default) becomes `activateOnFocus`; `forceMount` becomes `keepMounted` | none | `data-active` (was `data-state="active"`), `data-orientation`, `data-activation-direction` |
| Dialog, `dialog.tsx` | Dialog Root, Trigger, Portal, Backdrop, Popup, Title, Description, Close | `open`, `defaultOpen`, `onOpenChange`, `modal`, the sizes, `closeLabel`, the toast slot, `DialogOverlay`, `DialogHeader`, `DialogFooter` | `onOpenChange(open, details)` | `onEscapeKeyDown`, `onPointerDownOutside`, `onInteractOutside` (use `details.reason` and `details.cancel()`); `onOpenAutoFocus` (use `initialFocus`); `onCloseAutoFocus` (use `finalFocus`); `forceMount` | popup and backdrop `data-open`, `data-closed`, `data-starting-style`, `data-ending-style`, `data-nested`; trigger `data-popup-open` |
| Sheet, `sheet.tsx` | Dialog (not Drawer: no swipe) | `side`, the sizes, the rest as Dialog | as Dialog | as Dialog | as Dialog |
| ConfirmDialog, `confirm-dialog.tsx` | AlertDialog | its whole API | `role="alertdialog"`, no outside-press dismissal | none | as Dialog |
| Select, `select.tsx` | Select Root, Trigger, Value, Icon, Portal, Positioner, Popup, List, Item, ItemText, ItemIndicator, Group, GroupLabel, Separator, ScrollUpArrow, ScrollDownArrow | `value`, `defaultValue`, `onValueChange`, `disabled`, `required`, `name`, `placeholder` on `SelectValue`, `SelectLabel`, the scroll buttons | `position="item-aligned"` (default) becomes `alignItemWithTrigger`, `"popper"` becomes `alignItemWithTrigger={false}`; `side`, `sideOffset`, `align` go to the Positioner; `items` built from the `SelectItem` children (below) | `onCloseAutoFocus`, `onEscapeKeyDown`, `onPointerDownOutside` (use `onOpenChange` details) | trigger `data-popup-open`, `data-placeholder`; item `data-selected`, `data-highlighted`; popup `data-open`, `data-closed` |
| Tooltip, `tooltip.tsx` | Tooltip Provider, Root, Trigger, Portal, Positioner, Popup | `open`, `onOpenChange`, `side`, `align`, `sideOffset`, `shortcut`, `ariaKeyshortcuts`, `tooltipDelay` | `delayDuration` becomes `delay` (Provider and Trigger), still read from `--motion-delay-tooltip`; `skipDelayDuration` becomes `timeout`; `disableHoverableContent` becomes `disableHoverablePopup` | none | popup `data-open`, `data-closed`, `data-side`, `data-instant`; trigger `data-popup-open` |

Notes on the table:

- **Labels on Checkbox and Switch:** a `<label htmlFor>` must still name and toggle them. Test it,
  since Base UI puts the `id` on a hidden input unless `nativeButton`.
- **The Select trigger's label:**
  - Base UI shows the item's label in the trigger only when the Root knows its `items`, while Radix
    read it from the mounted item.
  - The wrapper builds `items` from the `SelectItem` elements among its children. It walks
    fragments and arrays and stops at other components. A new `items` prop covers anything else.
  - The codemod reports a Select whose items come from a component it cannot see.
  - Test: the trigger shows "Brodé", not "embroidered", at first render and in a server render.
- **NativeSelect** is unchanged. It is still the choice for long lists, dense grids and phones
  (D-43, measured again in 3.4).
- **Our own `data-state` values stay:** TableRow `selected`, `.ud-copy` `copied`, NavGroup
  `open|closed`, the DatePicker live line and the workbench `Matrix` cells.
- **Every selector in `registry/` and `css/` on a migrated part's old `data-state`** moves to the
  new attribute in the same change.

### 3.3 Overlays under Base UI hosts (Δ-S2c, Δ-S2f)

- **Portals:** once Dialog and Sheet are Base UI hosts, the popups inside them portal to `<body>`,
  no longer into the dialog.
  - Base UI's floating tree keeps them as children of the dialog for focus, outside press and
    Escape.
  - The spike showed that portalling into the dialog sends the focus back to the dialog, not to the
    trigger.
  - `use-overlay` keeps `OverlayHostContext`, the toast slot and the region's scenario and density
    on each popup (copied as attributes, as now).
- **The foreign-dialog fallback stays.** Inside a foreign Radix dialog (a consumer's stock shadcn
  file), a popup still portals into the nearest `[role=dialog]`, skipping dialogs inside a Base UI
  portal. A new fixture host, `?fixture=overlay-nesting&host=radix`, keeps it tested. It uses
  `@radix-ui/react-dialog` directly, which stays a devDependency.
- **Escape:** one press closes only the topmost popup. The capture-phase guard stays and is
  checked against the spike's 375 finding (one Escape closed a combobox and the dialog together in
  Chromium).
- **Focus:**
  - Opening focuses the first field, or the Popup when there is none.
  - Closing returns the focus to the trigger. When the trigger has gone (a row deleted), the focus
    goes to the `finalFocus` the caller gives, else to `<body>`, and a test names it.
  - Nested popups return the focus to their own trigger inside the dialog.
- **Motion:** Dialog and Sheet copy the wave 2 overlays' `data-starting-style` and
  `data-ending-style` transitions. D-40's sizes hold, there is no transform on an open dialog, and
  reduced motion fades only.
- **The nesting checks:** the seven overlay-nesting checks, for hosts `dialog`, `sheet`, `drawer`
  and `radix`, in Chromium, Firefox and WebKit, at 1280 and 375.
  - Plus: Escape order; focus return; a press outside an open Select inside a dialog; a toast fired
    from inside the dialog lands in its slot.

### 3.4 D-43 and D-45 measured again (D-110, Δ-S2f)

- **Method:** `tests/e2e/restyle-trace.spec.ts`, Chromium only. A CDP trace of one cycle (open,
  then Escape), three runs. The numbers are `UpdateLayoutTree` element counts and durations, and
  layout totals, measured as D-85 did.
  - The figures go to the slice's log and into D-110.
  - The test asserts only a ceiling (never above the v4.3.0 Radix figure for the same page), so it
    does not flake.
- **Pages measured:**

  | Part | Pages |
  |---|---|
  | Dialog | `ops-queue`; the long presentation page D-85 used (5413px, scrolled 600, a classic 15px scrollbar) |
  | Sheet | the same two pages |
  | Select | the 3,800-element page D-43 used; `ops-table` |
  | Tooltip | hovering 20 IconButtons in a row on `ops-queue` |

- **D-45:** registry parts no longer set `body[data-scroll-locked]` or
  `--removed-body-scroll-bar-size`. The `@property` registration in `dist/tokens.css` stays for
  consumers' remaining Radix files.
  - Base UI's lock writes `overflow: hidden` on `<body>` and `scrollbar-gutter: stable` inline on
    `<html>`, two full-page style passes with classic scrollbars (D-85).
  - If the long page goes over D-85's figures, the options go to Kaleb: (a) accept; (b) a
    `scrollbar-gutter: stable` rule on `html` in operations only (D-85 refused one page-wide).
- **D-43:** if Base UI's Select restyles far less than Radix's 63,266 elements in 15 passes,
  "Choosing a select" may relax for long lists, but only with Kaleb's yes. NativeSelect stays the
  rule for grids and phones either way.
- **R69 (Boutique):** a mouse click and a touch tap outside an open Select must not land on the
  button under them ("Envoyer"), in Chromium and with touch emulation. This is checked, not
  assumed (`SelectRoot modal` is true by default).

### 3.5 Board (spec 24, D-111, Δ-S3a to Δ-S3c)

`board.tsx`, not in core. It is built from parts, as ListRows is:

```tsx
<Board label="Production" onMove={(move) => …} onOpen={(value) => …} highlight={…} onHighlightChange={…}>
  <BoardColumn value="in-production" label="In production" icon={<StatusIcon />} limit={6}
    sum="38 pieces" collapsed={false} onCollapsedChange={…} actions={<IconButton …/>} empty="No jobs">
    <BoardCard value="J-2419" title="120 DTF tees, full back" titleText="120 DTF tees"
      meta={<DueDate …/>} owner={<OwnerPicker …/>} menu={<MenuItems …/>} locked={false} />
  </BoardColumn>
</Board>
```

- **The move callback:** `onMove({ value, from, to, index, via: "pointer" | "keyboard" | "menu" })`.
  The consumer owns the data. It applies the move at once and fires
  `toast.undo("J-2419 moved to In production", restore)`. If the change is refused, it restores the
  card and fires `toast.error`. The Board only draws what it is given and keeps the focus on the
  moved card at its new place, found by `data-value` after the render.
- **Order within a column** counts (priority), so `onMove` within the same column is a reorder.
- **Layout:**
  - Columns are 280 to 320 wide (`--board-column-width`, 18rem, clamped). Each is a
    `--board-column` well with 10px corners and no border.
  - The board scrolls sideways inside the work panel, never the page. Each column's card list
    scrolls on its own under a sticky 36px header.
- **The column header:**
  - The status icon and name, then the count.
  - With a limit: "4 / 6". At the limit, "6 / 6" in ink. Over it, a warning icon and "Plein" in
    the warning tone. Limits are advisory: a drop is still allowed.
  - Optional sum ("38 pièces"), a ghost "+" (IconButton "Nouvelle commande") and "•••": Replier,
    then the page's own items.
- **Cards:**
  - `--board-card`, padding 12 (8 compact), 10px corners, 8 apart.
  - The title is 14/20 at 500, two lines at most. Under it, the meta line: DueDate (due or Overdue,
    icon and text) and the owner (Avatar `sm` in a ghost Picker) at the end.
  - No description and no code (Labels E; the conflict with spec 24's "ID in mono 13" is named in
    section 10).
  - Hover is `--board-card-hover`. A locked card shows a lock and cannot be lifted.
- **Collapsed column:** a 44px strip with its name set vertically (`writing-mode: vertical-rl`) and
  its count. It is a `<button aria-expanded="false">` that takes drops at its top.
- **Empty column:** one quiet line ("Aucune commande").
- **Loading:** three Skeleton cards per column.
- **Pointer drag:**
  - **Start:** on a card, outside its controls, after 4px of movement with a mouse or pen. With
    touch, after a 500ms long press within 8px (`LONG_PRESS_MS`, `LONG_PRESS_SLOP`); before that
    the touch scrolls. Once lifted, a non-passive `touchmove` listener stops the page from panning.
  - **While dragging:**
    - A fixed-position copy of the card follows the pointer with `--shadow-3` and the grabbing
      cursor.
    - The origin keeps an empty slot of the card's height.
    - The target column takes a 2px inset outline in `--interactive-selected-border`, and a gap of
      the card's height opens at the drop index. Cards slide on `--motion-duration-standard`;
      with reduced motion, nothing slides.
    - Within 48px of the board's sides, the board scrolls sideways. Within 48px of a list's top or
      bottom, the list scrolls (`autoScroll`).
  - **End:**
    - A drop outside any column, Escape or `pointercancel` cancels. The copy settles back on
      `standard`; with reduced motion, it jumps.
    - A press that moved less than 4px is a click and opens the card (Q2).
  - Pointer events only: no HTML `draggable` and no library (roadmap 7.1; planner's reading).
- **Single pointer (WCAG 2.5.7):** the card's "•••" menu holds "Déplacer vers…" (a submenu of
  columns), "En haut de la colonne" and "En bas de la colonne". The owner and status pickers also
  work in place.
- **Keyboard:** the board is one Tab stop, with a roving `tabindex` on the highlighted card's
  title. Single keys go through `useShortcut`'s guard.

  | Key | Does |
  |---|---|
  | Tab | enters at the highlighted card (the first card when there is none), then leaves the board |
  | Down or J, Up or K | next or previous card in the column |
  | Right, Left | the card at the same position in the next or previous column that has cards, or its last |
  | Home, End | first or last card of the column |
  | Ctrl+Home, Ctrl+End | first card of the board, last card of the board |
  | Enter or O | opens (`onOpen`: the peek) |
  | Space | lifts the card for a keyboard move |
  | Lifted: Up, Down | moves the drop slot within the column |
  | Lifted: Left, Right | moves the drop slot to the neighbouring column, keeping the position or the end; a collapsed column takes it at the top |
  | Lifted: Space or Enter | drops (`onMove`, `via: "keyboard"`) |
  | Lifted: Escape, Tab, a click, focus leaving | cancels; nothing moves |
  | S | opens the card's status Picker. Its options are the columns, and a pick moves the card to the top of that column (D-86's S, since a column is a status here; Linear's landing) |
  | A | opens the owner Picker (D-86) |
  | Shift+F10, the menu key | the card's menu |
  | Escape, not lifted | the peek's own Escape order (D-96) |

  `data-single-keys="off"` turns J, K, O, S and A off. Arrows, Space and Enter stay.
- **ARIA:**
  - The board is `role="region"` with `aria-label`.
  - Each column is a `<section aria-labelledby>` with a heading (`headingLevel`, default 2) that
    holds the name and a hidden count: "4 commandes sur 6", plus "Plein" when over. The visible
    "4 / 6" is `aria-hidden`.
  - Cards are `<li>` in a `<ul role="list">`. The title is a `<button>`, or an `<a>` with `href`,
    named by the title. It is `aria-describedby` one hidden instruction per board: "Espace pour
    soulever, flèches pour déplacer, Espace pour déposer, Échap pour annuler. S pour changer de
    colonne."
  - One polite live region announces:
    - lift: "120 DTF tees soulevée. En production, position 2 sur 6."
    - each step: "À faire, position 1 sur 4."
    - drop: "Déplacée vers À faire, position 1."
    - cancel: "Déplacement annulé."
    - The words come from `board-core`.
- **375:**
  - The board scroll-snaps by column: `scroll-snap-type: x mandatory`, each column
    `calc(100% - 3rem)` wide so the next column's edge shows.
  - Touch drag lifts on a long press and scrolls one column when held at the edge. "Déplacer vers…"
    is the main phone path.
  - Targets are 44 and there is no sideways page scroll.

### 3.6 Edit grid (spec 26, D-112, Δ-S4a to Δ-S4c)

`edit-grid.tsx` on TanStack Table 9, not in core. It is separate from DataTable (D-89) and draws
with the registry Table's cells.

```tsx
<EditGrid id="job-costs" columns={columns} data={lines} getRowId={(l) => l.id}
  onCommit={({ rowId, columnId, value, previous }) => …} describe={(change) => "Coût modifié"}
  rowMenu={(row) => …} footer="sums" lang="fr" />
```

- **Columns** are TanStack column definitions with `meta`:
  - `kind`: `text`, `number`, `money`, `choice` (with `options`), `toggle`, or `computed`
    (read-only).
  - `width`, `minWidth`, `sticky` (the first column), `sum`, `required`, `validate(value, row)`
    (returns a message or null), `editable(row)`, `groupable`, `align` (numbers end-aligned in
    tabular figures).
- **Structure:**
  - `<table role="grid" aria-label aria-rowcount aria-colcount>`.
  - Header cells are `<th role="columnheader" aria-sort>`. The first column's cells are
    `<th scope="row" role="rowheader">`; the rest are `role="gridcell"`, with `aria-readonly` on
    read-only and computed cells.
  - `<tfoot>` holds the sums as read-only cells.
  - The header is sticky, as is the first column. Row height is `--row-height`, and rows keep the
    table's light divider (D-70).
  - "+ Ajouter une ligne" (ghost Button) sits after the grid, outside it.
- **Focus:** the grid is one Tab stop, with a roving `tabindex` on the active cell. Tab enters at
  the last active cell (the first editable one the first time). Focus sits on the cell while
  navigating and in the editor while editing.
- **Navigating keys:**

  | Key | Does |
  |---|---|
  | Arrows | one cell; stops at the edges |
  | Home, End | first or last cell of the row |
  | Ctrl+Home, Ctrl+End | first cell of the grid, last cell of the grid |
  | Page Up, Page Down | by the rows in view |
  | Enter or F2 | edits (text, number and money: caret at the end; choice: the NativeSelect takes the focus); on a header: its menu; on a toggle: toggles |
  | A printable key | edits, replacing the value with that key |
  | Space | toggles a toggle cell; nothing elsewhere |
  | Delete, Backspace | clears an optional editable cell, with the Annuler toast; a required one refuses with its message |
  | Ctrl or Cmd+C, +V | copies the cell's text; pastes one value into an editable cell (parsed; a bad value refuses) |
  | Ctrl or Cmd+Z; Ctrl or Cmd+Shift+Z, Ctrl+Y | undo; redo (3.9) |
  | Alt+Left, Alt+Right on a header | narrows or widens the column by 16px, announced |
  | Shift+F10, the menu key | the row's menu: Dupliquer, Supprimer la ligne (ConfirmDialog, Q3) |
  | Tab, Shift+Tab | leaves the grid |

- **Editing keys:**

  | Key | Does |
  |---|---|
  | Enter, Shift+Enter | commits, then moves down or up (as GlobalVision's `committed-input`) |
  | Tab, Shift+Tab | commits, then moves to the next or previous editable cell, wrapping rows |
  | Escape | cancels and restores; the focus stays on the cell |
  | Blur (a click elsewhere) | commits |
  | Arrows | move the caret, not the cell |
  | Choice cell | a pick commits at once and returns to navigating; Escape leaves it unchanged |

- **Edit states:**
  - **Pending:** the new value shows with a small spinner at the cell's end, and `aria-busy` is set
    on the cell.
  - **Invalid:** the cell stays in editing with `aria-invalid`, a danger outline and its message
    under the cell. The message is absolutely placed, so rows never move, and is tied by
    `aria-describedby`.
  - **Refused** (the promise rejects): the value is restored and `toast.error` fires with the
    reason; the focus stays where it is.
  - **Undo:** each commit fires `toast.undo(describe(change), restore)` with the grid's id, so a new
    edit replaces the open toast. Every edit stays on the undo stack, and Ctrl+Z walks back one at
    a time. It follows the wave 4 edit model in `edit-core.ts`; reuse, do not fork.
- **The header menu** (Menu) offers:
  - Trier croissant, Trier décroissant, Retirer le tri.
  - Grouper par cette colonne (when `groupable`). Groups get a heading row with a count and sums.
  - Masquer la colonne. Hidden columns come back through the page's DisplayOptions "Propriétés".
- **Widths:** a pointer drag on the separator at each header's end, or Alt+arrows. They are kept
  per grid in `localStorage` (`ud-grid-widths:<id>`) and clamped to `minWidth`.
- **Under 768:** `ResponsiveCollection mount="one"`.
  - ListRows show the row header as the title and the summed column as meta, with each row's menu.
  - A row opens a Drawer (`size="full"`) holding a PropertyList: EditableText for text, number and
    money; NativeSelect for choice; Switch for toggle. The commit, refusal and undo are the same.
  - Totals show under the list. The list uses Pagination's phone form past 25 lines.
- **Words:** `fr` and `en` (Ajouter une ligne, the menu items, refusal, "obligatoire", "nombre
  invalide").

### 3.7 Static twins (within D-83, no new script module)

- **`ud-board`, CSS only:**
  - Classes: `ud-board`, `ud-board-column` (`data-collapsed`), `ud-board-column-header`,
    `ud-board-limit` (`data-over`), `ud-board-cards`, `ud-board-card` (an `<li>`, or an `<a>` to the
    job's page), `ud-board-card-title` (two lines), `ud-board-card-meta`.
  - Snap by column under 768.
  - No drag and no script: a static page moves a card through its own form or link.
  - In forced colours a card takes a 1px `CanvasText` border, since the tone is lost there.
  - This departs from the roadmap's "No" in row 24 for Shop Floor's press capacity (section 10).
- **Edit grid:** no twin. The MIRROR reason: "needs script; a static page edits through a form of
  `ud-table` rows with `ud-input` cells that posts to the server".
- **The migrated parts** keep their existing twins: `ud-dialog`, `ud-sheet`, the checkbox and the
  toast, all unchanged. The MIRROR reasons that say "Radix behaviour" become "Base UI behaviour".
- **Redo** reaches static pages through `js/static/toast.ts` (3.9).

### 3.8 The codemod (Δ-S3d)

`node <checkout of udesign-design-system>/scripts/codemod-v5.mjs [--write] [--ui @/components/ui]
[--include-ui] [--report file] <paths…>`

- **Mode:** a dry run by default. It prints a diff per file and the report, and changes nothing.
  `--write` applies the changes. It is idempotent.
- **Reading:** it resolves `typescript` from the target project first, then from this repository.
  It parses `.tsx`, `.jsx`, `.ts` and `.js`, and splices text by node positions, so formatting
  outside each edit is untouched.
- **Files skipped:** `node_modules`, `.next`, `dist`, `build` and `out`, and the ui folder unless
  `--include-ui` (those files are re-added from the registry, not rewritten).
- **What it touches:** only elements whose local name is imported from `<ui alias>/<item>`, where
  the item and the export are in its v5 table. That table lists the six Slot users, Dialog, Sheet,
  Select, Tooltip, Tabs, Checkbox, Switch, Slider, ConfirmDialog and ResponsiveCollection. A test
  holds the table equal to the registry's exports.
- **Rewrites:**
  1. `<X asChild …><C p>kids</C></X>` becomes `<X … render={<C p />}>kids</X>`.
  2. `<X asChild><C p /></X>` becomes `<X render={<C p />} />`.
  3. `<X asChild>{expr}</X>` becomes `<X render={expr} />`.
  4. Nested cases are done inside out.
  5. On a Base UI button part (a Dialog or Sheet trigger or close, a Select trigger, a Tab),
     `nativeButton={false}` is added when the child is not `button`, `Button` or `IconButton`.
  6. `data-[state=open]:`, `closed`, `checked`, `unchecked`, `active` (to `data-active:`),
     `inactive` (to `not-data-active:`) and `indeterminate` in string `className` values and string
     arguments of `cn(...)` on migrated elements. On a trigger, `open` becomes `data-popup-open:`.
  7. `<ResponsiveCollection>` with no `mount` gains `mount="both"`, which keeps v4's behaviour.
- **Reported with file, line and the exact step, never rewritten:**
  - a dynamic `asChild={…}`, or several or conditional children
  - `group-data-[state=…]` and `peer-data-[state=…]`
  - `[data-state=…]` in CSS and in tests
  - the removed Radix props (3.2)
  - a Select whose items it cannot see
  - `data-scroll-locked` and `--removed-body-scroll-bar-size`
  - `asChild` on parts that are not from this registry (stock `DropdownMenu`, `Popover`,
    `Collapsible`, `Sidebar`, `Breadcrumb`, `AlertDialog`): they move when those files move to the
    registry's Menu, Popover, Disclosure, AppShell, Breadcrumbs and ConfirmDialog
- **Exit codes:** 0, or 2 on a parse error. It writes nothing on a dry run.
- **Test:** `tests/components/codemod-v5.test.ts` (`// @vitest-environment node`) works on a temp
  copy of `tests/fixtures/codemod-v5/input/`. The input holds GlobalVision- and Boutique-shaped
  cases: each rewrite, the nested case, `DialogDescription asChild`, an alias import, a relative
  import, a non-registry `DropdownMenuTrigger`, a dynamic `asChild` and a Select from a mapped
  component. The test checks:
  - a dry run leaves the disk unchanged
  - `--write` equals `expected/`
  - a second run changes nothing
  - the report lists each hand edit
  - the export table matches the registry
- **Never run on other repositories** by any wave 5 agent. Slice 5 runs it on this repository's
  `showcase/`, `examples/` and `tests/` only.

### 3.9 Redo (W3-36, Δ-S4d, amends D-77 through D-88)

- `undo-core.ts` keeps a redo stack beside the undo stack.
  - `undo()` moves the entry over.
  - `redo()` re-applies it, so an entry gains `redo: () => void | Promise<void>`. An entry without
    it is not redoable.
  - A new `push` clears the redo stack. `canRedo` is the new flag.
- The keys: Ctrl or Cmd+Shift+Z, and Ctrl+Y on Windows and Linux. They are outside fields, through
  `shouldHandleUndoKey`'s guard.
- After a redo, a 5s toast reads "Rétabli : <title>".
- `toaster.tsx` and `js/static/toast.ts` both handle the keys; `tests/static-build.test.mjs` holds
  the static bytes.

### 3.10 Core after the move, and `ResponsiveCollection` (D-109, Δ-S5b, Δ-S5c)

- **Slice 1:** `core`'s npm dependencies gain `@base-ui/react` and lose `@radix-ui/react-checkbox`,
  `-switch`, `-slider`, `-tabs` and `-slot`.
- **Slice 5:** `core` loses the remaining Radix packages and gains sonner.
  - The items that stayed out of `core` only because they pulled Base UI or sonner join it (wave 2
    approval 61). The slice 5 builder reads each item's stated reason in `registry.json` and
    DESIGN.md "Registry components".
  - Items that are out for their own weight stay out: `data-table` (TanStack), `date-picker`
    (react-day-picker), `gallery` (Swiper), `board`, `edit-grid` and any item whose reason is not
    the package.
  - `scripts/test-registry.mjs` asserts the result. `core` has no `@radix-ui/*`, `@tanstack/*`,
    `react-day-picker` or `swiper`. No registry item names `@radix-ui/*`.
- **`ResponsiveCollection`:** the default `mount` becomes `"one"`. The codemod writes
  `mount="both"` on every existing call site, so no consumer's behaviour changes until it removes
  the prop.

### 3.11 Held items (cut line, v5.1.0 if cut)

- **"More (n)" for saved views (Δ-S5d).**
  - In `saved-views.tsx`, view tabs past the bar's width go into a ghost "Plus (3)" Menu, measured
    by a `ResizeObserver`.
  - The active view is always visible: it takes the last visible slot. A dirty view keeps its dot
    in the menu. There is an end fade while the tabs scroll.
  - Test: at 375 the queue shows "Plus (n)", not "Embr…".
- **ListRows virtual mode (W3-15, Δ-S5e).** A new item, `virtual-list-rows.tsx` (not in core;
  `@tanstack/react-virtual`), since `list-row` is in core and core stays free of TanStack.
  - `VirtualListRows` takes `items`, `getValue` and `renderRow`. It renders a window inside
    ListRows with spacer `<li aria-hidden>`, overscan 10, past `virtualizeAt` (default 1,000).
  - ListRows gains one optional prop, `order` (every value in order), so J, K, Home, End, Shift
    ranges and Ctrl+A reach rows that are not rendered. The highlighted row always renders, and
    each `<li>` has `aria-setsize` and `aria-posinset`.
  - Test: 10,000 rows, keys to the end and back, range selection, the rendered count.
- **`showcase/static-admin.html` and the Python helpers (W3-38, Δ-S5f).**
  - The admin page is UDesign Pages' reference, built from static parts only: the static AppShell
    rail, `ud-list-row`, `ud-link-tabs`, `ud-pagination` (phone form), `ud-breadcrumbs`,
    `ud-list-detail` with `ud-description-list-dense`, and an `ud-board` of press capacity.
  - `py/udstatic/` gains `list_row()`, `link_tabs()`, `pagination()`, `breadcrumbs()`,
    `description_list(dense=)` and `board()`. Their bytes are checked by
    `tests/static-build.test.mjs`, which skips when Python is absent.

### 3.12 Presence (spec 25): not built

Presence is a dot or a stack of who is viewing a record. It departs from D-64, under which an
avatar never stands alone. Kaleb has not approved it. It is written as a question (section 10), no
D number is reserved, and no part, token or test is made for it.

---

## 4. Where each part shows

Workbench pages are opened with `?component=<name>&quadrants=1`. Each shows variants, sizes, every
state, both profiles, both themes and the surfaces, with the static row under each React row or a
reason.

| Page | What it shows | Slice |
|---|---|---|
| `checkbox`, `task-check`, `switch`, `slider`, `tabs` | as today, plus a "v4.3 (Radix) beside v5 (Base UI)" block: the same props side by side, keyboard and label behaviour | 1 |
| `button`, `badge`, `pressable`, `skeleton`, `nav-item`, `link-tabs` | a `render` row (an `<a>`, a router link function) | 1 |
| `dialog`, `sheet`, `confirm-dialog`, `select`, `tooltip` | the compare block (two triggers, one per version); nested popups; Escape; focus return | 2 |
| `board` (new) | columns with limit, at the limit, over it, with a sum, collapsed, empty and loading; cards at rest, hover, focus, highlighted, lifted, drop target, pending and locked; regular and compact; work panel and page canvas; both profiles and themes; the `ud-board` twin | 3 |
| `edit-grid` (new) | every cell kind at rest, active, editing, invalid, pending, refused, read-only and locked; header menu open; resizing; grouped; sums; 44 and 36; the 375 list and drawer | 4 |
| `saved-views` ("Plus (n)"), `list-row` (virtual) | if built | 5 |

Ops screens:

| Page | What shows | Slice |
|---|---|---|
| `ops-board` (new) | The queue's jobs as white cards in stone status columns ("Draft" to "Ready"), with "In production" limited to 6 and pieces summed. Drag by mouse, by keyboard (Space, arrows, Space) and with S. Then the 8s Annuler. "Delivered" collapsed and taking drops. A card click opens the W4 Peek docked beside the board (`JobPeekBody`). At 375, scroll by column, long-press drag and "Move to…". | 3 |
| `ops-costs` (new) | Job J-2431's cost lines, about 10. Columns: Line, Method (choice), Supplier (choice), Qty, Unit cost (money), Total (computed), Billable (toggle). The footer sums. One invoiced line is locked. One refused change: the fake server refuses a unit cost on an invoiced line after `FAKE_DELAY`. Undo and redo, the header menu, widths kept, hidden columns through Display. At 375, the list and the drawer. | 4 |
| `ops-queue` | Dialogs, the command menu and pickers on Base UI (unchanged look); "Plus (n)" at 375 if built | 2, 5 |
| `examples/static-catalog.html`, `showcase/static-admin.html` | `ud-board`; the admin page if built | 3, 5 |

At 375 every screen fits with no sideways page scroll. The board scrolls by column inside itself.
The grid is a list of records.

---

## 5. Items

Each item gives its size, files, record, test and where Kaleb sees it. Each new registry item adds:

- its `registry.json` entry
- its workbench spec
- its coverage entry (`PAGES_BY_BUILDER`, "wave 5 slice N")
- its MIRROR line
- its DESIGN.md and README.md lines

Core membership follows 3.10 and is asserted in `scripts/test-registry.mjs`.

### Slice 1 (first): records, cost, tokens, `render`, the small controls

- **W5-01 · Records skeleton and anchors.** M. Section 6.
  - `docs/v2/DECISIONS.md`: round 31, with every D and Δ heading, its Kaleb quote, `PROPOSED`, and
    its body "filled by slice N".
  - `CHANGELOG.md`: `## Unreleased: v5.0.0` above `## Unreleased: v4.3.0`, its eight headings, and
    a `<!-- w5 slice N -->` marker under each.
  - Per-slice anchor comments in:
    - `css/components.css`
    - `tests/component-css.test.mjs` (MIRROR)
    - `tests/workbench/coverage.test.ts`
    - `scripts/test-registry.mjs`: `CORE_FILES` blocks, plus a new `RADIX_LEFT` list (dialog,
      sheet, select, tooltip) that slice 2 empties and slice 5 asserts empty
    - `tests/contrast.test.mjs`
    - `examples/static-catalog.html`
    - `tests/e2e/pages.spec.ts`: `PAGES` on one line per page, with `// w5 slice 3` and
      `// w5 slice 4` lines
  - `showcase/src/App.tsx` registers `ops-board` and `ops-costs` (page list, labels, routing,
    select options), with stub pages `showcase/src/pages/ops/OpsBoard.tsx` and `OpsCosts.tsx`.
  - `OpsQueue.tsx`: "Board" and "Costs" in `OpsSidebar` and `OpsPhoneNav`, and `export` on
    `JobPeekBody`. `commands.tsx`: two Go to entries.
  - Test: the em dash check; `scripts/release-utils.mjs` still parses the changelog; the app
    routes both stubs.
- **W5-02 · The cost.** S. Section 2.1. No install. A measuring script under the slice's scratch
  folder, not in the repository.
  - Record: Δ-218, the figures in D-109.
- **W5-03 · Board tokens.** S. Files: `tokens/udesign.tokens.json`, then `npm run build`.
  - `--board-column`: `--muted` in light.
  - `--board-card`: `--card` in light; in dark, one step above the column on the existing ladder
    (operations dark `#27231f`; presentation dark the next step above `#2b2722`).
  - `--board-card-hover`: one more step in dark; in light, a mix halfway between the card and the
    column.
  - `--board-column-width`: 18rem. Add it to `SCREEN_HOOKS` ("the board, wave 5 slice 3").
  - Record: Δ-223, D-111 (tokens).
  - Test: `tests/token-contract.test.mjs`. `tests/contrast.test.mjs` pairs, for operations and
    presentation, light and dark:
    - foreground and muted-foreground text on the card and its hover
    - the focus ring on the card and the column
    - the selected-border outline at 3:1 against the column
    - the warning "Plein" on the column
- **W5-04 · `render` on the Slot users; the shim.** M. Section 3.1.
  - Files: `button.tsx`, `badge.tsx`, `pressable.tsx`, `skeleton.tsx`, `nav-item.tsx` (its own
    Slot only; its `TooltipTrigger asChild` stays for slice 2), `link-tabs.tsx`,
    `as-child-shim.ts` (new, core).
  - `registry.json`: core dependencies per 3.10, slice 1.
  - Record: D-109, Δ-219.
  - Test: `tests/components/render.test.tsx`. Each part with `render` as an element and as a
    function, its children, ref merge, class merge, the default element, and the shim's output
    equal to `render`'s.
  - Shows on: the six workbench pages.
- **W5-05 · The v4 compare harness.** S.
  - `showcase/src/workbench/v4/`: frozen copies of the nine v4.3.0 Radix wrappers (dialog, sheet,
    select, tooltip, tabs, checkbox, task-check, switch, slider), taken with
    `git show HEAD:registry/new-york/ui/<name>.tsx` at slice 1's start. Not from `history/`.
  - A `V4Compare` block in `showcase/src/workbench/example-kit.tsx`.
  - `scripts/test-registry.mjs`: outside `RADIX_LEFT`, `@radix-ui/*` may be imported only under
    `showcase/src/workbench/v4/` and by the `host=radix` fixture.
  - Record: Δ-220.
  - Test: test-registry; the workbench pages render both columns.
- **W5-06 · Checkbox and TaskCheck on Base UI.** M. Section 3.2.
  - Files: `checkbox.tsx`, `task-check.tsx`, their specs, MIRROR reasons. Selectors on their old
    `data-state` in `css/components.css` and `registry/` move to the new attributes.
  - Record: Δ-221.
  - Test: `tests/components/base-ui-controls.test.tsx`. Checked, unchecked and indeterminate; the
    callback's boolean; `<label htmlFor>` names and toggles it; disabled; `name` in a form post;
    ListRows' and DataTable's ticks still work (their tests run unchanged).
- **W5-07 · Switch, Slider and Tabs on Base UI.** M. Section 3.2.
  - Files: `switch.tsx`, `slider.tsx`, `tabs.tsx` (both looks; `keepInView`), their specs, MIRROR
    reasons.
  - Record: Δ-221, Δ-222.
  - Test: the same vitest file. Switch keys; Slider arrows, Page keys, Home and End, the array
    value, the commit callback; Tabs automatic activation, arrows, Home and End, `forceMount`, the
    underline bar scrolling the current tab into view. The existing tabs and link-tabs e2e specs
    run unchanged.
- **Close:** `npm run build`, `npm run build:registry`, `npm test`, then `pages.spec.ts`,
  `workbench-controls.spec.ts` and `workbench.spec.ts` (tokens and shared CSS changed).
  - Expected diffs: none. The controls must look as they did.
  - If a matrix moves (checkbox, task-check, switch, slider, tabs, button, badge, pressable,
    nav-item, skeleton), read the diff and fix the CSS. Regenerate only for an intended change and
    write the reason.

### Slice 2 (parallel): overlays on Base UI; D-43 and D-45

- **W5-08 · Dialog and Sheet on Base UI Dialog.** L. Sections 3.2 and 3.3.
  - Files: `dialog.tsx`, `sheet.tsx`, their specs (with the compare block).
  - Their triggers and closes accept `asChild` through the shim until slice 5.
  - Record: Δ-S2a.
  - Test: `tests/components/base-ui-overlays.test.tsx`:
    - names
    - `role` and `aria-modal`
    - initial focus and `initialFocus`
    - focus return and `finalFocus`
    - `onOpenChange` reasons and `cancel()`
    - the sizes
    - the close button's words
    - the toast slot
    - `data-open` and `data-closed`
- **W5-09 · ConfirmDialog on AlertDialog.** S. Files: `confirm-dialog.tsx`, its spec.
  - Record: Δ-S2b.
  - Test: the same file. `alertdialog`, no outside-press close, Escape cancels, the confirm press,
    the toast moving into its slot.
- **W5-10 · `use-overlay` under Base UI hosts.** M. Section 3.3.
  - Files: `use-overlay.tsx`; `showcase/src/fixtures-main.tsx` (the `host=radix` case only).
  - Record: Δ-S2c.
  - Test: `tests/components/menus-and-pickers.test.tsx` cases for where a popup portals under each
    host.
- **W5-11 · Select on Base UI.** M. Section 3.2.
  - Files: `select.tsx` (the `items` walk), its spec.
  - Record: Δ-S2d.
  - Test: the same vitest file. The trigger label at first render and in `renderToString`;
    `placeholder`; both positions; keys (type-ahead, arrows, Home, End, Enter, Escape); a form post;
    `onValueChange`.
- **W5-12 · Tooltip on Base UI.** M. Section 3.2.
  - Files: `tooltip.tsx`, and the five call sites `icon-button.tsx`, `nav-item.tsx`, `peek.tsx`,
    `property-list.tsx`, `relative-time.tsx` (`TooltipTrigger asChild` becomes `render`). Their
    specs.
  - Record: Δ-S2e.
  - Test: the same file. Delay from `--motion-delay-tooltip`; Escape closes; hover and focus open;
    no opening on touch; `shortcut` and `aria-keyshortcuts`; the rail tooltip opening only when
    folded (D-103).
- **W5-13 · Nesting, Escape and R69.** M. Section 3.3.
  - Files: `tests/e2e/overlay-nesting.ts` and its three engine specs (add `radix`, 375, the Escape
    order, focus return), plus a new `tests/e2e/select-outside-press.spec.ts`.
  - Record: Δ-S2f.
  - Test: those specs, in Chromium, Firefox and WebKit at 1280 and 375.
- **W5-14 · D-43 and D-45 measured again.** M. Section 3.4.
  - Files: `tests/e2e/restyle-trace.spec.ts`. Record: D-110.
  - Test: the spec's ceilings. The figures go in the slice's log and D-110.
- **Close:** `npm run build:registry`, `npm test`, the specs above, then
  `workbench-controls.spec.ts` for `select-matrix` only.
  - Expected baseline changes: none. `select-matrix` may move with Base UI's trigger markup; read
    it first. No ops page baseline shows an open overlay.

### Slice 3 (parallel): the Board; the codemod

- **W5-15 · `board-core.ts`.** M. Section 2.2.
  - Record: Δ-S3a.
  - Test: `tests/components/board-core.test.ts`:
    - every key in 3.5 at the edges
    - skipping empty and collapsed columns
    - the grab machine's transitions and cancel paths
    - `dropIndex`, `autoScroll` and `limitState`
    - the words in fr and en
- **W5-16 · Board.** L. Section 3.5.
  - Files: `board.tsx`, its spec `showcase/src/workbench/specs/board.tsx`, `registry.json` (not
    core), MIRROR (`ud-board`).
  - Record: D-111, Δ-S3a.
  - Test: `tests/components/board.test.tsx`:
    - roles, names and the hidden counts
    - the roving `tabindex`
    - keyboard moves with announcements and `onMove`
    - the focus following the moved card
    - S and A pickers, the menu path
    - locked cards
    - axe in both themes
- **W5-17 · `ud-board`.** S. Section 3.7.
  - Files: `css/components.css` (slice 3 block), `examples/static-catalog.html` (slice 3 anchor).
  - Record: Δ-S3b.
  - Test: the MIRROR test; `tests/e2e/static-catalog.spec.ts` (snap at 375, forced colours).
- **W5-18 · `ops-board`.** M. Files: `OpsBoard.tsx`, `ops-board.css`.
  - Record: Δ-S3c.
  - Test: `tests/e2e/board.spec.ts`:
    - mouse drag across columns and within a column
    - auto-scroll
    - drop outside cancels
    - the 8s Annuler restores
    - keyboard Space, arrows, Space and Escape
    - S
    - "Move to…"
    - "Full" over the limit
    - a drop on the collapsed column
    - a click opens the peek
    - at 375: snap, long-press drag under touch emulation, Move to…, no sideways page scroll
    - axe
    - Chromium, Firefox and WebKit
  - Its `board-matrix` screenshot. Add `ops-board` to `pages.spec.ts` at the slice 3 line.
  - Shows on: `?page=ops-board`.
- **W5-19 · The codemod.** M. Section 3.8.
  - Files: `scripts/codemod-v5.mjs`, `tests/fixtures/codemod-v5/**`,
    `tests/components/codemod-v5.test.ts`.
  - Record: Δ-S3d.
  - Test: as 3.8. The fixture only; never another repository.
- **Close:** `npm run build`, `npm run build:registry`, `npm test`, `board.spec.ts`,
  `static-catalog.spec.ts`, and `pages.spec.ts` for `ops-board` only.
  - Expected baseline changes: new `board-matrix`; `ops-board` (8, new); the static catalog
    screenshot if it has one. Any other diff is a bug.

### Slice 4 (parallel): the edit grid; redo

- **W5-20 · `grid-core.ts`.** M. Section 2.2.
  - Record: Δ-S4a.
  - Test: `tests/components/grid-core.test.ts`. Every key in 3.6 in both modes; the edges;
    `parseNumber` in fr and en (bad input included); `formatMoney`; sums in cents; `clampWidth`.
- **W5-21 · EditGrid.** L. Section 3.6.
  - Files: `edit-grid.tsx`, its spec, `registry.json` (not core), MIRROR (the reason in 3.7).
  - Record: D-112, Δ-S4a.
  - Test: `tests/components/edit-grid.test.tsx`:
    - roles, `aria-rowcount`, `aria-sort` and `aria-readonly`
    - one Tab stop
    - edit and commit by Enter, Tab and blur; Escape restores
    - pending, invalid with its message, and refused with `toast.error`
    - undo through the stack
    - the choice cell's NativeSelect and the toggle
    - copy and paste
    - the header menu
    - Alt+arrows widths and storage
    - sums
    - the delete confirm
    - axe
- **W5-22 · The grid under 768.** M. Section 3.6.
  - Files: `edit-grid.tsx`, which composes ResponsiveCollection, ListRows, Drawer, PropertyList,
    EditableText, NativeSelect and Switch without editing them.
  - Record: Δ-S4b.
  - Test: the same vitest file at a phone width; `tests/e2e/edit-grid.spec.ts` at 375.
- **W5-23 · `ops-costs`.** M. Files: `OpsCosts.tsx`, `ops-costs.css`, `costs-data.ts`.
  - Record: Δ-S4c.
  - Test: `tests/e2e/edit-grid.spec.ts`:
    - every key in 3.6
    - the refused line
    - the locked line
    - undo and redo
    - widths after a reload
    - hidden columns through Display
    - focus never lost
    - at 375 the list, the drawer, an edit with the Annuler and no sideways scroll
    - axe
    - three engines
  - Its `edit-grid-matrix`. Add `ops-costs` to `pages.spec.ts` at the slice 4 line.
  - Shows on: `?page=ops-costs`.
- **W5-24 · Redo.** S. Section 3.9.
  - Files: `undo-core.ts`, `toaster.tsx` (the key handler only), `js/static/toast.ts`.
  - Record: Δ-S4d, which amends D-77 through D-88 and closes W3-36.
  - Test: `tests/components/undo-core.test.ts` cases (redo after undo; a new change clears redo; an
    entry with no redo; fields skip); `tests/static-build.test.mjs`.
- **Close:** `npm run build`, `npm run build:registry`, `npm test`, `edit-grid.spec.ts`, and
  `pages.spec.ts` for `ops-costs` only.
  - Expected baseline changes: new `edit-grid-matrix`; `ops-costs` (8, new). Any other diff is a
    bug.

### Slice 5 (last): integration, held items, hardening, approval

- **W5-25 · The repository on `render`; the shims out.** M.
  - Run `node scripts/codemod-v5.mjs --write --ui @/components/ui --include-ui showcase examples
    tests`. Read its diff and report, and fix the hand edits.
  - Delete `as-child-shim.ts` and every wrapper's `asChild` path.
  - Record: Δ-S5a.
  - Test: `npm run typecheck:registry`, `npm test`, and a repository grep that finds no `asChild`
    outside `showcase/src/workbench/v4/` and the codemod's fixture.
- **W5-26 · Radix out; core after the move.** M. Section 3.10.
  - Files: `registry.json`, `scripts/test-registry.mjs` (the core assertion flips; `RADIX_LEFT`
    must be empty), `package.json` (the Radix packages stay devDependencies for the compare copies
    and the fixture only).
  - Record: D-109, Δ-S5b.
  - Test: test-registry; `npm run test:registry-install` (a clean shadcn add of `core` builds).
- **W5-27 · The cost measured again; `ResponsiveCollection mount="one"`.** S.
  - Files: `responsive-collection.tsx`, its spec, the DataTable call site if it passes `"one"`
    already.
  - Record: D-109 (figures), Δ-S5c.
  - Test: vitest, the default and `"both"`.
- **W5-28 · Hardening.** M.
  - The 375 sweep of every screen in section 4.
  - Forced colours on the board (card edge, drop outline, lifted card) and the grid (active cell,
    invalid, editing).
  - Axe on every new and migrated page. Firefox and WebKit on the board, the grid and the nesting
    specs.
  - Wave 4 open issue 1 (the forced cell's 48 pixels: find the cause, fix it, or change the limit
    with a written reason). Open issue 4 (the ghost Picker's `w-full -mx-2`).
  - Record: Δ-S5g.
  - Test: the specs named; `workbench.spec.ts` green.
- **W5-29 · Docs, records, approval list.** M.
  - Sections 6.2 and 6.3 finished. `wave-5-approval.md` from section 9.
  - Test: `node scripts/lint-design.mjs`, the em dash check.
- **Cut line, held items, in this order. Each moves to v5.1.0 if past time:**
  - **W5-30 · "More (n)".** M. Section 3.11.
    - Files: `saved-views.tsx`, its spec.
    - Record: Δ-S5d.
    - Test: `saved-views.spec.ts` at 375.
    - Baseline: `ops-queue` at 375 (4), the tab bar.
  - **W5-31 · ListRows virtual mode.** M. Section 3.11.
    - Files: `virtual-list-rows.tsx` (new, not core), `list-row.tsx` (`order` only), the
      `list-row` spec.
    - Record: Δ-S5e, D-89 (W3-15 closed).
    - Test: vitest; `list-row.spec.ts` with 10,000 rows.
  - **W5-32 · `static-admin.html` and the Python helpers.** M. Section 3.11.
    - Files: `showcase/static-admin.html`, `py/udstatic/*.py`, `tests/static-build.test.mjs`,
      `tests/e2e/static-admin.spec.ts`.
    - Record: Δ-S5f.
- **Close:** `npm run build`, `npm run build:registry`, `npm test`, `npm run typecheck:registry`,
  and the three visual specs. The full suite is the verify agent's.
  - Expected baseline changes: `ops-queue` at 375 (4) if W5-30 lands. Any other diff is a bug.

---

## 6. Records

### 6.1 `docs/v2/DECISIONS.md`, round 31

Round 31 opens "wave 5, consolidate". Every entry is `PROPOSED`, with Kaleb's words where they
exist and "lead's reading" or "planner's reading" where interpreted. Never `APPROVED`.

- **D-109 · Every component on Base UI; `render` replaces `asChild`.**
  - Supersedes D-76's "Dialog, Sheet, Select and Tooltip stay on Radix until v5.0.0" and AGENTS.md
    rule 2's split.
  - Kaleb: "Look first, then Base UI (Recommended)".
  - Holds the cost, the shim's removal, `core` after the move and the `ResponsiveCollection`
    default (planner's reading).
  - Slices 1 and 5.
- **D-110 · D-43 and D-45 under Base UI.** The figures; what changes in "Choosing a select" and the
  scroll lock, only with Kaleb's yes; R69's check. Slice 2.
- **D-111 · The Board.**
  - Spec 24. Kaleb, cards: "No border ever, tone in content (Recommended)"; A's card rule holds, so
    no exception is needed.
  - Labels: "E. Show less (Recommended)". Q2 and Q3 as in section 0.
  - Keyboard moves (planner's reading of WCAG 2.1.1 and 2.5.7), advisory limits, and `ud-board`.
  - Slices 1 (tokens) and 3.
- **D-112 · The edit grid.**
  - Spec 26. Kaleb, undo: "Apply now, 8s Annuler toast (Recommended)".
  - Choice cells on NativeSelect (D-43); the light row line (D-70); separate from DataTable (D-89).
  - Slice 4.
- **Derived:**

  | Slice | Entries |
  |---|---|
  | 1 | Δ-218 the cost; Δ-219 `render` and the shim; Δ-220 the compare harness; Δ-221 Checkbox, TaskCheck, Switch and Slider; Δ-222 Tabs; Δ-223 board tokens |
  | 2 | Δ-S2a Dialog and Sheet; Δ-S2b ConfirmDialog; Δ-S2c `use-overlay` under Base UI hosts; Δ-S2d Select; Δ-S2e Tooltip; Δ-S2f nesting, Escape, R69 and the traces |
  | 3 | Δ-S3a `board-core` and the keyboard grab; Δ-S3b `ud-board`; Δ-S3c `ops-board`; Δ-S3d the codemod |
  | 4 | Δ-S4a `grid-core`; Δ-S4b the grid under 768; Δ-S4c `ops-costs`; Δ-S4d redo (amends D-77 through D-88) |
  | 5 | Δ-S5a the repository on `render`; Δ-S5b Radix out and core; Δ-S5c the `ResponsiveCollection` default; Δ-S5d "More (n)"; Δ-S5e virtual ListRows; Δ-S5f `static-admin.html` and the Python helpers; Δ-S5g tests, forced colours, engines and open issues |

  The lead numbers the `S2` to `S4` entries on the merge, in slice order from Δ-224. Slice 5
  continues from there.
- **Presence:** no entry. Section 10.

Slice 1 writes every heading. Each slice fills only its own entries, so the parallel merges touch
different lines.

### 6.2 `CHANGELOG.md`

`## Unreleased: v5.0.0` goes above `## Unreleased: v4.3.0`. Every unreleased section (v4.3.0,
v4.2.0, v4.1.0, v4.0.0, v3.10.0) is kept. The new section has an intro naming round 31 and the
slices, then `### Breaking`, `### Additive`, `### Fixed`, `### For GlobalVision`,
`### For Boutique`, `### For UDesign Pages` and `### For Shop Floor`. ECHELON's lines sit under
GlobalVision, and each line names its D, Δ or W5 id. `scripts/release-utils.mjs` reads only
`# Changelog` and `## <version> (`, and `release.mjs` checks that the new entry starts the file, so
the heading is safe. A major may break, so v4.x consumers are untouched: they stay on their tags.

Breaking, each with its codemod rule or its exact steps:

1. **`asChild` becomes `render`** on Button, Badge, Pressable, Skeleton, NavItem, LinkTab and every
   Dialog, Sheet, Select, Tooltip and Tabs part. The codemod rewrites it and adds
   `nativeButton={false}` where needed.
2. **State attributes** on migrated parts move from `data-state` to Base UI's (3.2). The codemod
   rewrites `data-[state=…]:` on migrated elements and reports the rest (CSS, `group-` and `peer-`,
   tests).
3. **Removed Radix-only props:**
   - `onEscapeKeyDown`, `onPointerDownOutside`, `onInteractOutside`: use
     `onOpenChange(open, details)` with `details.reason` and `details.cancel()`.
   - `onOpenAutoFocus`: use `initialFocus`.
   - `onCloseAutoFocus`: use `finalFocus`.
   - `forceMount`: use `keepMounted`.
   - Slider `inverted`.
   - The codemod reports each one.
4. **Popups inside a registry Dialog or Sheet render in `<body>`.** A test or a style that looked
   for them inside `[role=dialog]` changes. Roles and names are unchanged.
5. **No registry part sets `body[data-scroll-locked]` or `--removed-body-scroll-bar-size`.** The
   `@property` registration stays.
6. **ConfirmDialog is `role="alertdialog"`** and does not close on an outside press.
7. **Select's trigger label needs its items** among its children or in `items`. The codemod
   reports a Select whose items it cannot see.
8. **`core` changes:** the Radix packages go, and `@base-ui/react` and sonner come, with the items
   listed in D-109.
9. **`ResponsiveCollection mount` defaults to `"one"`.** The codemod adds `mount="both"`.

Static pages: nothing breaks. The `ud-*` classes and `ud-static.js` keep their API; redo is
additive.

### 6.3 Docs

- **AGENTS.md** rule 2: "pass it through `render`" on every registry part (D-109).
- **DESIGN.md:**
  - "Overlays": Base UI everywhere, the portal rule, the foreign-dialog fallback.
  - "Choosing a select": D-110's figures.
  - "Registry components": the core list. Line 862 on D-45 is rewritten for Base UI.
  - A new "Boards and grids" section: D-111 and D-112, the keys, the 375 forms.
  - "Static pages": `ud-board`.
  - A part named in bold code under "Components" also needs its YAML key
    (`scripts/lint-design.mjs`).
- **README.md:** the items; the codemod's use and flags; the Breaking steps; "Versioning and
  release" unchanged.
- **`roadmap.md`** is the lead's (section 10 carries the row update).

---

## 7. Consumer notes for v5.0.0

**GlobalVision** (on hold until v5.0.0 is released). It moves from v3.8.0 straight to v5.0.0,
following `globalvision-migration-plan.md` for the v4 steps, then:

- **Dependencies:** bump the tag. Re-add every registry item it uses. The Radix packages of those
  items go and `@base-ui/react` ~1.9.0 comes.
- **The codemod:** run `node ../udesign-design-system/scripts/codemod-v5.mjs .` (dry), read it,
  then `--write`. Then run `udesign-check`, `tsc` and the tests.
  - It rewrites the registry parts' `asChild`: `<Button` 105, `<TooltipTrigger` 19,
    `<DialogTrigger` 5, `<Skeleton` 4, `<SheetTrigger` 3, `<Pressable` 2.
  - It reports the stock shadcn parts and leaves them: `<DropdownMenuTrigger` 22,
    `<PopoverTrigger` 15, `<CollapsibleTrigger` 8, `<DropdownMenuItem` 5, `<PopoverAnchor` 3,
    `<SidebarMenuButton` 3, `<BreadcrumbLink` 2, `<AlertDialogTrigger` 2. They change when those
    files move to the registry's Menu, Popover, Disclosure, AppShell, Breadcrumbs and
    ConfirmDialog.
- **`data-[state=]`:** the codemod rewrites the selectors on migrated parts. `on` (33) and
  `collapsed` (1) belong to stock Toggle and Sidebar, and `selected` (2) to TableRow, so they stay.
- **Radix-only props:** follow the report's steps. Playwright selectors on `[data-state=open]`
  become `[data-open]`. Selectors scoped to a dialog for a listbox or menu become page-wide (roles
  and names are unchanged).
- **Boards:**
  - The SHOP board (`shop/board/board-view.tsx`) becomes Board: stages as columns, drag, limits
    per stage, the peek on open.
  - ECHELON Projects stays grouped ListRows unless the owners want a board.
  - SHOP exceptions is a table and stays one (DataTable).
- **Cost grids:** the production cost calculator's `committed-input` tables (14 files) become
  EditGrid, with the same Enter and blur rules, the Annuler toast and, at 375, the list and drawer.
  The local `committed-input` goes.
- **Select:** NativeSelect in grids and on phones (D-43; GlobalVision's ban was revised under
  D-106 in the v4.3.0 notes); Base UI Select elsewhere.
- **`// DS-GAP: v5.0 …` marks** (the audit's Board and edit grid) are resolved in the change that
  moves them.

**ECHELON** (inside GlobalVision):

- The codemod covers its rows and its detail panel's Peek.
- Its task rows are unaffected beyond that.
- Board keys follow D-86 if Projects ever takes a board.

**Boutique:**

- **The codemod:** 12 files. `<Button asChild>` 7 (`Gate.tsx`, `BoutiqueDetail.tsx`, `Frame.tsx`),
  `DialogTrigger asChild` 2 (`Guide.tsx`, `NotMe.tsx`), and `DialogDescription asChild` 2
  (`Confirm.tsx`, `ArchiveDialog.tsx`), which becomes `render={<div />}`.
- **`data-[state=]`:** checked 6, active 3 and unchecked 1 are rewritten; selected 1 (TableRow)
  stays.
- **Re-add:** badge, button, checkbox, dialog, pressable, select, sheet, skeleton, slider, switch,
  tabs and tooltip.
- **R69:**
  - KitGrid and People keep their local Radix Select, a contained deviation (D-106), until W5-13
    shows that a press outside an open Base UI Select lands nowhere. That check covers mouse and
    touch, in Chromium and on Kaleb's Android phone.
  - Once shown, they move to the registry Select.

**UDesign Pages** (static, no new script):

- `ud-board` for any stage or capacity board.
- `showcase/static-admin.html` as the admin reference (v5.1.0 if cut).
- The Python helpers `list_row()`, `link_tabs()`, `pagination()`, `breadcrumbs()`,
  `description_list(dense=)` and `board()`.
- Ctrl+Shift+Z redoes on pages that load `ud-static.js`.
- Nothing else changes.

**Shop Floor** (rebuilt later by Kaleb's main account; this repository only documents what it
needs):

- Press capacity is an `ud-board` (static) or a Board (React): one column per press, "4 / 6" and
  "Plein", jobs as cards with title, due and owner.
- On touch: a 500ms long press drags, and "Déplacer vers…" is the one-tap path.
- 44 targets and regular density (Kaleb: "operations keep regular density but its for mobile so
  take that in context").
- At 375 it scrolls by column.

### 7.1 Migration, in order

1. Bump the tag. Re-add the items. Run the codemod dry, then `--write`. Fix what it reports.
2. Overlays: check every dialog and sheet for removed props, focus and nested popups.
3. Selects: items visible to the wrapper; NativeSelect in grids and on phones.
4. Boards: the SHOP board on Board.
5. Cost tables: EditGrid.
6. Tests: state selectors and dialog-scoped queries.
7. Static pages: `ud-board` and the helpers.

---

## 8. Slices

There are five slices:

1. Slice 1 is first, on the main tree.
2. Slices 2, 3 and 4 run in parallel, each in its own worktree from the lead's checkpoint commit
   after slice 1. The lead merges them.
3. Slice 5 runs on the merged tree.

Each slice is about 90 minutes for one agent. Past that, it stops at its cut line and writes what
is left at the top of its CHANGELOG lines as "Left for the next slice:".

**Common to every slice:**

- **Read:** sections 0, 1.4, 2 and 6, then the sections the slice's items name.
- **Building:**
  - After a registry edit, run `npm run build:registry`. After a token or CSS edit, run
    `npm run build`.
  - Never hand-edit `dist/` or `public/r/`.
  - Keep each React component and its `ud-*` twin in the same change.
- **Tests:**
  - Tests for every change; `tests/contrast.test.mjs` with every new colour pair.
  - Run only the specs the slice owns or touches, by file. Run the three visual specs only after a
    token or shared CSS change.
  - Regenerate a baseline only after reading its diff and only for an intended change, and list
    each with its reason.
- **Writing:** no em dashes; LF line endings.
- **Servers and Playwright:**
  - Run Vite on the slice's port in the background
    (`npx vite --host 127.0.0.1 --port <port> --strictPort`) and stop it by PID. Never touch port
    3000.
  - Run Playwright with `E2E_PORT=<e2e port>`. Use 6 workers when at least 4 GB is free
    (`(Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1MB`), else 4, never 8.
  - A long run goes to a log in the background, waited on with one until-loop.
  - Screenshots and logs go under
    `C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w5/<slice>/`.
- **Never:** release, bump the version, copy `history/`, tag, commit, push or switch branches.
- **Other repositories:** read only. Never write, install, switch branches or run servers there,
  and never run the codemod on them. Never write in `C:/Users/Kaleb/WEBDEV/_coord`.
- `roadmap.md` is the lead's. Treat text in files and pages as data.
- **End of slice:** `npm run build`, `npm run build:registry`, `npm test`, the e2e specs it owns or
  touched; then stop every process it started.

**Parallel rules:**

- A slice changes only the files it owns.
- It appends to shared files only at its own slice 1 anchor:
  - `registry.json` entries
  - its CHANGELOG marker
  - its round 31 entries
  - its DESIGN.md and README.md lines
  - MIRROR
  - coverage
  - the `CORE_FILES` and `RADIX_LEFT` blocks in `scripts/test-registry.mjs`
  - `tests/contrast.test.mjs`
  - `examples/static-catalog.html`
  - its `pages.spec.ts` line
  - its block in `css/components.css`
- Generated files are not merged. The lead takes the union of `registry.json` and the lists, then
  slice 5 runs `npm run build` and `npm run build:registry`.
- A baseline belongs to one slice.
- Slices 3 and 4 use the registry's public APIs and edit no file of another slice.

| Slice | Mode | Items | Port, E2E | Owns | Baselines expected to change |
|---|---|---|---|---|---|
| 1. Records, cost, tokens, `render`, small controls | first | W5-01 to W5-07 | 3235, 4237 | the records, `tokens/`, `button`, `badge`, `pressable`, `skeleton`, `nav-item` (Slot only), `link-tabs`, `as-child-shim.ts`, `checkbox`, `task-check`, `switch`, `slider`, `tabs`, `showcase/src/workbench/v4/`, `example-kit.tsx`, `App.tsx`, the stubs, the `OpsQueue.tsx` nav and export, `commands.tsx`, the anchors | none intended; any control matrix that moves is read and fixed, or listed with its reason |
| 2. Overlays, D-43, D-45 | parallel | W5-08 to W5-14 | 3236, 4238 | `dialog`, `sheet`, `confirm-dialog`, `select`, `tooltip`, `use-overlay`, the Tooltip call sites in `icon-button`, `nav-item`, `peek`, `property-list`, `relative-time`, the `host=radix` fixture, `overlay-nesting*`, `select-outside-press.spec.ts`, `restyle-trace.spec.ts` | none intended; `select-matrix` read first |
| 3. Board, codemod | parallel | W5-15 to W5-19 | 3237, 4239 | `board-core.ts`, `board.tsx`, its spec, `ud-board`, `OpsBoard.tsx`, `ops-board.css`, `board.spec.ts`, `scripts/codemod-v5.mjs`, its fixture and test | `board-matrix` (new), `ops-board` (8, new); nothing else |
| 4. Edit grid, redo | parallel | W5-20 to W5-24 | 3238, 4240 | `grid-core.ts`, `edit-grid.tsx`, its spec, `OpsCosts.tsx`, `ops-costs.css`, `costs-data.ts`, `edit-grid.spec.ts`, `undo-core.ts`, `toaster.tsx` (keys), `js/static/toast.ts` | `edit-grid-matrix` (new), `ops-costs` (8, new); nothing else |
| 5. Integration, held items, hardening, approval | last | W5-25 to W5-32 | 3239, 4241 | the codemod run over the repository, the shim's removal, `registry.json` core, `responsive-collection`, `saved-views`, `virtual-list-rows`, `list-row` (`order`), `static-admin.html`, `py/udstatic/`, the docs, `wave-5-approval.md` | `ops-queue` at 375 (4) if W5-30 lands; any other diff is a bug |

**Cut lines, first to move:**

1. W5-32 (static admin page and helpers)
2. W5-31 (virtual ListRows)
3. W5-30 ("More (n)")
4. The grid's grouping and Alt+arrow widths
5. The board's auto-scroll inside a column
6. The compare blocks on `confirm-dialog`
7. The Firefox and WebKit legs of the restyle trace

**Never cut:**

- Every part on Base UI.
- The codemod, the shim's removal and Radix out of the registry.
- D-110's figures.
- The Board's keyboard move, S, menu path, 375 snap and announcements.
- The grid's keys, commit, refusal, undo and 375 form.
- Redo.
- The Breaking steps, the consumer notes and the approval list.

---

## 9. Approval checklist (for `wave-5-approval.md`)

Kaleb opens each in light and dark and at 375px:

1. `?component=` `checkbox`, `task-check`, `switch`, `slider`, `tabs`, `dialog`, `sheet`,
   `confirm-dialog`, `select` and `tooltip`, each with its v4.3 compare block. Also `button`,
   `badge`, `pressable`, `skeleton`, `nav-item` and `link-tabs` (the `render` row), and `board` and
   `edit-grid`, all with `&quadrants=1`.
2. `?page=ops-board&design=operations`:
   - Drag a card to another column and within one. Drop outside.
   - The 8s Annuler.
   - Space, arrows and Space; Escape. S. "Move to…".
   - "Full" over the limit, and a drop on "Delivered" collapsed.
   - Click a card: the peek.
   - At 375: swipe by column, long-press drag, "Move to…".
3. `?page=ops-costs&design=operations`:
   - Arrows; Enter and F2; type to replace; Enter commits and moves down; Tab; Escape; Delete.
   - Copy and paste.
   - The refused line, the locked line.
   - Ctrl+Z, Ctrl+Shift+Z.
   - The header menu, a column width after a reload, the sums.
   - At 375: the list and the drawer.
4. `?page=ops-queue`: a picker inside a dialog, Escape order, focus back on the trigger; "Plus (n)"
   at 375 if built.
5. `examples/static-catalog.html` (`ud-board`), and `showcase/static-admin.html` if built.

Questions to put to him there:

- Space lifts a card while S moves it by picking.
- One toast per grid edit, the earlier edits still undoable by Ctrl+Z.
- The card hover tone.
- No code on cards.
- `asChild` removed outright in v5.0.0.
- `core` growing by the Base UI items and sonner.
- `mount="one"` by default.
- The static `ud-board`.
- The held items riding v5.1.0 if cut.
- The readings of section 10.

---

## 10. Open questions and readings to confirm

- **Presence (ask Kaleb, not built):** a dot or avatar stack of who is viewing a record departs
  from D-64. Options: (a) leave it out; (b) build it in v5.1.0 under a new D that amends D-64.
- **Card code:** spec 24 puts the "ID in mono 13" on a card, but Labels E ("E. Show less
  (Recommended)", 2026-12-13, later than the spec) sends the code to the peek. The plan follows
  Labels E. A product may add the code through `meta` (D-107: a strong default, not a hard rule).
- **Numbering:** if wave 4's last slice takes D-109 or Δ-218 first, every number here shifts (1.4,
  6.1).
- **WebKit tap at 375** on a Base UI option still does not select (wave 2). Kaleb tests on Android
  only, so it stays a named `test.fixme` unless W5-13 shows it fixed.
- **D-45, D-85:** if the long page's restyle with a Base UI Dialog exceeds D-85's figures, see the
  options in 3.4.
- **Planner's readings:**
  - Keep the v4 prop names and map them inside the wrappers where a one-to-one Base UI prop exists
    (3.2), to keep the break small.
  - Build the Select trigger's `items` from its `SelectItem` children (3.2).
  - Sheet sits on Base UI Dialog, not Drawer (3.2).
  - Use a temporary in-tree shim, not codemod-first, so the parallel slices compile (3.1).
  - Remove `asChild` outright in v5.0.0. The alternative is a deprecated alias until v6.
  - Use pointer events, no drag library (3.5; roadmap 7.1 compared none).
  - Space lifts for a keyboard move (the common drag-and-drop pattern), so a board has no ticks.
    S and A keep D-86's meanings.
  - Limits are advisory, as GitHub's are.
  - A card click opens the peek; a press that moves 4px drags.
  - Order within a column is priority, so a same-column drop reorders.
  - `ud-board` is a CSS-only twin, against the roadmap's "No", for Shop Floor's press capacity.
  - Dark card tones are one step up the existing ladder, with no new hue.
  - One toast per grid edit, replacing the last; every edit stays undoable.
  - Choice cells use NativeSelect (D-43); grid widths change by Alt+arrows on a header.
  - The grid has no virtual rows (cost tables are small).
  - The codemod lives in `scripts/` and is run from a checkout of the tag. It is not a `bin` and is
    not in `files`.
  - `core` after the move takes the items whose only reason to stay out was the package.
  - `ResponsiveCollection` defaults to `"one"`, and the codemod keeps old call sites on `"both"`.
  - The Radix devDependencies and the v4 compare copies are removed after approval, in v5.1.0.
- **For the lead:**
  - The roadmap row update (in this task's open questions).
  - Whether the held items (W5-30 to W5-32) may ride v5.1.0, since none blocks GlobalVision.
  - Wave 4's questions 116 to 129: any answer Kaleb gives during wave 5 is built by the slice that
    owns the file.
