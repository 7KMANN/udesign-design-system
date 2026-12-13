# Wave 2 plan: v4.1.0, "Overlays"

Status: proposal, plan only. Written 2026-12-12 for ECH-527 by the planner, from `roadmap.md`
(sections 2.2, 2.3 specs 4, 5, 6, 11, 14, 21 and 23, 3, 4.3, 5, 6 and 7), `base-ui-spike.md` (read
in full), the research in this folder (`consumers-globalvision.md`, `consumers-other.md`,
`modern-trackers.md`, `primer-and-github-projects.md`, `foundations.md`, `workbench.md`),
`wave-1-plan.md`, `wave-1-approval.md` and the owner answers of 2026-12-11 and 12. Branch
`feat/v4-waves`, on top of `9989495` (wave 1 and its fixes, v4.0.0, unreleased) and the answers
agent's v4.0.0 changes (section 1.4). Nothing in it is approved. Nothing is released, versioned,
tagged, committed or pushed. Each visible change is shown to Kaleb in the browser, both themes and
375px, before any `D-nn` becomes `APPROVED` (roadmap 4.3, AGENTS.md "Changing this repository").

How the numbers were taken:

- Bundle sizes: `base-ui-spike.md` section 5 (esbuild, React external, gzip level 9). Slice 1
  measures them again on the installed packages.
- Pixel values: from the roadmap's specs and today's tokens, not measured. Each builder measures
  with the workbench's `measure=1` and the page tests.
- Sizes: **S** under 30 minutes, **M** 30 to 90 minutes, **L** more than 90 (it crosses a slice's
  cut line).
- "Kaleb" quotes his words. "Lead's reading" is the workflow lead's interpretation. "Planner's
  reading" is this plan's own; each one is listed again in section 10.

---

## 0. The answers this wave builds

| Topic | Kaleb | What wave 2 builds |
|---|---|---|
| Library (Q1) | "Look first, then Base UI (Recommended)" | New menus, pickers and drawers on `@base-ui/react` 1.9.0 with the spike's container setup and two wrapper fixes. Dialog and Sheet stay on Radix; DialogContent loses its translate (spike 3.5). The rest moves in v5.0.0. D-75. |
| Undo (Q3) | "Apply now, 8s Annuler toast (Recommended)" | A change saves at once; a toast offers Annuler for 8s; Ctrl+Z still undoes after it closes; ticks keep the 3s hold; deletes, invoices and money confirm first. D-76, D-80. |
| Rows (Q2) | "Title opens, controls work (Recommended)" | Wave 3 builds ListRow. Here: every menu and picker works inside a row without opening it (section 2.5). |
| The look | A. Quiet Canvas, wave 1's base | Overlays follow it: no accent, 10px corners, the ring in `--shadow-3` (section 3.1). |
| Cards | "No border ever, tone in content (Recommended)" | Overlays are not cards; they keep one edge (3.1). Tone lives in icons and words. |
| Controls | "32 everywhere on a mouse (Recommended)" | Menu items, options and toast actions are 32 on a mouse, 44 on touch and under 768px, 40 on the floor. |
| Density | App-wide Appearance setting on `<html>` (44 default, 36 compact) | Overlays copy the region's `data-density` and `data-scenario` (2.4). |
| Labels | "E. Show less (Recommended)" | Row actions live in the context menu and the record's "more" menu, never as visible buttons in a row. The queue's Method filter is a picker. |
| Badges | "A and B" | A toast and an Alert use B's one fixed icon per tone (planner's reading, 3.9). |
| Release | "v3.10.0 before v4.0.0 is fine. Releasing itself still waits for my go-ahead." | v4.1.0 stays `## Unreleased: v4.1.0`. |

Kaleb also said AI-built screens show too much. Wave 2 adds no visible control a screen did not
have: new actions go into menus, new choices into pickers that replace a control already there.

---

## 1. Scope

### 1.1 In wave 2

Popover, Menu, ContextMenu (spec 4); Combobox and Picker (5); Toaster with undo (6);
ConfirmDialog, bottom Drawer, Dialog and Sheet motion, sizes and corners (11); Kbd and the
Tooltip's delay and shortcut (14); Alert actions, dismiss and flush (21, Δ-85); static batch 2:
`ud-dialog`, `ud-sheet`, `ud-toast`, `ud-kbd`, `ud-copy`, `ud-checkbox`, the static ChoiceGroup
with its swatch form, `ud-product-tile` (23), one script `dist/ud-static.js` and the Python
helpers for the generators.

### 1.2 Moved in from wave 1 and its review

- W1-26: Login, Dashboard and Analytics rebuilt from registry parts (Δ-91); the Print page's
  "Open the PDF" link gets the link look, hover and press.
- The plain-HTML copy pages cut from wave 1. No record names them; planner's reading: a page that
  loads only `dist/` files as UDesign Pages links them, `showcase/static-product.html`, a copy of a
  generated product page (W2-34).
- The floor's bottom sheet has square top corners (radius 0 measured).
- Three nav `SheetContent`s leave a dangling `aria-describedby`:
  `examples/operations-queue.tsx:104`, `showcase/src/workbench/specs/app-shell.tsx:61`,
  `showcase/src/workbench/specs/sheet.tsx:83`. Fix: `aria-describedby={undefined}`.
- Forced colours: Tabs, Button, Dialog, NavItem and the pagination's current page keep only their
  weight in current and selected states.
- Test hardening: axe inside iframes, metric-card in the workbench coverage, a 1024 touch-target
  pass, a compact-density axe pass, metric foreground contrast on cards.

### 1.3 Not in wave 2

- The command menu (spec 14, wave 3). No ops screen gets one.
- Pickers inside queue rows: `JobRow` is a `Pressable` button and a picker cannot nest in it. They
  wait for wave 3's ListRow (Q2). Wave 2 puts pickers in table cells, in the peek and in toolbars
  (planner's reading).
- Moving Dialog, Sheet, Select, Tooltip, Checkbox, Switch, Slider and Tabs to Base UI (v5.0.0).
- Redo (Ctrl+Shift+Z) and single-key shortcuts (S, A, P, L: wave 3).
- The date picker (wave 4).
- The sidebar rail (wave 4) and W0-21's static label rule (still held).

### 1.4 What every slice assumes

- v4.0.0 as the answers agent leaves it: D-11 amended ("B. Amend": calm 44 by default, a product
  may ship compact 36 for its dense screens); labels E on the queue (title, due or Overdue as icon
  and text, status as the one box, owner; code, client, methods and quantity in the peek; a Method
  filter); dark steps B; dark field border #7c705e, presentation dark pressed #3e382f, client PDF
  secondary grey #685f52. Read `git status`, round 27 and `CHANGELOG.md` before slice 1.
- React 19, Tailwind 4, shadcn CLI 4, Vite 8, Playwright 1.61 (Chromium in the config; Firefox
  and WebKit are cached and run through `test.use({ browserName })` per describe).
- Ops pages are in English; the task page and the static pages are in French. Registry words
  follow `<html lang>` as the gallery does (`galleryLanguage`: English when it starts with `en`,
  French otherwise) and every word is also a prop.

---

## 2. Base UI in the registry (D-75)

### 2.1 Install and cost

- `@base-ui/react` `~1.9.0` as a devDependency beside the Radix packages; each Base UI registry item
  lists `@base-ui/react@~1.9.0` in its `dependencies`. `sonner` the same way for the Toaster.
- The spike's cost: today's set 34.1 KB gzip, wave 2's set 107.8 KB (+73.7), the Radix road 70.6
  (no combobox), all six on Base UI 100.3. Slice 1 measures set B again, and B plus the Toaster,
  on the installed packages with the spike's method (if esbuild is absent, a Vite library build,
  React external, gzip 9, saying which), and writes the numbers into D-75 and the CHANGELOG.
- Not in `core` in v4.1.0, as the gallery is not: Popover, Menu, ContextMenu, Combobox, Picker,
  Drawer and Toaster each add a package. They join `core` in v5.0.0. ConfirmDialog, Kbd and
  CopyButton add none and join `core`. `scripts/test-registry.mjs` asserts `core` stays free of
  `@base-ui/react` and `sonner`.

### 2.2 The wrapper rule (spike section 4, built once in `use-overlay.tsx`)

Every Base UI overlay (Popover, Menu, ContextMenu, Combobox, Picker) while Dialog and Sheet stay on
Radix:

1. **Portal into the host.** `DialogContent` and `SheetContent` provide their element through
   `OverlayHostContext`. A wrapper reads the context first; without it, its hidden anchor
   (`<span hidden data-slot="portal-anchor">`) finds the nearest `[role="dialog"]` or
   `[role="alertdialog"]` (the spike's `useHostContainer`), skipping dialogs Base UI owns (the
   Drawer: its popups portal to `<body>` as Base UI intends). A `container` prop overrides both.
2. **Fixed positioning.** `positionMethod="fixed"` on every positioner.
3. **Escape guard.** The spike's `useEscapeGuard`: a capture-phase `keydown` listener on the
   view that calls `preventDefault()` on Escape while the popup has `data-open`, skipping IME
   composition. So Escape closes the popup, not the dialog under it. A page's own Escape handler
   (the queue's peek) checks `event.defaultPrevented`.
4. **No transform on an open dialog.** `DialogContent` is centred with `inset-0 m-auto h-fit` in
   place of `left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2` (spike 3.5: the same box in three
   engines at five sizes, but WebKit 375 at x 9.4 instead of 9.5). Its motion (3.7) leaves no
   `transform`, `translate` or `scale` once open. `Sheet` needs no change.

A Radix upgrade reruns check 3. Nested Base UI popups (a submenu; a picker inside a popover) were
not in the spike: the nesting spec (W2-09) covers them.

### 2.3 API

- `render`, not `asChild`, on every Base UI wrapper (spike 10); docs show the `render` form only.
  `className` takes a string or a function of state; the wrapper merges its classes in front.
- `data-slot` on every part: `popover-*`, `menu-*`, `context-menu-*`, `combobox-*`, `picker-*`,
  `drawer-*`. Composition overwrites the inner slot, so Button's style rules key on a new
  `data-variant` and `data-size` (spike 8), never on `data-slot="button"` (W2-06).
- State classes in the bracket pair, for both bases: `data-[state=open]:x data-[open]:x`,
  `data-[popup-open]:x`, `data-[highlighted]:x` (spike 9).
- Content wrappers take `container`, `positionMethod`, `side`, `align` and `sideOffset` (4px).

### 2.4 Scenario and density on the portal root

A portalled overlay leaves the region it was opened from, so it loses `data-scenario` (task,
print) and a descendant `data-density` (the floor's `floor`, a documentation surface's
`compact`). The anchor that finds the host also reads the nearest `[data-scenario]` and
`[data-density]` above the trigger and writes both on the positioner (Base UI) or the content
(Radix: `DialogContent`, `SheetContent`, `SelectContent`, `TooltipContent` render the same hidden
anchor outside their portal). `<html>`'s own density needs no copy. ECHELON then stops
re-declaring `data-scenario="task"` on its 7 portalled roots. The workbench shows open overlays in
`FramedExample` iframes, whose document carries the frame's profile, theme and density.

### 2.5 Rows, modality and the scroll lock (Q2, D-84)

- Menu, ContextMenu and Picker are modal (`modal` set on purpose): Base UI's backdrop catches the
  press that closes them, so that press never lands on the row or the cell under it. Popover stays
  non-modal (Base UI's default): it holds no list.
- A context menu or picker opened from a row acts on the row and never opens it; the tests press
  every item and assert the row did not open.
- Base UI's lock sets no custom property (spike 6): D-45's `@property` stays for Radix and does not
  apply to it. With classic Windows scrollbars on a page that scrolls, it writes
  `scrollbar-gutter: stable` and `overflow: hidden` on `<html>`, two full-page style passes of 17
  to 18 ms on 3,800 elements. Ops pages from 768px do not scroll the document (`AppShell` is
  `h-svh overflow-hidden`), so the cost falls on presentation pages and on phones.
- No `html { scrollbar-gutter: stable }` rule: it would reserve a 15px strip on every AppShell page
  on Windows. Slice 2 measures one menu cycle on `ops-queue` at 1280 and on a scrolling
  presentation page (classic scrollbars, restyled element count and time) and writes both into
  D-84. If the presentation cost passes one frame (16 ms) per pass, the D asks Kaleb.

### 2.6 Phones: menus and pickers at the bottom (D-79)

- Below 768px (D-36's breakpoint) a Menu, a ContextMenu and a Picker open as a sheet on the bottom
  edge: full width, top corners `--radius-lg`, a backdrop, a grab handle, height at most `70svh`
  (ban 8), items 44, the picker's search on top, the safe area below. Same roles, keys and focus
  return as the anchored form. Popover and Tooltip stay anchored.
- Planner's reading of how: the same Base UI popup, its positioner pinned to the bottom edge by
  the wrapper's phone classes (important declarations beat the positioner's inline position), so
  every role and key stays; no swipe. The standalone `Drawer` (Base UI Drawer) has swipe to close
  and snap points. If pinning fails a test, the fallback is the list inside a `Drawer`; slice 2
  says which in D-79.
- D-36 is unchanged: the nav stays in a left `Sheet`.
- Open issue, not hidden: in Playwright's WebKit at 375 with touch, a tap on a combobox option does
  not select it (spike 13: Base UI prevents `pointerdown` on options, and this WebKit sends no
  `click` after it). The test stays in the suite as `test.fixme` with that reason, the approval
  page lists it, and a real iPhone decides. Menu items select by tap in the same build.

---

## 3. Specs

### 3.1 Shared overlay tokens

| Role | Value | Notes |
|---|---|---|
| Surface | `--popover` (#ffffff / #191714) for Popover, Menu, Picker, Tooltip, Toast; `--surface-raised` for Dialog, Sheet, Drawer, ConfirmDialog | as today |
| Edge | new `--overlay-border`: presentation `var(--border)`; operations `transparent`, since its `--shadow-3` already draws a 1px ring | one edge in each profile; the transparent border still shows in forced colours, where shadows are removed. Dialog, Sheet, Select and Tooltip move to it (planner's reading) |
| Shadow | `--shadow-3` | the operations ring stays in it |
| Corners | `--radius-lg` (10) for menus, pickers, popovers, toasts, dialogs, `SelectContent`, a sheet's or drawer's open edge; `--radius` (6) for items and Tooltip; `--radius-sm` (4) for Kbd | `SelectContent` moves from 6 to 10 |
| Hover in a popup | `--interactive-hover: var(--panel-hover)`, `--interactive-pressed: var(--panel-pressed)` on the popup, as `DialogContent` does | the canvas ladder is the dark popup's own tone (spec 11) |
| Z-order | new `--z-sticky` 10, `--z-toast` 40, `--z-modal` 50, `--z-popover` 60, `--z-tooltip` 70 | a popover sits above a modal, so a menu in a Drawer shows; toasts sit below modals and go inline inside them (3.6). Today everything is `z-50` |
| Open motion | `fast` (150) with `--motion-easing-enter`, opacity and 4px from the side (`--transform-origin`); close on `fast` with the exit easing | Popover, Menu, ContextMenu, Picker |
| Toast, Dialog, Sheet, Drawer motion | enter on `standard` (250), leave on `fast` | keyframes, no `forwards` fill (3.7) |
| Tooltip delay | new `--motion-delay-tooltip: 400ms`; never collapses under reduced motion, like `--motion-delay-indicator` | rule 4: a new intent, needs Kaleb (D-81) |
| Undo window | new `--undo-window: 8s`; `--task-undo-window: 3s` stays for ticks | a hold, not motion; never collapses (D-76) |
| Toast time | new `--toast-duration: 5s` for success and info | an error that needs action stays until closed |
| Kbd edge | new `--kbd-border: var(--border)` | A's `--border-width: 0` inside panes would remove a keycap's edge (spec 14) |

Token sources: `tokens/udesign.tokens.json` (motion delay, the holds, z-order) and
`tokens/functional.tokens.json` (the operations `--overlay-border`), emitted by `scripts/build.mjs`
(`MOTION_DELAY_VAR` gains `tooltip`). `docs/motion-contract.md` publishes the new delay.

### 3.2 Popover and Menu (spec 4, D-77)

- Popover: `Popover`, `PopoverTrigger`, `PopoverContent` (`--popover`, 6px inner padding, 4px from
  the trigger, flips before it clips, `max-h-[var(--available-height)]`). Non-modal. For content
  that is not a list: a short form, a preview. Never a menu.
- Menu: `Menu`, `MenuTrigger`, `MenuContent` (200 to 400 wide), `MenuItem` (`--control-height`:
  32 / 44 / 40; 16px icon column; 8px gap; optional second line, the item grows to 48; trailing
  `Kbd`, check or chevron), `MenuGroup`, `MenuLabel` (12/16 muted), `MenuSeparator`,
  `MenuCheckboxItem`, `MenuRadioGroup` and `MenuRadioItem`, `MenuSub`, `MenuSubTrigger`,
  `MenuSubContent`. `variant="destructive"` items go last, after a separator, in
  `--tone-danger-foreground`.
- States: highlighted on `--interactive-hover`; pressed on `--interactive-pressed`; checked shows
  a check; disabled stays focusable with `aria-disabled` and a reason in its second line.
- No inputs in a menu: a list that needs a search is a Picker. No accent anywhere.

### 3.3 ContextMenu (spec 4, D-77)

`ContextMenu`, `ContextMenuTrigger` (wraps a row or a card) and the Menu's item parts. Opens on
right click, Shift+F10, the menu key and a long press on touch. On a ticked row it acts on every
ticked row and says so ("Move 3 jobs to"). The same actions are always reachable another way (the
record's "more" menu, the bulk bar): a context menu is a shortcut, never the only path.

### 3.4 Combobox and Picker (spec 5, D-78)

- `Combobox`: the field form, `ComboboxInput render={<Input />}` with `role="combobox"`, a listbox
  of options; for forms.
- `Picker`: the value picker built on Base UI Combobox with the search inside the popup. Triggers:
  `chip` (in a row or cell: 32 high on a mouse, a 44 hit area on touch), `ghost` (a property in a
  peek: full width), `field` (looks like `Input`). Panel 240 to 320 wide; search 32 on top; options
  32 / 44 with a leading icon, avatar or dot, the label and a trailing check; groups; chosen items
  first on open and never reordered after a choice; a "Créer « … »" / "Create “…”" row when
  nothing matches (only with `onCreate`).
- One choice: closes on pick and applies at once. Several: stays open, each pick applies at once,
  Esc closes; a mixed selection shows the indeterminate mark; the trigger shows a count
  ("3 sélectionnées" / "3 selected").
- Loading keeps the current choices; a spinner only after `--motion-delay-indicator`. Empty:
  "Aucun résultat pour « … »" / "No results for “…”".
- Optimistic: the change shows at once; if refused it reverts visibly and an error toast says why.
  A Picker never confirms; a change it makes is undoable (3.6).

### 3.5 Keyboard

| Part | Keys |
|---|---|
| Menu trigger | Enter, Space or Down open on the first item; Up opens on the last |
| Menu | Up and Down wrap; Home and End; typeahead on the label; Right opens a submenu, Left closes it; Enter or Space runs and closes; Esc closes and returns focus to the trigger; Tab closes and moves on |
| ContextMenu | Shift+F10 and the menu key on the focused row; long press; focus returns to the row |
| Picker | focus starts in the search; Up and Down move the active option, wrapping; Home and End; Enter picks; Space types a space; Esc closes (several: what was picked stays) and returns focus to the trigger |
| Popover | Esc closes and returns focus; Tab moves through its content |
| Dialog, Drawer, ConfirmDialog | focus trapped; the first field or the close takes focus (ConfirmDialog: Cancel); Esc closes unless held; focus returns to the trigger |
| Toast | the region's hotkey (sonner's Alt+T) moves focus to the newest toast; Ctrl or Cmd+Z undoes the last change anywhere but in an editable field |
| Tooltip | opens at once on keyboard focus, after `--motion-delay-tooltip` on hover, 300 ms skip between neighbours (Radix's default); Esc closes it |

### 3.6 Toaster and the undo model (spec 6, D-76)

- `Toaster` wraps sonner once (roadmap 3.1; Base UI Toast is the fallback): mounted once in the
  app root; bottom end, 16px from the edges plus the safe area, 340 wide (at most the screen minus
  32), 3 visible, `--z-toast`; a polite region, assertive only for an error that stops the work.
  sonner's `toast` calls keep working, so GlobalVision's 180 calls need no edit.
- A toast: `--popover`, `--shadow-3`, `--radius-lg`; B's tone icon 16 with its word; title 14/20
  at 500; optional muted line 13/18; at most one ghost action ("Annuler" / "Undo", with a `Kbd`
  hint "Ctrl Z" or "⌘ Z" on a fine pointer so it cannot read as close); a ghost close. Completion
  copy is noun plus past participle ("Commande archivée"). Never the accent. No countdown bar
  outside the task scenario (show less).
- Time: success and info `--toast-duration`; undo `--undo-window`; an error that needs action
  stays until closed. Paused on hover and on focus (slice 3 checks sonner; the wrapper adds focus
  if missing).
- `toast.undo(title, onUndo, options)`: shows the toast and pushes an entry on the undo stack.
  Options: `label`, `description`, and `hold: true` for ticks (`--task-undo-window`, the task
  scenario's countdown bar, `onCommit` runs when the window ends; undo inside it sends nothing).
- The stack (`undo-core.ts`, no React, shared with the static script): the last 20 entries of the
  document, until the page unloads or `undoStack.clear()`. Ctrl or Cmd+Z pops the newest entry
  whether its toast is open or not, unless the event is already prevented or the target is an
  input, textarea, select or contenteditable (the field's own undo). Undo runs `onUndo`, closes
  that entry's toast and shows "Annulé" / "Undone" with the entry's title as its muted line. If
  `onUndo` throws or rejects: an error toast "Impossible d'annuler" / "Couldn't undo" that stays;
  the entry is dropped.
- Inside a modal: Radix makes everything outside the dialog inert, so a toast fired while a
  Dialog, Sheet or Drawer is open renders inline in that host's slot (`use-overlay`'s host
  registry; the Toaster portals into the topmost host), as ECHELON's inline twin does.
- What never goes on the stack and confirms first (ConfirmDialog, 3.7): deletes that cannot come
  back, invoices, payments and refunds, anything sent outside the app (an email, a quote sent to a
  client), NocoDB deletes (always the last tier). A confirmed action is not undoable by Ctrl+Z
  (planner's reading). Status, owner, due date, method, moving between groups and archiving apply
  at once with the toast.

### 3.7 ConfirmDialog, Dialog, Sheet and Drawer (spec 11, D-80)

- `ConfirmDialog` on the registry Radix `Dialog`, `role="alertdialog"`, no outside dismiss. Title
  is a statement ("Supprimer 3 commandes"); the confirm label repeats it, never "OK"; confirm is
  `destructive` (or `secondary` for a trash tier) with `pending`, never the accent; Cancel is
  outline and takes focus. `onConfirm` may return a promise: pending while it runs, the close held
  (D-40), closes when it resolves, stays open with the error in an inline Alert when it rejects.
  Tiers: undo first; a plain dialog when the thing goes to a trash; destructive when it cannot come
  back; NocoDB deletes always the last tier.
- Dialog sizes: `sm` 320, `md` 480 (the default, from today's 512; planner's reading), `lg` 640;
  the mobile inline size on phones. Body padding 16; footer actions at the end, 8 apart.
- Motion: Dialog enters on `standard` (opacity, scale 0.98 to 1) and leaves on `fast`; Sheet
  slides from its edge on `standard` and leaves on `fast`; the overlay fades with them. CSS
  keyframes without a `forwards` fill, so Radix Presence waits for `animationend` and nothing stays
  on the open dialog (2.2 point 4). Reduced motion: the durations are 0 and it still unmounts.
- Corners: a bottom sheet rounds its top corners, a top sheet its bottom ones, at `--radius-lg`;
  side sheets stay square. This fixes the floor's report sheet.
- `Drawer` (Base UI Drawer, D-79): bottom only in wave 2; swipe to close; snap points; keeps a
  focused field above the keyboard; height in `svh`; grab handle; `--surface-raised`; top corners
  `--radius-lg`; `--z-modal`. Radix Select and Tooltip inside it were not in the spike: W2-22 tests
  them; if they fail, a drawer uses `NativeSelect` and no tooltip, and the docs say so.

### 3.8 Kbd and Tooltip (spec 14, D-77, D-81)

- `Kbd` and `KbdGroup`: 20 high, at least 20 wide, inline padding 4, 12/16 at 500 with tabular
  figures, `--radius-sm`, on `--muted` with `--kbd-border`. Mac shows ⌘ ⌥ ⇧; Windows shows words,
  in French "Ctrl", "Alt", "Maj". `aria-hidden`; `aria-keyshortcuts` goes on the control.
- `Tooltip`: the delay from `--motion-delay-tooltip`, read once from the root (as
  `gallerySpeed` reads its duration); a `shortcut` slot rendering a `KbdGroup`; 6px corners; never
  on touch; never holds anything interactive. `IconButton` shows its name in a tooltip by default,
  `tooltip={false}` opts out (cut line).

### 3.9 Alert actions (spec 21, Δ-85)

`AlertActions` (secondary or ghost, compact), `onDismiss` (a ghost close named "Fermer" /
"Close"), `flush` (full width, square). Tone surface and border stay (an alert is not a card).
Planner's reading: Alert's own icons become D-72's fixed tone icons, so a tone has one icon in
Badge B, Alert and Toast (this ends Δ-82's "a later wave"). `ud-alert-actions`,
`ud-alert-dismiss` and `ud-alert-flush` in the same change.

### 3.10 Static batch 2 (D-82, D-83)

One script, `dist/ud-static.js`: modules in `js/static/*.ts` built by a new
`scripts/build-static.mjs` (the `build-gallery.mjs` model: Vite library build, readable IIFE,
`minify: false`, `target es2019`, a banner from the source header), sharing a `*-core.ts` with the
React twin where both have behaviour. It auto-mounts on `DOMContentLoaded`, exposes
`window.udStatic` and `udStatic.mount(root)` for nodes added later, and each module exports
`markup()` for the Python twin test. Swiper-free; `dist/ud-gallery.js` stays separate (D-54).

| Static part | Markup | Script | React twin |
|---|---|---|---|
| `ud-dialog` | `<dialog class="ud-dialog">` with `data-size` sm, md or lg; openers carry `data-ud-open="id"` (`commandfor` needs Safari 26.2) | `showModal()`; backdrop click closes (`closedby` is not in Safari); native Esc through `cancel`; `data-ud-held` holds the close while pending (D-40); focus returns to the opener; `role="alertdialog"` form for confirms | `Dialog`, `ConfirmDialog` |
| `ud-sheet` | `<dialog class="ud-sheet">` with `data-side` bottom, left or right | as `ud-dialog` | `Sheet` |
| `ud-toast` | a `role="status"` region in the page from the start (D-51), each toast `popover="manual"` (Safari 17, iOS 18.3; without it, a fixed list) | `udStatic.toast(...)`, `udStatic.toast.undo(...)` on `undo-core.ts`, Ctrl+Z; inside an open `ud-dialog`, into the dialog's `.ud-toast-slot` | `Toaster` |
| `ud-choice-group` | the React ChoiceGroup's markup: `role="radiogroup"`, `role="radio"` buttons, `data-variant` button, swatch or rows; swatches carry `--swatch` | `choice-group-core.ts`: one Tab stop, arrows, Home, End; stops arrow keys before a gallery sees them; a `change` event | `ChoiceGroup`, refactored onto the same core |
| `ud-product-tile` | `ud-pressable ud-card` with the photo ratio, title, meta line, selected state | none | none: `Pressable` plus `Card`, shown on its workbench page (STATIC_ONLY) |
| `ud-copy` | a button with `data-ud-copy="text"` | `copy-core.ts`: clipboard write; "Copié" / "Copied" and a check until blur; a polite announcement; on failure "Copie impossible" and the text selected | new `CopyButton` |
| `ud-kbd` | `<kbd class="ud-kbd">` | none | `Kbd` |
| `ud-checkbox` | a native `<input type="checkbox" class="ud-checkbox">` drawn like `Checkbox` | none | `Checkbox` |

- `@starting-style` (Safari 17.5) gives the static dialog and sheet their motion; without it they
  open at once. The page stops scrolling under an open modal `ud-dialog` through a `:has()` rule,
  measured once on the static catalog.
- D-83, the ban 9 ruling: on a static page a native control that wears its `ud-*` twin
  (`ud-native-select`, `ud-checkbox`) is allowed; a bare one is not. React code keeps ban 9 as
  written.

### 3.11 Python helpers (D-82)

- `py/udstatic/` in this repository, copied to `dist/py/udstatic/` by `scripts/build.mjs`, as
  `print/udprint` is: `choice_group()`, `swatch_picker()`, `product_tile()`, `dialog()`, `sheet()`,
  `toast_region()`, `copy_button()`, `checkbox()`, `kbd()`, every value through `html.escape`.
  Planner's reading: the markup's home is the design system, so the helpers live here and UDesign
  Pages copies them; `ud_gallery.py` stays in UDesign Pages (D-54).
- Tests: `python -m unittest discover -s py/tests`, and `tests/static-build.test.mjs` runs each
  helper through Python and compares its bytes with the module's `markup()` for the same inputs
  (skipped with a reason when Python is missing; Python 3.13 is on this machine).

---

## 4. Where each part shows

Every new component gets a workbench page (`?component=<name>&quadrants=1`): variants, sizes (32
mouse, 44 touch and 375, 40 floor, compact rows), every state (rest, hover, pressed,
focus-visible, disabled, open, highlighted, checked, destructive, loading, empty, submenu open),
both profiles, both themes, and its surfaces (canvas, a card in the panel, inside a Dialog, inside
a Sheet, inside a Drawer) in `FramedExample` frames.

| Ops screen | What wave 2 puts there |
|---|---|
| `ops-queue` | toolbar Status and Method filters as `chip` Pickers, several choices, a count; a ContextMenu on each row (Open, Move to, Assign, Copy link, Archive, then Delete); the peek's Status and Owner as `ghost` Pickers; `ShortcutHint` on `Kbd`; at 375 the pickers and the menu at the bottom |
| `ops-table` | Status and Owner cells as `chip` Pickers; a row ContextMenu that acts on the ticked rows; the bulk bar's Move and Assign as Pickers that apply at once with the 8s toast and Ctrl+Z restoring every row; bulk Delete through ConfirmDialog ("Delete 3 jobs") |
| `ops-record` | a "•••" more menu in the header: Move to (submenu), Assign (submenu), Copy link (toast "Link copied"), Archive (applies, 8s toast, Ctrl+Z), separator, Delete job (ConfirmDialog, destructive, pending) |
| `ops-floor` | "Report a problem" in the `Drawer` (rounded top, swipe); "Step done" applies with the 8s toast (planner's reading: a floor step is not a task-list tick) |
| `task` | the hand-built `Menu` (`task-tool/parts.tsx`) becomes the registry Menu; a tick uses `toast.undo(..., { hold: true })`, 3s with the countdown bar, in French "Annuler"; the showcase `UndoToast` goes |
| `showcase/static-product.html` | gallery, colour as a swatch `ud-choice-group`, size as a button group, tiles, a size-guide `ud-dialog`, a filter `ud-sheet` at 375, a copy link, an undo toast; only `dist/` files |
| `examples/static-catalog.html` | every batch 2 part in a section of its own |

---

## 5. Items

Each item: size; what changes; files; the record; the test; where Kaleb sees it. Pages are
`?page=<page>&design=operations&theme=light|dark&viewport=desktop|mobile` or
`?component=<name>&quadrants=1`. "Section" points to this plan. Each new registry item adds its
`registry.json` entry, its workbench spec, its `tests/workbench/coverage.test.ts` entry, its
`tests/component-css.test.mjs` MIRROR line, and its DESIGN.md and README.md item lines.

### Slice 1: Base UI, overlay foundation, tokens, records

- **W2-01 · Install `@base-ui/react` and `sonner`; the bundle cost.** S. Section 2.1. Files:
  `package.json`, `package-lock.json`, `scripts/test-registry.mjs` (core free of both). Record:
  D-75 (numbers). Test: test-registry; `npm run test:registry-install`.
- **W2-02 · Records skeleton.** M. Section 6. Files: `docs/v2/DECISIONS.md` (round 28: D-75 to
  D-84 and the derived entries, all `PROPOSED`), `CHANGELOG.md` (`## Unreleased: v4.1.0` above
  v4.0.0, five headings), `roadmap.md` (wave 2 row: "Building"). Test: `scripts/design-utils.mjs`
  em dash check; `scripts/release-utils.mjs` still parses the file.
- **W2-03 · Overlay tokens.** M. Section 3.1. Files: `tokens/udesign.tokens.json`,
  `tokens/functional.tokens.json`, `scripts/build.mjs`, `docs/motion-contract.md`,
  `tests/token-contract.test.mjs` (each value, the delay and holds not collapsing under reduced
  motion), `tests/contrast.test.mjs` (popup hover on `--popover`; `--tone-danger-foreground` on
  `--popover` and on its hover; muted text on popup hover; Kbd text on `--muted`; toast text on
  `--popover`; both profiles and themes). Record: D-76, D-81, derived entry (edge, z, Kbd edge).
- **W2-04 · `use-overlay`.** M. Sections 2.2 and 2.4: `OverlayHostContext`, the anchor,
  `useHostContainer` (context first, DOM fallback skipping Base UI dialogs), `useEscapeGuard`,
  `useRegionAttributes`, the host registry and toast slot. Files:
  `registry/new-york/ui/use-overlay.tsx` (a `registry:hook` item, in core; no Base UI import),
  `registry.json`, coverage `HOOKS`, `tests/components/use-overlay.test.tsx`. Record: D-75,
  derived entry (region attributes).
- **W2-05 · Dialog and Sheet as hosts; Radix contents on the shared surface.** M. Sections 2.2
  point 4, 2.4, 3.1. `DialogContent` centring `inset-0 m-auto h-fit`; Dialog and Sheet provide the
  host and the slot; Dialog, Sheet, Select and Tooltip copy region attributes and take
  `--overlay-border` and `--z-*`; `SelectContent` at `--radius-lg`. Files: `dialog.tsx`,
  `sheet.tsx`, `select.tsx`, `tooltip.tsx`, `css/components.css` if a twin reads them. Record:
  D-75, derived entry. Test: the nesting spec measures the dialog's box against today's at the
  spike's five sizes; vitest for the context and attributes. Shows on: `?component=dialog`.
- **W2-06 · Button `data-variant` and `data-size`.** S. Section 2.3. Move every
  `[data-slot="button"]` selector (grep `css/`, `registry/`, `showcase/src/`, `tests/`). Files:
  `button.tsx`, `icon-button.tsx`, those selectors. Record: derived entry. Test: vitest (a Button
  as `render` of a trigger keeps its variant attribute).
- **W2-07 · The checker learns Base UI.** S. `press-missing` recognises Base UI `Trigger`,
  `Item`, `CheckboxItem`, `RadioItem`, `SubmenuTrigger`, `Close`, `Option` and parts composed with
  `render`. Files: `bin/rules.mjs`, `docs/checker-rules.md`, `tests/checker.test.mjs`. Record:
  derived entry.
- **W2-08 · Popover.** M. Section 3.2, the proof of the wrappers. Files:
  `registry/new-york/ui/popover.tsx`, `showcase/src/workbench/specs/popover.tsx`. Record: D-77.
  Test: workbench (states, axe, 375 fit), the nesting spec. Shows on: `?component=popover`.
- **W2-09 · The overlay nesting fixture and spec.** M. `showcase/fixtures.html?fixture=
  overlay-nesting&host=dialog|sheet|drawer|none&widget=...` and
  `tests/e2e/overlay-nesting.spec.ts`: the spike's seven checks (section 14 steps 1 to 7) in
  Chromium, Firefox and WebKit at 1280 and at 375 with touch; the WebKit flaky steps of spike 13
  repeated; reduced motion closes and unmounts. Popover now; each slice adds its widgets. Record:
  D-75.

### Slice 2: Kbd, menus, pickers, phones, the ops lists

- **W2-10 · Kbd.** S. Section 3.8. Files: `registry/new-york/ui/kbd.tsx`, `ud-kbd` in
  `css/components.css`, spec `kbd.tsx`. Record: D-77. Test: vitest (platform words, French),
  workbench. Shows on: `?component=kbd`.
- **W2-11 · Menu.** M. Sections 3.2 and 3.5. Files: `menu.tsx`, spec `menu.tsx`. Record: D-77.
  Test: workbench states; keyboard spec (open keys, wrap, Home, End, typeahead, submenu, Esc and
  focus return, Tab); nesting spec (menu and submenu in Dialog and Sheet). Shows on:
  `?component=menu`.
- **W2-12 · ContextMenu.** S. Section 3.3. Files: `context-menu.tsx`, spec. Record: D-77. Test:
  right click, Shift+F10, menu key, long press at 375 touch; never opens the row. Shows on:
  `?component=context-menu`, `ops-queue`.
- **W2-13 · Combobox.** M. Section 3.4 field form. Files: `combobox.tsx`, spec. Record: D-78.
  Test: roles, keyboard, empty and loading, nesting spec; the WebKit 375 tap as `test.fixme`
  (2.6). Shows on: `?component=combobox`.
- **W2-14 · Picker.** M. Section 3.4. Files: `picker.tsx`, spec. Record: D-78. Test: one and
  several, count, create row, optimistic revert, chosen first and not reordered, keyboard, every
  trigger at 32 / 44 / 40, nesting spec. Shows on: `?component=picker`.
- **W2-15 · Phones: the bottom form.** M. Section 2.6. Files: `menu.tsx`, `context-menu.tsx`,
  `picker.tsx`, `use-overlay.tsx` if shared. Record: D-79. Test: at 375 the popup spans the width,
  sits on the bottom edge, is at most `70svh`, items 44, roles and keys unchanged, focus returns.
- **W2-16 · Modality and the scroll lock measured.** S. Section 2.5. Record: D-84 with the
  numbers. Test: the closing press lands on the backdrop, not the row; the page under an open menu
  does not scroll.
- **W2-17 · `ops-queue`.** M. Section 4 row 1 (Archive and Delete arrive in W2-24). Files:
  `showcase/src/pages/ops/OpsQueue.tsx` and its CSS. Test: `tests/e2e/` ops spec (filters apply,
  count, context menu never opens the row, the peek's pickers, Esc closes the picker before the
  peek, 375 bottom form), axe. Shows on: `ops-queue` both widths.
- **W2-18 · `ops-table`.** M. Section 4 row 2 (the toast and Delete arrive in W2-24). Files:
  `OpsTable.tsx`. Test: cell pickers apply and keep the row's tick; the context menu on a ticked
  row names the count; 375. Shows on: `ops-table`.

### Slice 3: toast and undo, confirm, drawer, dialog motion, tooltip

- **W2-19 · Toaster and undo.** L. Section 3.6. Files: `toaster.tsx`, `undo-core.ts` (a file of
  the `toaster` item, no React), spec `toaster.tsx`, `tests/components/undo-core.test.ts`. Record:
  D-76. Test: 8s and 5s from the tokens; pause on hover and focus; 3 visible; Ctrl+Z after the
  toast closed; editable targets keep their own undo; failure toast; inline inside a Dialog; hold
  mode sends nothing on undo and commits after 3s; axe. Shows on: `?component=toaster`.
- **W2-20 · ConfirmDialog.** M. Section 3.7. Files: `confirm-dialog.tsx`, spec. Record: D-80.
  Test: `alertdialog`, Cancel focused, no outside dismiss, pending holds the close, reject shows
  the error, Esc closes unless held, focus return. Shows on: `?component=confirm-dialog`.
- **W2-21 · Dialog and Sheet: motion, sizes, corners; the nav sheets.** M. Section 3.7. Files:
  `dialog.tsx`, `sheet.tsx`, `ud-*` twins if any, the three `SheetContent`s of 1.2 with
  `aria-describedby={undefined}`. Record: D-80, derived entry. Test: the open dialog has no
  computed transform; reduced motion unmounts; sizes 320/480/640; a bottom sheet's top radius is
  10 (the floor's was 0); no `aria-describedby` points at a missing id on any opened sheet; no
  Radix warning in the console. Shows on: `?component=dialog`, `?component=sheet`, `ops-floor` 375.
- **W2-22 · Drawer.** M. Section 3.7. Files: `drawer.tsx`, spec. Record: D-79. Test: swipe to
  close (Chromium touch through CDP, as spike 14 step 6), snap points, focus, the nesting spec with
  `host=drawer` (Menu, Picker, Radix Select, Tooltip inside). Shows on: `?component=drawer`.
- **W2-23 · Tooltip delay and shortcut; IconButton's name.** S. Section 3.8. Files:
  `tooltip.tsx`, `icon-button.tsx`, the specs. Record: D-81. Test: hover opens after the token,
  focus at once, no tooltip after a tap at 375, the shortcut is `aria-hidden` and the trigger has
  `aria-keyshortcuts`. Cut line: IconButton's default tooltip.
- **W2-24 · The ops actions.** M. Section 4 rows 2 to 5: Archive and Delete in the queue's and
  table's context menus; the record's "more" menu; the table's bulk toast and bulk Delete; the
  floor's Drawer and toast; the task page's Menu and tick toast. Files: `OpsQueue.tsx`,
  `OpsTable.tsx`, `OpsRecord.tsx`, `OpsFloor.tsx`, `showcase/src/pages/task-tool/*`. Test: each
  flow end to end, Ctrl+Z after the toast closed, ConfirmDialog for every delete, French
  "Annuler" on the task page. Shows on: every ops page, `task`.

### Slice 4: static batch 2

- **W2-25 · `dist/ud-static.js`.** M. Section 3.10. Files: `js/static/*.ts`,
  `scripts/build-static.mjs`, `package.json` (the `build` and `test:contracts` lines only),
  `tests/static-build.test.mjs` (jsdom, the gallery-build model). Record: D-82.
- **W2-26 · `ud-dialog`, `ud-sheet`.** M. Files: `js/static/dialog.ts`, `css/components.css`.
  Record: D-82, derived entry. Test: open, backdrop, Esc, held, focus return, scroll stops, motion
  under reduced motion, in the static catalog spec.
- **W2-27 · `ud-toast` and static undo.** M. Files: `js/static/toast.ts` on `undo-core.ts`, CSS.
  Record: D-76, D-82. Test: the region exists before the first toast, 8s, Ctrl+Z, inline inside an
  open `ud-dialog`.
- **W2-28 · Static ChoiceGroup, swatch, product tile.** M. Files: `choice-group-core.ts` (shared;
  `choice-group.tsx` refactored onto it, same API and markup), `js/static/choice-group.ts`, CSS,
  spec `product-tile.tsx` (STATIC_ONLY). Record: D-82, derived entry. Test: the React ChoiceGroup's
  tests unchanged; static keys; arrow keys stop before a gallery.
- **W2-29 · Copy.** S. Files: `copy-core.ts`, `copy-button.tsx` (new item, in core),
  `js/static/copy.ts`, `ud-copy`, spec. Record: D-82. Test: clipboard granted and refused.
- **W2-30 · `ud-checkbox` and ban 9 for static pages.** S. Files: CSS, DESIGN.md ban 9, MIRROR
  (`checkbox` gains `ud-checkbox`). Record: D-83. Test: contrast of its border (#8a8172 light,
  #7c705e dark), static catalog axe.
- **W2-31 · Python helpers.** M. Section 3.11. Files: `py/udstatic/*`, `py/tests/*`,
  `scripts/build.mjs` (copy to `dist/py/udstatic/`). Record: D-82. Test: unittest; byte equality
  with each `markup()`.
- **W2-32 · Static catalog.** S. Files: `examples/static-catalog.html`,
  `tests/e2e/static-catalog.spec.ts`. Shows on: the catalog.

### Slice 5: Alert, the moved-in items, hardening, approval

- **W2-33 · Alert actions, dismiss, flush; the tone icons.** M. Section 3.9. Files: `alert.tsx`,
  `css/components.css`, spec `alert.tsx`, MIRROR. Record: derived entry (Δ-85 closed, Δ-82
  amended). Test: workbench, contrast of actions on each tone surface. Shows on:
  `?component=alert`, the catalog.
- **W2-34 · `showcase/static-product.html`.** M. Section 4. Only `dist/` files. Test: a page spec
  (axe, 375 fit, keys, toast, dialog). Record: derived entry.
- **W2-35 · Imitation pages from the registry (W1-26) and the Print link.** M. Login, Dashboard,
  Analytics (and KitchenSink if it still uses them) on registry parts; the "imitation" marks in
  `App.tsx` go; `showcase/src/components/{Badge,Button,Card}.tsx` and the `showcase-*` classes go
  when nothing imports them; the Print page's "Open the PDF" gets the link look, hover and press.
  Record: derived entry (Δ-91 closed). Test: pages render, axe, press.
- **W2-36 · Forced colours.** M. Tabs, Button, Dialog, NavItem, `ud-pagination` current and
  selected states draw a `SelectedItem` or `Highlight` mark (fill or 2px edge), not only weight;
  overlays keep their edge (3.1). Files: those components and twins. Record: derived entry. Test:
  `emulateMedia({ forcedColors: 'active' })`, each state reads a system colour that differs from
  rest.
- **W2-37 · Test hardening.** M. axe inside `FramedExample` iframes (a seeded violation in a
  fixture frame must be caught); `metric-card` in `workbench-coverage.spec.ts`'s PAGES; a 1024
  pass with touch (every control 44); an axe pass with `data-density="compact"` on the ops pages;
  metric foreground on `--card` and `--panel-card` in `tests/contrast.test.mjs`. Record: derived
  entry.
- **W2-38 · Docs, approval page, roadmap.** M. DESIGN.md (Overlays, Undo, Static script modules,
  ban 9, the item lists), AGENTS.md (one line: `render` on Base UI items, `asChild` on Radix ones),
  README.md, `docs/checker-rules.md` final pass, CHANGELOG final pass, new `wave-2-approval.md`
  (section 9), roadmap section 5's wave 2 row ("Built ... unreleased"). Test: the full suite.

---

## 6. Records

### 6.1 `docs/v2/DECISIONS.md`, round 28

Round 27 stays wave 1 and its answers. Round 28 opens "wave 2, overlays". Numbers: D-75 to D-84
below if round 27 ends at D-74 when slice 1 starts; otherwise shift every number by the count and
write the mapping as the round's first line. Derived entries take the file's last "The next
derived ID is" line (Δ-106 today) in the order of this list. Every entry `PROPOSED`, Kaleb's words
where they exist, "lead's reading" or "planner's reading" where interpreted. Never `APPROVED`.

- **D-75 · Base UI carries new overlays.** Kaleb, Q1: "Look first, then Base UI (Recommended)".
  The wrapper rule (2.2), `render` not `asChild`, the pin, the cost, not in core; Dialog, Sheet
  and the rest stay on Radix until v5.0.0.
- **D-76 · Undo: apply now, an 8s toast, Ctrl+Z after.** Kaleb, Q3: "Apply now, 8s Annuler toast
  (Recommended)". The Toaster on sonner, `--undo-window`, `--toast-duration`, the stack, what
  confirms instead. Amends D-65 departure 8: `--task-undo-window`'s 3s hold stays for ticks in
  task lists only (planner's reading of "if the undo window becomes system-wide").
- **D-77 · Popover, Menu, ContextMenu and Kbd join the registry.** Spec 4 and 14; menu rules (no
  inputs, destructive last, a context menu is never the only path, no accent).
- **D-78 · Combobox and Picker join the registry.** Spec 5; optimistic apply, never a confirm.
- **D-79 · Phones get menus and pickers at the bottom; the Drawer joins.** D-36 keeps the nav in a
  Sheet. Records which build slice 2 kept (2.6).
- **D-80 · ConfirmDialog; Dialog and Sheet motion, sizes, open-edge corners.** Tiers, no transform
  on an open dialog, keyframes without a fill.
- **D-81 · `--motion-delay-tooltip` (400ms) and the Tooltip shortcut.** Rule 4. IconButton names
  itself.
- **D-82 · Static script modules.** `dist/ud-static.js`, a sibling of D-54's `ud-gallery.js`; the
  shared cores; `py/udstatic/`.
- **D-83 · Ban 9 on static pages.** A native control wearing its `ud-*` twin is allowed.
- **D-84 · D-45 extended to Base UI's scroll lock.** No property; modal menus and pickers; no
  gutter rule; the measured cost.
- Derived entries, in order: overlay edge, z-order and Kbd edge (3.1); region attributes (2.4);
  Button `data-variant` (2.3); the checker; `SelectContent` and Tooltip on the shared surface; the
  nav sheets' `aria-describedby`; static twins `ud-dialog`, `ud-sheet`, `ud-toast`, `ud-kbd`,
  `ud-copy`, `ud-checkbox`, `ud-choice-group`, `ud-product-tile`; Alert actions and tone icons
  (closes Δ-85, amends Δ-82); `static-product.html`; the imitation pages (closes Δ-91) and the
  Print link; forced colours; test hardening.

### 6.2 `CHANGELOG.md`

A new `## Unreleased: v4.1.0` above `## Unreleased: v4.0.0` (both kept, and v3.10.0), with an
intro naming round 28 and the slices, then `### Additive`, `### Fixed`, `### For GlobalVision`,
`### For Boutique`, `### For UDesign Pages` (static consumers, Shop Floor included). Each line
names its D, derived entry or W2 id. `scripts/release-utils.mjs` reads only `# Changelog` and
`## <version> (` headings, so the `Unreleased:` heading is safe; the em dash check runs on it.

### 6.3 Docs

DESIGN.md: "Overlays" (2.2 to 2.6, 3.1), the Toast and undo rules (3.6), "Dialogs and sheets"
(3.7), "Static script modules" (3.10), ban 9 (D-83), the registry and motion lists. AGENTS.md:
`render` on Base UI items. README.md: the item list. `docs/motion-contract.md`: the new delay.
`roadmap.md`: section 5's wave 2 row and section 6's Q1 and Q3 (done by the planner; slice 5
writes "Built").

---

## 7. Consumer notes for v4.1.0

**GlobalVision** (ECHELON included):

- Install `@base-ui/react` (~1.9.0); add `popover`, `menu`, `context-menu`, `combobox`, `picker`,
  `drawer`, `toaster`, `confirm-dialog`, `kbd`, `copy-button`; re-add `dialog`, `sheet`,
  `select`, `tooltip`, `alert`, `button`, `icon-button`, `choice-group` and `use-overlay`.
- `popover` overwrites the stock Radix `components/ui/popover.tsx` (14 files): move them in the
  same change. The 9 Popover plus Command comboboxes and `suggest-combobox.tsx` become `picker`
  (or `combobox` in a form), which gives every one `role="combobox"` (5 have it today); the rest
  use `popover` with `render`.
- The 24 menus in 22 files (stock `dropdown-menu`) move to `menu` one file at a time; `menu` has
  its own file name, so the stock one stays until the last. ECHELON's 7 first; drop its 7
  `data-scenario="task"` re-declarations (2.4).
- Replace the Toaster at `app/[lang]/layout.tsx:127` with the registry's. The 180 sonner calls
  keep working. Undoable changes call `toast.undo`; ECHELON's `undo-toast.tsx` and
  `undo-command.ts` go (ticks use `hold: true`, its inline modal twin is the toaster's slot).
- The local `confirm-dialog` (21 importers) and the 6 stock `alert-dialog`s move to
  `confirm-dialog` (same "await the action before closing"). Changes that can come back stop
  confirming and use the toast (D-76).
- Drop the local Tooltip provider with `delayDuration` 0; the 6 hand-styled `<kbd>` become `Kbd`.
- Before moving a combobox used on phones: the WebKit tap issue (2.6).

**Boutique:** `CopyButton`, `KeyField` and `CopyLink` on `copy-button`; `Confirm` and
`HeldDialog` on `confirm-dialog`; delete `styles/dialog.css`'s motion (the registry Dialog and
Sheet carry it, and the open dialog must keep no transform); `ColourPicker`, `SizePicker` and
`OptionPicker` keep `ChoiceGroup`'s API (re-add it).

**UDesign Pages:** copy `dist/ud-static.js` beside `dist/ud-gallery.js` and `dist/py/udstatic/`
beside the generators. The swatch picker on 144 of 147 product pages: `generate_selection.py`
writes `swatch_picker()` (radio semantics in place of `aria-pressed`), then the 165 local
`swatch` rules go, and the `product` rules that `ud-product-tile` covers. The font, filter and
gallery-view `<dialog>`s take `ud-dialog` or `ud-sheet`; the admin `.copy-tooltip` becomes
`ud-copy`; the font admin's six native checkboxes take `ud-checkbox` (D-83).

**Shop Floor** (a Claude artifact on static classes): `.toast` moves to `udStatic.toast.undo` at
8s (`UNDO_MS=3000` goes; ticks keep the 3s hold), `.cg` to `ud-choice-group`, `.confirm` to the
`ud-dialog` confirm form, `.tick` to `ud-checkbox`.

**ECHELON:** Kaleb said its UI will be rebuilt on the operations profile at the end, so v4.1.0
asks only the menus, the toast and the scenario clean-up above.

### 7.1 Migration, in order

1. Bump the tag, re-add the changed items, install `@base-ui/react`.
2. Mount the registry Toaster; move undoable changes to `toast.undo`.
3. Move confirm dialogs; drop confirms on changes that can come back.
4. Move menus (ECHELON first), then popovers and comboboxes together.
5. Static pages: `ud-static.js`, then the swatch picker, then dialogs.

---

## 8. Slices

Five slices, run one after another; each builds on the last and leaves the build and the tests
green. Each about 45 to 90 minutes for one agent; past 90, stop at the cut line, write what is left
at the top of the slice's CHANGELOG lines as "Left for the next slice:", and hand over.

Common to every slice: read sections 1.4, 2 and 6 first; after a registry edit run
`npm run build:registry`, after a token or CSS edit `npm run build`; never hand-edit `dist/` or
`public/r/`; keep each React component and its `ud-*` twin in the same change; no em dashes; LF;
run Vite on the slice's port in the background
(`npx vite --host 127.0.0.1 --port <port> --strictPort`) and stop it by PID; never touch port
3000; Playwright with `E2E_PORT=<e2e port>` and `--workers=4`; regenerate a baseline only after
reading its diff and only for an intended change, and list each with its reason; screenshots and
logs under `C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w2/<slice>/`;
no release, version bump, `history/` copy, tag, commit, push or branch switch. Shared files are
appended in order: `registry.json`, `CHANGELOG.md`, round 28, DESIGN.md, README.md, the MIRROR and
coverage lists, `tests/contrast.test.mjs`.

| Slice | Items | Port, E2E | Baselines expected to change |
|---|---|---|---|
| 1. Base UI, foundation, tokens, records | W2-01 to W2-09 | 3192, 4212 | none: the centring measures to the same box and no baselined shot opens an overlay; any diff is a bug |
| 2. Kbd, menus, pickers, the ops lists | W2-10 to W2-18 | 3193, 4213 | `ops-queue` and `ops-table`, 1440 and 375, both profiles and themes (16): filters and cells become pickers, `Kbd` |
| 3. Toast, confirm, drawer, dialog motion, tooltip | W2-19 to W2-24 | 3194, 4214 | `ops-record` (8): the "•••" button; `task` (8) only if its menu trigger changes; `ops-floor` (8) only if the report trigger changes; none else |
| 4. Static batch 2 | W2-25 to W2-32 | 3195, 4215 | `choice-group-matrix` none expected (the refactor keeps the markup; a diff is a bug) |
| 5. Alert, moved-in items, hardening, approval | W2-33 to W2-38 | 3196, 4216 | `alert-matrix` (actions, dismiss, flush, icons); pages with an Alert, icon only; `print-*` 1440 and 375 (4): the link look |

New screenshot baselines for open overlays may be added; list them as new.

Cut lines, first to move: IconButton's default tooltip (W2-23), `static-product.html` (W2-34),
KitchenSink in W2-35, the Drawer's snap points, then the Python helpers other than
`swatch_picker()` and `dialog()` (W2-31). Never cut: the wrapper rule, the undo model, the
ConfirmDialog, the WebKit issue's visibility.

---

## 9. Approval checklist (for `wave-2-approval.md`)

Kaleb opens each in light and dark and at 375px:

1. `?component=menu&quadrants=1`, `context-menu`, `picker`, `combobox`, `popover`, `kbd`: items,
   states, the bottom form at 375.
2. `?page=ops-queue&design=operations`: Status and Method filters, a row's context menu (it never
   opens the row), the peek's pickers; at 375 the bottom form.
3. `?page=ops-table&design=operations`: cell pickers; tick 3 rows, Move them, the 8s toast, wait
   for it to close, Ctrl+Z; bulk Delete asks first.
4. `?page=ops-record&design=operations`: the "•••" menu, Archive with the toast, Delete with the
   ConfirmDialog.
5. `?page=ops-floor&design=operations&viewport=mobile`: the report in the Drawer, rounded top,
   swipe; Step done with the toast.
6. The task page in French: a tick, "Annuler", the 3s bar.
7. `?component=toaster`, `confirm-dialog`, `drawer`, `dialog` (sizes, motion), `sheet`
   (corners), `tooltip` (the delay, the shortcut), `alert` (actions).
8. `examples/static-catalog.html` and `showcase/static-product.html`.
9. Login, Dashboard, Analytics and Print.
10. On an iPhone: tap an option in `?component=combobox` (2.6).

Questions to put to him there: the 400ms tooltip delay (D-81, rule 4); the 8s window as a token
(D-76); menus at the bottom on phones (D-79); Dialog's default width 480; the readings of
section 10.

---

## 10. Open questions and readings to confirm

- The WebKit tap on a combobox option at 375 (spike 13): open until a real iPhone answers.
- Radix Select and Tooltip inside the Base UI Drawer: untested until W2-22.
- Numbering: if round 27 took D-75 or later, every number here shifts (6.1).
- Planner's readings:
  - The Toaster wraps sonner (roadmap 3.1), not Base UI Toast, so GlobalVision's calls stay.
  - "Undo" on English pages, "Annuler" on French ones (words follow `<html lang>`).
  - Queue-row pickers wait for wave 3's ListRow.
  - Alert's icons become the badge tone icons now (amends Δ-82).
  - Dialog's default width 480, from 512.
  - `--overlay-border`: in operations the ring is the edge and the border is transparent.
  - The z-order values.
  - Menus, context menus and pickers modal; Popover not; no gutter rule.
  - The phone form pins the same popup to the bottom, without swipe.
  - D-76 narrows D-65 departure 8 to ticks; confirmed actions never go on the undo stack; no redo.
  - The floor's "Step done" uses the 8s toast, not the 3s hold.
  - One `dist/ud-static.js` rather than a file per module.
  - The Python helpers live here, in `py/udstatic/`.
  - "The plain-HTML copy pages" read as `showcase/static-product.html`.
  - The Base UI items and the Toaster stay out of `core` until v5.0.0.
  - The item is named `menu`, not `dropdown-menu`, so GlobalVision's stock file can stay during
    the move.
