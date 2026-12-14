# Wave 2 approval list

Status: Approved by Kaleb 2026-12-13 ("Approuve all", scope "Waves 0, 1 and 2"), as built; release waits for his go.

Question 132 (`showcase/static-product.html`, Δ-116) is not approved as built: Kaleb answered "Build
it in wave 4 (Recommended)", so it moves to wave 4 and Δ-116 stays `PROPOSED`.

Status when written: for Kaleb's review, nothing approved. Written 2026-12-13 for ECH-527 after the build of wave 2,
"Overlays" (v4.1.0), on `feat/v4-waves`, as the uncommitted working tree on top of wave 1 (`9989495`,
v4.0.0, unreleased) and wave 0 (v3.10.0, unreleased). Nothing is released, versioned, tagged, committed
or pushed. Every record is `PROPOSED` in `docs/v2/DECISIONS.md` round 28 (D-76 to D-85, Δ-108 to
Δ-141) until you approve the pages in the browser, both themes and 375px. The plan is
[`wave-2-plan.md`](wave-2-plan.md); the changelog is `CHANGELOG.md` "Unreleased: v4.1.0". Wave 1's list,
[`wave-1-approval.md`](wave-1-approval.md) (with your answers of 2026-12-12, built in v4.0.0), and wave
0's, [`wave-0-approval.md`](wave-0-approval.md), wait too. Releasing waits for your go-ahead: "v3.10.0
before v4.0.0 is fine. Releasing itself still waits for my go-ahead."

Since then, your answer "Yep remove floor" (2026-12-12, applied 2026-12-13 in round 27, Δ-142) removed
the floor density from v4.0.0. Where a line below names the floor's sizes (40px items, 48px toast
buttons, a Floor choice), read the normal operations values: 32 on a mouse, 44 on touch and under 768px.
The press screen keeps its Drawer, toast and step flow at that density, phone first (Δ-143); its lines
are in wave 1's list, "Your answers of 2026-12-12".

Numbering: round 27 took D-75 (labels), so the plan's D-75 to D-84 are D-76 to D-85 here, and derived
entries start at Δ-108.

## How to check

- Restart the dev server first (`npm run dev`, port 3000): wave 2 adds packages (`@base-ui/react`
  ~1.9.0 and `sonner`).
- Open each address in light and dark and at 375px. `&theme=dark` switches the theme, `&viewport=mobile`
  gives 375px; on a quadrants page (`&quadrants=1`) presentation and operations, light and dark, sit
  side by side. The fixture pages (`fixtures.html`) and `examples/static-catalog.html` take no viewport
  key: narrow the window to 375 (the fixtures take `&theme=dark` and `&design=presentation`).
- On the Popover, Menu, ContextMenu, Combobox and Picker pages an open overlay is drawn in a frame of
  its own that takes the whole row (Δ-140), so it shows the desk form; the 375px rows show the phone
  form.
- Contact sheets, one per group, in `C:/Users/Kaleb/WEBDEV/_review/ech527/w2/contact/` (a copy in the
  session scratchpad, `C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w2/verify/contact/`).
  The lines below name them `contact/<file>`. A before and after sheet has `9989495` (wave 1 as
  committed) at left and the working tree at right; the right side also holds your answers to wave 1
  (the show-less queue row, the Method filter, the table's product default density), which
  `wave-1-approval.md` lists. A component new in wave 2 has no before side: its sheets show the working
  tree only, and the "open" sheets show each new overlay open in operations light and dark at 1280 and
  375 and presentation light and dark at 1280. Sheets 22 and 23 show every changed component's
  workbench page at 375 (operations, light then dark), before and after; sheet 24 the new ones.
  Sheets 31 and 32 show the ops pages' new actions open (after only). The 375 shots were taken in a
  narrow desktop window, not with touch, so the toast keeps its "Ctrl Z" keycap there; on a phone it
  has none.
- Screenshots the slices took, in the session scratchpad (a reboot can clear it):
  `C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w2/slice-1/shots/` to
  `.../slice-5/shots/`, and the review fixes in `.../w2/fix/`.

## A walk-through, page by page

The plan's checklist (section 9). Each stop, then `&theme=dark` and `&viewport=mobile`.

1. Menus and pickers: items, states, the bottom form at 375.
   http://localhost:3000/?component=menu&quadrants=1 ,
   http://localhost:3000/?component=context-menu&quadrants=1 ,
   http://localhost:3000/?component=picker&quadrants=1 ,
   http://localhost:3000/?component=combobox&quadrants=1 ,
   http://localhost:3000/?component=popover&quadrants=1 and
   http://localhost:3000/?component=kbd&quadrants=1
2. Job queue: the Status and Method filters, a row's context menu (right click: it never opens the row;
   Archive, then Delete), the peek's status and owner pickers; at 375 the Filters sheet, the bottom form
   and a long press on a row (touch emulation in DevTools).
   http://localhost:3000/?page=ops-queue&design=operations and
   http://localhost:3000/?page=ops-queue&design=operations&viewport=mobile
3. Production table: the cell pickers and the Station column; tick 3 rows, Move them, see the 8s toast,
   wait for it to close, press Ctrl+Z; "More actions", then Delete asks first.
   http://localhost:3000/?page=ops-table&design=operations and
   http://localhost:3000/?page=ops-table&design=operations&viewport=mobile
4. Job record: the "•••" menu, Archive with the toast and Ctrl+Z, Delete job with the ConfirmDialog.
   http://localhost:3000/?page=ops-record&design=operations
5. Shop floor: "Report a problem" in the Drawer (rounded top, swipe down), Step done with the toast.
   http://localhost:3000/?page=ops-floor&design=operations&viewport=mobile
6. The task tool in French: tick a task, "Annuler", the 3s bar, then a "•••" menu.
   http://localhost:3000/?page=task&lang=fr and http://localhost:3000/?page=task&lang=fr&viewport=mobile
7. The other overlays: http://localhost:3000/?component=toaster&quadrants=1 ,
   http://localhost:3000/?component=confirm-dialog&quadrants=1 ,
   http://localhost:3000/?component=drawer&quadrants=1 ,
   http://localhost:3000/?component=dialog&quadrants=1 (sizes, motion),
   http://localhost:3000/?component=sheet&quadrants=1 (corners),
   http://localhost:3000/?component=tooltip&quadrants=1 (the delay, the shortcut) and
   http://localhost:3000/?component=alert&quadrants=1 (icon, actions, dismiss, flush). Toasts and
   dialogs on their own: http://localhost:3000/fixtures.html?fixture=toasts and
   http://localhost:3000/fixtures.html?fixture=dialogs (add `&design=presentation` for the wrapped
   confirm).
8. Static pages: the static catalog through the page-canvas frame,
   http://localhost:3000/?component=page-canvas&design=presentation (and `&viewport=mobile`), or the
   file `examples/static-catalog.html` itself: try Filtrer, Guide des tailles, Ajouter à la soumission
   then Annuler or Ctrl+Z, Vider la soumission and Copier le lien. The static twins:
   http://localhost:3000/?component=choice-group&quadrants=1 ,
   http://localhost:3000/?component=copy-button&quadrants=1 ,
   http://localhost:3000/?component=product-tile&quadrants=1 and
   http://localhost:3000/?component=checkbox&quadrants=1 . `showcase/static-product.html` was cut
   (section 4).
9. The pages rebuilt from registry parts and the Print link: http://localhost:3000/?page=login ,
   http://localhost:3000/?page=dashboard , http://localhost:3000/?page=analytics ,
   http://localhost:3000/?page=system and http://localhost:3000/?page=print&design=presentation (the
   "Open the PDF" link: hover, then press).
10. On an iPhone: tap an option in http://localhost:3000/?component=combobox and in
    http://localhost:3000/fixtures.html?fixture=overlay-nesting&host=dialog&widget=combobox (spike
    section 13; in WebKit's emulation it does not select).
11. Forced colours (Windows: Settings, Accessibility, Contrast themes; or Chrome DevTools, Rendering,
    "Emulate CSS media feature forced-colors: active"): the selected tab, a pressed toggle, the current
    nav item and the pagination's current page fill with the highlight colour, also while hovered or
    pressed; a dialog keeps its edge; a Picker's highlighted option has an outline.
    http://localhost:3000/?component=tabs&design=operations ,
    http://localhost:3000/?component=nav-item&design=operations ,
    http://localhost:3000/?component=pagination&design=operations ,
    http://localhost:3000/fixtures.html?fixture=dialogs&design=operations and
    http://localhost:3000/fixtures.html?fixture=overlay-nesting&host=none&widget=picker (open it, press
    the down arrow)
12. Nesting: a popover, menu, picker or context menu inside a dialog, a sheet and the Drawer.
    http://localhost:3000/fixtures.html?fixture=overlay-nesting&host=dialog&widget=menu (also
    `host=sheet`, `host=drawer`, `host=none`, and `widget=popover`, `picker`, `context-menu`,
    `combobox`, `picker-in-popover`, `select`, `tooltip`, `toast`).

## 1. Visible changes, one line each

Approve or reject each line. In brackets: the plan item, then its record.

### Overlays on Base UI

1. Popover: a box that is not a list (a short form, a preview), non-modal, 4px from its trigger, 10px
   corners, closes on Escape or a press outside. (W2-08, D-78)
   http://localhost:3000/?component=popover&quadrants=1 , sheets `contact/17-wb-new-popover-kbd.png`
   and `contact/25-open-popover-menu-context-menu.png`
2. Menu: items 32px on a mouse (44 on touch and under 768px; the floor's 40 is gone, Δ-142) with an icon, a second
   line or a shortcut keycap; checkbox and radio items; submenus; the red item last after a line; no
   accent. (W2-11, D-78) http://localhost:3000/?component=menu&quadrants=1 , sheets
   `contact/18-wb-new-menu-context-menu-1.png and -2.png` and `contact/25-open-popover-menu-context-menu.png`
3. ContextMenu: right click, Shift+F10, the menu key and a 500ms long press; it opens at the pointer
   and, closing, gives the focus back to the row. (W2-12, D-78, Δ-122)
   http://localhost:3000/?component=context-menu&quadrants=1 , same sheets
4. Combobox: a field that suggests values as you type. (W2-13, D-79)
   http://localhost:3000/?component=combobox&quadrants=1 , sheets
   `contact/19-wb-new-combobox-picker-1.png and -2.png` and `contact/26-open-combobox-picker-picker-in-popover.png`
5. Picker: a value chosen from a list with a search on top. Chip, ghost and field triggers; one choice
   or several with a count ("3 sélectionnées"); the chosen first, never reordered while open; a create
   row; a delayed spinner; a refused change goes back with a red mark. (W2-14, D-79, Δ-123)
   http://localhost:3000/?component=picker&quadrants=1 , same sheets
6. Kbd: a keycap, 20px, on the muted fill with its own edge; a Mac shows symbols, other computers words,
   in French "Ctrl", "Maj", "Entrée", "Échap". (W2-10, D-78)
   http://localhost:3000/?component=kbd&quadrants=1 , sheet `contact/17-wb-new-popover-kbd.png`
7. Below 768px the Menu, the ContextMenu and the Picker open on the bottom edge: full width, rounded top,
   a grab handle, a dimmed page, at most 70% of the screen, 44px items. (W2-15, D-80) any page above
   with `&viewport=mobile` , sheets `contact/24-wb375-new-1.png and -2.png` and the 375 shots of sheets 25 to 27
8. A popup opened inside a dialog, a sheet or the Drawer shows above it, whole, and the first Escape
   closes the popup, not the dialog; the dialog itself is centred without a shift, the same box as
   before. (W2-04, W2-05, W2-09, D-76)
   http://localhost:3000/fixtures.html?fixture=overlay-nesting&host=dialog&widget=menu , sheet
   `contact/27-open-menu-in-dialog-picker-in-drawer-tooltip.png`
9. Overlay edges: in operations light a dialog, sheet, select list or tooltip draws no border colour,
   the shadow's ring is its edge; operations dark keeps the line colour as its edge (1.75:1 on the
   dimmed page); presentation keeps its border. (W2-03, W2-05, Δ-108, Δ-141)
   http://localhost:3000/?component=dialog&design=operations , then `&theme=dark` , sheets
   `contact/12-wb-dialog-sheet-select-tooltip-1.png to -3.png` and `contact/29-open-confirm-dialog-drawer.png`
10. A select list's corners match every popup: 6 to 10px in operations, 10 to 16px in presentation.
    (W2-05, Δ-112) http://localhost:3000/?component=select&quadrants=1 , sheet
    `contact/12-wb-dialog-sheet-select-tooltip-1.png to -3.png`

### The ops pages

11. Job queue: the Status and Method filters are chip pickers with a count (several choices, nothing
    chosen shows every job); below 1024px they sit in the Filters sheet as field pickers; the shortcut
    hint uses keycaps; the peek's status and owner are ghost pickers that apply at once and write the
    activity line. (W2-17, Δ-120) http://localhost:3000/?page=ops-queue&design=operations , sheets
    `contact/01-ops-queue-1280.png`, `contact/05-ops-pages-375-light.png` and
    `contact/06-ops-pages-375-dark.png`
12. Job queue: a row's context menu (Open, Move to, Assign to, Copy link, Archive, then Delete after a
    line) never opens the row; at 375 a long press opens it. Escape closes an open picker before the
    peek. (W2-24, D-78, Δ-141) http://localhost:3000/?page=ops-queue&design=operations , right click a
    row; `&viewport=mobile` , long press; sheets `contact/31-ops-actions-1280.png` and
    `contact/32-ops-actions-375.png`
13. Production table: a new Station column and the Status cells are chip pickers with no box of their
    own (the status tag stays the one box), their chevron shown on hover; a row's context menu names
    the count on a ticked row ("Move 3 jobs to"); the bulk bar's Move and Assign are pickers that apply
    at once, Archive and Delete behind "More actions"; the old bulk side sheet is gone. (W2-18, W2-24,
    Δ-120, Δ-127) http://localhost:3000/?page=ops-table&design=operations , sheets
    `contact/03-ops-table-1280.png` and `contact/31-ops-actions-1280.png` (bulk Move, then its toast)
14. Job record: a "•••" menu in the header: Move to, Assign to, Copy link ("Link copied"), Archive (the
    toast and Ctrl+Z), then Delete job (a confirm). (W2-24, D-78, D-81)
    http://localhost:3000/?page=ops-record&design=operations , sheets `contact/02-ops-record-1280.png`
    and `contact/31-ops-actions-1280.png` (the menu, then the confirm)
15. Shop floor: "Report a problem" opens in the Drawer; "Step done" applies at once with the 8s toast,
    in place of the success notice; the toast's Undo and Close are 48px, as the floor's buttons (44px since
    Δ-142). (W2-24,
    Δ-128, Δ-141) http://localhost:3000/?page=ops-floor&design=operations&viewport=mobile , sheets
    `contact/04-ops-floor-1280.png`, `contact/05-ops-pages-375-light.png` and
    `contact/32-ops-actions-375.png` (the Drawer, then the step toast)
16. Task tool: its menus are the registry Menu; a tick shows the hold toast with its 3s bar and
    "Annuler"; menus and the toast keep the tool's 6px corner; the page takes `?lang=fr`. (W2-24,
    Δ-131, Δ-141) http://localhost:3000/?page=task&lang=fr , sheets `contact/07-task.png`,
    `contact/28-open-toast-undo-toast-hold.png`, and the French tick toast in
    `contact/31-ops-actions-1280.png` and `contact/32-ops-actions-375.png`

### Toasts, confirms, dialogs

17. Toaster: bottom right, 340 wide, at most 3; the tone's icon (badge B's), the title, one ghost
    action "Annuler" with a "Ctrl Z" keycap on a mouse, a close; never the accent; an undo stays 8s,
    a notice 5s, an error until closed; the time waits while the pointer or the focus is on it. (W2-19,
    D-77, Δ-126) http://localhost:3000/?component=toaster&quadrants=1 and
    http://localhost:3000/fixtures.html?fixture=toasts , sheets
    `contact/20-wb-new-toaster-confirm-dialog-drawer-1.png and -2.png` and `contact/28-open-toast-undo-toast-hold.png`
18. Ctrl+Z (Cmd+Z on a Mac) undoes the last change after its toast closed too, never inside a field;
    an undo says "Annulé", a failed one "Impossible d'annuler" in a toast that stays; no redo. (W2-19,
    D-77) the toasts fixture: Archiver, wait 8s, Ctrl+Z
19. ConfirmDialog: a statement title ("Supprimer 3 commandes") that the red confirm repeats, Cancel
    focused, no close by a press outside; it holds while the action runs and stays open with the error
    when it is refused. (W2-20, D-81, Δ-130) http://localhost:3000/?component=confirm-dialog&quadrants=1 ,
    sheets `contact/20-wb-new-toaster-confirm-dialog-drawer-1.png and -2.png` and
    `contact/29-open-confirm-dialog-drawer.png`
20. Dialog sizes sm 320, md 480 (the default, was 512), lg 640; a dialog fades and grows from 98% as it
    opens and leaves faster. (W2-21, D-81, Δ-125) http://localhost:3000/?component=dialog&quadrants=1 ,
    sheets `contact/12-wb-dialog-sheet-select-tooltip-1.png to -3.png` and
    `contact/30-open-drawer-snap-dialog-md-sheet-bottom.png`
21. A sheet slides from its edge; a bottom or top sheet rounds its open edge (the floor's sheet was
    square). (W2-21, D-81) http://localhost:3000/?component=sheet&quadrants=1 , same sheets
22. A dialog's buttons wrap instead of cutting off a long confirm in presentation. (W2-21, Δ-133)
    http://localhost:3000/fixtures.html?fixture=dialogs&design=presentation , "Supprimer"
23. Drawer: from the bottom only, swipe down to close, can rest half open (snap points), keeps a field
    above the phone keyboard, rounded top, a grab handle. (W2-22, D-80, Δ-129)
    http://localhost:3000/?component=drawer&quadrants=1 , sheets
    `contact/29-open-confirm-dialog-drawer.png` and `contact/30-open-drawer-snap-dialog-md-sheet-bottom.png`
24. Tooltip: opens after 400ms on hover, at once on keyboard focus, never on touch; a shortcut shows as
    keycaps after the label. (W2-23, D-82) http://localhost:3000/?component=tooltip&quadrants=1 , sheet
    `contact/27-open-menu-in-dialog-picker-in-drawer-tooltip.png`
25. IconButton shows its label in a tooltip on hover and keyboard focus, never on a click, a tap or when
    disabled. (W2-23's cut line, built in slice 5; D-82, Δ-141) http://localhost:3000/?page=system ,
    hover "Add a row" , sheet `contact/14-wb-button-icon-button-1.png and -2.png`

### Static batch 2

26. One script, `dist/ud-static.js` (58 KB, 15.9 KB gzip), with `ud-dialog`, `ud-sheet` and the confirm
    on a native `<dialog>`. (W2-25, W2-26, D-83, Δ-114, Δ-135)
    http://localhost:3000/?component=page-canvas&design=presentation , "Guide des tailles", "Filtrer",
    "Vider la soumission"
27. `ud-toast` with "Annuler" for 8s and Ctrl+Z after, on the same undo stack as the React Toaster.
    (W2-27, D-83) same address, "Ajouter à la soumission"
28. The static ChoiceGroup, `ud-choice-group` (buttons, colour swatches, rows), on the core the React
    ChoiceGroup now shares. (W2-28, Δ-114) http://localhost:3000/?component=choice-group&quadrants=1 ,
    sheet `contact/15-wb-checkbox-choice-group.png`
29. `ud-product-tile`: a product in a grid (photo, name, one line), a static pattern with no React
    component. (W2-28, Δ-134) http://localhost:3000/?component=product-tile&quadrants=1 , sheet
    `contact/21-wb-new-copy-button-product-tile.png`
30. CopyButton and `ud-copy`: "Copié" with a check until the focus leaves, said once to a screen
    reader; "Copie impossible" and the text selected when the browser refuses. (W2-29, Δ-136)
    http://localhost:3000/?component=copy-button&quadrants=1 , same sheet
31. `ud-checkbox`, a native checkbox drawn as Checkbox; DESIGN.md ban 9 allows a native control wearing
    its `ud-*` twin on a static page. (W2-30, D-84)
    http://localhost:3000/?component=checkbox&quadrants=1 , static rows, sheet
    `contact/15-wb-checkbox-choice-group.png`
32. The static catalog shows every batch 2 part: a filter sheet, product tiles, swatches, sizes, a size
    guide, the add with "Annuler", a red confirm, a copy button. (W2-32, Δ-139)
    http://localhost:3000/?component=page-canvas&design=presentation , then `&theme=dark` and
    `&viewport=mobile`

### Alert, pages, forced colours

33. Alert: an optional tone icon (badge B's, one per tone everywhere), actions, a "Fermer" close in the
    corner, a flush form. (W2-33, Δ-115) http://localhost:3000/?component=alert&quadrants=1 , sheet
    `contact/13-wb-alert-1.png and -2.png`
34. Login, Dashboard, Analytics and the System page are built from registry parts; no page is marked an
    imitation. (W2-35, Δ-117) http://localhost:3000/?page=login , `?page=dashboard`,
    `?page=analytics`, `?page=system` , sheets `contact/08-login.png`, `contact/09-dashboard.png` and
    `contact/10-analytics.png`
35. Print's "Open the PDF" has the link look: underlined, thicker on hover, a fill on press. (W2-35,
    Δ-117) http://localhost:3000/?page=print&design=presentation , sheet `contact/11-print.png`
36. Forced colours: the selected tab, a pressed toggle, the current nav item and the pagination's current
    page fill with the highlight colour; every Button draws an edge; the highlighted Picker option draws
    an outline. (W2-36, Δ-118, Δ-141) walk-through stop 11
37. On the overlay workbench pages an open overlay's frame takes the whole row, at 768px or more, so it
    shows the desk form. (Δ-140) http://localhost:3000/?component=menu , sheets 17 to 19

### After the review (Δ-141)

38. Operations dark: a dialog and a picker opened in it have a visible edge again.
    http://localhost:3000/?page=ops-record&design=operations&theme=dark , "•••", "Delete job" , sheet
    `contact/31-ops-actions-1280.png` (Record: Delete job asks first, dark)
39. The task tool's menus and its tick toast are 6px (D-65 departure 1), not 10 or 16.
    http://localhost:3000/?page=task&design=operations and `&design=presentation`
40. The floor's step toast has 48px Undo and Close on a phone (line 15). (44px since Δ-142.)
41. A long press on a queue row opens that row's menu at 375 (line 12).
42. Picking the value already chosen shows no toast.
    http://localhost:3000/?page=ops-table&design=operations , pick a row's station twice
43. A right click on an open menu stays in it: the browser's own menu no longer draws on top.
    http://localhost:3000/?page=ops-queue&design=operations , right click a row, then right click the
    open menu
44. "Succès : Annulé" in French on the task tool, never "Success : Annulé".
    http://localhost:3000/?page=task&lang=fr , tick, then "Annuler"
45. A `TooltipProvider`'s delay reaches its tooltips again (a GlobalVision fix; nothing to see in the
    showcase).

### No change on screen (approve as a batch)

46. `use-overlay` (popups portal into their dialog, copy its scenario and density, take the first
    Escape; D-76, Δ-109); Button's `data-variant` and `data-size` (Δ-110); the checker reads Base UI
    (Δ-111); no dangling `aria-describedby` on the nav sheets (Δ-113); a popup stops its own presses, so
    a menu in a row never opens the row (Δ-121); the Python helpers (Δ-137); the nesting checks and the
    test hardening (Δ-124, Δ-132, Δ-119); the scroll lock measured (D-85); the z-order tokens (Δ-108);
    the consumer notes in the CHANGELOG (Δ-141).

## 2. Defaults taken without asking

Answer yes or no. A no reverts that default only.

### The lead's readings of your answers

47. "Look first, then Base UI (Recommended)": new menus, pickers and the Drawer on Base UI in v4.1.0,
    while Dialog, Sheet, Select and Tooltip stay on Radix until v5.0.0? (D-76)
48. "Apply now, 8s Annuler toast (Recommended)": status, owner, due date, method, a move and an archive
    apply at once with the toast; a delete, an invoice or money confirms first and never goes on the
    undo stack; no redo? (D-77)
49. "Title opens, controls work (Recommended)": every menu and picker built now works inside a row
    without opening it, ahead of wave 3's ListRow? (Δ-121)
50. Long presentation pages keep modal menus until you answer question 119? (D-85)

### The planner's readings

51. The Toaster wraps sonner, not Base UI's toast, so GlobalVision's 180 calls stay as they are?
52. "Undo" on English pages and "Annuler" on French ones: the words follow the page's language?
53. Alert's icons become the badge tone icons, so a tone has one icon on a badge, a toast and an alert?
    (amends Δ-82)
54. The overlay edge: in operations light the shadow's ring is the edge and the border transparent?
    (Δ-108)
55. The stacking order: sticky 10, toast 40, modal 50, popover 60, tooltip 70? (Δ-108)
56. Menus, context menus and pickers modal; Popover and Combobox not; no page-wide gutter rule? (D-85)
57. The phone form pins the same popup to the bottom edge, with no swipe (the Drawer has the swipe)?
    (D-80)
58. The floor's "Step done" uses the 8s toast, not the task tick's 3s hold? (Δ-128)
59. One `dist/ud-static.js` rather than a file per part, and the Python helpers in this repository? (D-83)
60. "The plain-HTML copy pages" read as `showcase/static-product.html` (cut, section 4)? (Δ-116)
61. The Base UI items and the Toaster stay out of `core` until v5.0.0? (D-76)
62. The item is named `menu`, not `dropdown-menu`, so GlobalVision's stock file can stay during its move?
63. Queue rows hold no picker until wave 3's ListRow (a row is a button and a picker cannot sit in it)?

### Slice 1 (foundation)

64. The overlay tokens sit in the `hook` family, and the two holds in a new `motion.hold` group? (Δ-108)
65. `data-density-default` is copied onto a popup with the scenario and the density? (Δ-109)
66. A dialog Base UI owns (the Drawer) is told apart by its portal, so popups inside it are not pulled
    into a Radix host?
67. No `PopoverClose` part; the popup's focus outline is a transparent 2px line (outline-none is
    banned)?
68. The nesting checks run from one spec per browser engine (Playwright cannot set the engine inside a
    group)? (D-76)
69. The cost is measured with a Vite library build, since esbuild is not installed: +77.6 KB gzip for
    Menu, Combobox and Popover, +87.5 with the Toaster (the spike had +73.7)? (D-76)

### Slice 2 (menus and pickers)

70. The table's Station column stands for the owner (the table has no owner column), "None" when
    unassigned? (Δ-120)
71. Cell pickers draw no border, so the status tag stays the one box; their chevron shows only on the
    row's hover, focus, while open and on touch? (Δ-120)
72. The bulk pickers read "Move" and "Assign" (to fit at 375); after a pick they clear the ticks and
    focus the bar; a value only some ticked rows share shows as mixed? (Δ-120)
73. One context menu for the whole table: heading and group rows keep the browser's menu, a ticked row
    acts on every ticked row, Copy link only for a single row? (Δ-120)
74. The peek's owner list comes from the jobs' assignees, and a change writes an activity line ("gave it
    to Samuel")? (Δ-120)
75. The queue filters say "All statuses" and "All methods" when nothing is chosen?
76. On a touch screen a Picker focuses its list, not its search, so the keyboard stays down? (Δ-123)
77. A Picker's announcement region exists only while a change saves, so a table of pickers holds no idle
    ones? (Δ-123)
78. After a 500ms long press, lifting the finger does not press the item under it? (Δ-122)
79. Escape closes an open Picker before the peek?
80. The keycaps of the queue's shortcut hint are hidden from screen readers, with words beside them?

### Slice 3 (toasts, confirms, dialogs)

81. The toasts also wait while the focus is in them or the tab is hidden; their buttons wrap under the
    title in larger type? (Δ-126)
82. The table's bulk bar no longer repeats the change, since the toast says it; Archive and Delete sit
    behind "More actions"? (Δ-127)
83. The floor's step toast replaces its success notice; the problem report keeps its warning? (Δ-128)
84. Popups inside the Drawer go to the page's body, not into the drawer, so its focus trap holds?
    (Δ-129)
85. A confirm opened from a menu gives the focus to the neighbouring row, the row's checkbox, the bar's
    button or the "•••" button? (Δ-130)
86. The task page takes `?lang=fr`, and a new `--toaster-inset-bottom` lifts the toasts above a bottom
    tab bar? (Δ-131)
87. While a menu or a picker is open it keeps its keys, so Ctrl+Z waits until it closes? (D-77; see
    question 120)
88. Test-only: components get 20s, the workbench walk 600s, a closing host 5s; in Firefox and WebKit a
    late right-click release is retried by Shift+F10 and noted? (Δ-132)

### Slice 4 (static batch 2)

89. Static choices are named through `aria-label`, with "indisponible" added to one that cannot be had?
90. The toast's tone icon is badge B's on static pages too?
91. A static dialog's toast slot is made when it mounts, as its last child? (Δ-135)
92. No `udStatic.confirm` function: the confirm is a form plus the `ud-confirm` event? (D-83)
93. The product tile has no script and no React component (Pressable plus Card)? (Δ-134)
94. Copy: the static button swaps its words; both reset when the pointer leaves while the button has no
    focus (Safari gives no blur); no icon-only static copy? (Δ-136)
95. `ud-checkbox` is a native checkbox with its look drawn on top? (D-84)
96. The Kbd words are copied into the static script, with a test that keeps both tables equal?
97. The static catalog gains "Personnaliser" and "Partager" sections, and its bands alternate again?
    (Δ-139)
98. A chosen static swatch hovers and presses like React's; a disabled choice never presses?
99. The toast's countdown bar is hidden under reduced motion?

### Slice 5 (alert, pages, forced colours, hardening)

100. The tone icon on an Alert is opt-in (`icon`), so an alert written without one is unchanged? (Δ-115)
101. On a tone's tint the alert's actions use their own steps, because the neutral hover is 1.00:1 on
     the light danger tint? (Δ-115)
102. When the alert's close had the focus and the alert goes, the focus moves to the next control?
     (Δ-115)
103. Dashboard: late orders are a metric whose rise reads in the negative tone; the table is named "Work
     order table"? (Δ-117)
104. Forced colours: the highlight fill wins over hover and press; a disabled selected tab is underlined
     instead? (Δ-118)
105. The menu frames inside a dialog and a sheet on the workbench grow to 44rem and 40rem, so the open
     menu fits? (Δ-140)

### After the review (Δ-141)

106. In the task tool the toast's corner reads 6px from a fallback (its box sits outside the task
     region), and a Picker or Combobox popup there takes 6px too, not only the menus? (Δ-141)
107. A right click on an open menu also stops there, so a row's context menu under it does not open
     too? (Δ-141)
108. A toast fired with `from` copies that region's density and scenario, and so does the "Annulé"
     toast after it, on React and static pages alike? (Δ-141)

### Your answers to wave 1 (v4.0.0, round 27), built while wave 2 was built

`wave-1-approval.md` lists what your answers of 2026-12-12 changed; these are the defaults taken while
building them. They show on the right side of sheets 01, 03, 05 and 06.

109. A product's own default density is a `data-density-default` attribute (on `<html>`, or on one
     dense screen's element), not a change to `data-density`, and a person's choice always wins?
     (Δ-106)
110. The Appearance hook stores "auto" until the person chooses, and "Automatique" shows in the
     Appearance section only when a product names compact screens? (Δ-106)
111. The showcase's Density control: Product default (nothing chosen), Standard (a chosen 44px),
     Compact, Floor? (Δ-106; Floor withdrawn, Δ-142)
112. "Overdue" in the warning tone with its icon; "Due today" stays plain grey text? (D-75)
113. The job code leaves the queue row and stays in the peek, the record and the table? (D-75)
114. Payment is a fact, so it is plain text on the record, not a box? (D-75)
115. The production table's "Late" becomes "Overdue", as in the queue? (D-75)
116. Below 1024px both queue filters move into a "Filters" sheet, the phone included? (Δ-107)
117. Queue rows are one line from a 40rem pane; on a narrow one the owner wraps under the status and
     the date? (D-75)
118. The label standard is a D (D-75), not a derived entry? (D-75)

## 3. Questions for you

Each with its options; "as built" marks what the pages show today.

119. **Modal menus on long presentation pages.** Opening a menu there takes up to 16.6ms to lock the
     scroll (a frame is 16ms). (a) Keep them modal, as built: the closing press never lands on the
     page. (b) Non-modal on presentation pages: no restyle, but the closing press reaches what is under
     it. (D-85)
120. **Ctrl+Z while a menu is open.** (a) It waits until the menu or picker closes, as built. (b) It
     undoes even with a menu open. (D-77)
121. **A picker with few options.** (a) Always show the search on top, as built. (b) Hide the search
     when it holds 8 options or fewer. (D-79)
122. **The keycaps in the undo toast.** "Annuler" carries a "Ctrl Z" keycap on a mouse, so a long title
     ("Moved 3 jobs to On hold") wraps to two lines at 340px. (a) Keep the keycaps, as built. (b) Drop
     them so the title fits on one line. (D-77)
123. **A disabled menu item's reason line.** (a) Readable grey, darker than the greyed label, as built.
     (b) The same grey as the label. (D-78)
124. **Ctrl+Z after a task tick's 3s hold has passed** (the change was sent; D-77 says nothing yet).
     (a) Ctrl+Z reopens the task and sends the reversal, as for any other change: the registry keeps
     the entry on its undo stack today, but the showcase's task tool only reopens the task on the page.
     (b) Ctrl+Z does nothing once the hold is over. (D-77)
125. **The dark backdrop.** In operations dark the modal backdrop is ink #1b1b1b, lighter than the page
     #11100e, so opening a modal lightens the page. (a) Keep it, as built. (b) Make the dark backdrop
     black. This predates wave 2.
126. **The tooltip delay.** (a) 400ms, as a new motion token `--motion-delay-tooltip`, as built (rule 4:
     a new intent needs you). (b) Another value. (D-82)
127. **The undo window as tokens.** (a) `--undo-window` 8s, and `--toast-duration` 5s for other toasts,
     as built. (b) Other values. (D-77)
128. **Menus and pickers on the bottom edge below 768px.** (a) Yes, as built. (b) Anchored to the
     trigger, as on a desk. (D-80)
129. **Dialog's default width.** (a) 480, as built (was 512). (b) Back to 512. (Δ-125)
130. **IconButton's tooltip.** (a) On by default, `tooltip={false}` turns it off, as built. (b) Off by
     default, `tooltip` turns it on. (D-82)
131. **The dark field border on the selected fill** (#382f25) is 2.71:1. (a) Keep #7c705e, as built.
     (b) Move to #847764, 3.00:1. (Δ-63, from your wave 1 answers)
132. **`showcase/static-product.html`** was cut. (a) Build it in wave 3. (b) Keep the static catalog as
     the reference, as today. (Δ-116) **Moved to wave 4:** Kaleb, 2026-12-13, "Build it in wave 4
     (Recommended)"; not approved as built.

## 4. Held items, later items and open issues

### Held, not built

- `showcase/static-product.html` (W2-34, Δ-116): cut at slice 5's first cut line. The static catalog
  shows every batch 2 part and is checked in three engines (question 132). Moved to wave 4 (Kaleb,
  2026-12-13).

### Later (from the review, not built here)

- Wave 3 hardening: toasts already on screen move into an opened ConfirmDialog's slot and its Tab order
  (the designed D-77 behaviour); move only toasts that offer Undo.
- Wave 3 ListRow keyboard: Shift+F10 focuses the menu, not its first item (Base UI treats the key's
  `contextmenu` as a mouse open); with it, the idea of marking the row while its menu is open.
- Wave 3 showcase pass: the showcase body uses `--font-display`, so registry popups take the page's font
  there (in HEAD before wave 2).
- Wave 3 lists: "Responsive collection", "Tooltip surface" and the tinted client label on Dashboard and
  Analytics (in HEAD before wave 2).

### Open issues

1. **WebKit at 375: a tap on a Combobox or Picker option does not select** (`base-ui-spike.md` section
   13). A named `test.fixme` for the Combobox, the Picker and the Picker in a Popover; a real iPhone
   decides (walk-through stop 10). The CHANGELOG tells GlobalVision not to move a phone combobox before.
2. **Firefox touch emulation: a tap on the Picker's backdrop does not close it.** Chromium and WebKit
   close it, and the Menu's backdrop closes in Firefox. A named `test.fixme`; a real Firefox for
   Android decides.
3. **Measured in Chromium only:** the touch drag that scrolls a popup at 375, the long press (through
   the DevTools protocol), the copy (clipboard permission), the `ud-checkbox` drawing and forced
   colours (by emulation, not a real Windows contrast theme, Firefox or WebKit).
4. **Load-timing flakes at 4 workers on this machine:** screenshot stability timeouts on the matrices,
   a late right-click release in Firefox and WebKit, a popup or host still closing at its timeout, the
   picker frames' axe test, a combobox in a dialog in Firefox at 375. See "Final test count" for this
   run's.
5. **`@starting-style` needs Safari 17.5 or later;** older browsers open the static dialog without
   motion. The toast fallback without popovers is tested in jsdom only.
6. **`dist/ud-static.js` is not minified** (58 KB, 15.9 KB gzip), as the plan asked.
7. **French task tool at 375:** "Aujourd'hui" overlaps the Moi / Jules / Tout le monde control (D-65's
   layout, now visible with `?lang=fr`). In the 375 workbench frame the task toast covers the tool's
   bottom bar, since that bar is not at the frame's bottom; on the real page it sits above it.
8. **The hold toast's corner** reads the 6px fallback, not the token, unless a product puts
   `data-scenario="task"` on `<body>` or `<html>`.
9. **Tablet queue rows** between 768 and 900px are 70 to 114px tall; wave 3's ListRow should settle it.
10. **Shop Floor:** its `.tick` moving to the native `ud-checkbox` changes its markup; its large
    `.vcheck` tile has no static twin yet.
11. **Archived proposals still key `[data-slot="button"]`;** left as they are.
12. **Tokens with no reader:** `--z-sticky` (the table header stacks at `z-index: 1` in its own box).

### Release order

v3.10.0, then v4.0.0, then v4.1.0, each on your go-ahead. Nothing is committed or tagged.

## Screenshot baselines regenerated in this wave

Each was regenerated only after reading its diff; nothing else moved.

| Slice | Baselines | Reason |
| --- | --- | --- |
| 1 | none | |
| 2 | `ops-queue-1440`, presentation and operations, light and dark (4) | the Status and Method chips replace the selects, the hint shows keycaps, the peek's status and owner are ghost Pickers |
| 2 | `ops-table-1440`, the same 4 | the new Station column narrows the others |
| 3 | `ops-record-1440`, the same 4 | the "•••" button; Send quote moves left |
| 3 | `ops-record-375`, the same 4 | the "•••" button |
| 4 | `choice-group-matrix` (workbench-controls) | the 9 static rows per quadrant |
| 4 | `checkbox-matrix` (workbench-controls) | the 3 static rows per quadrant |
| 5 | `alert-matrix` (workbench-controls) | the layouts icon, actions, dismiss and flush; the text rows unchanged |
| 5 | `icon-button-matrix` (workbench-controls) | the tooltip rule line above the grid moves it by a fraction of a pixel: 379 corner pixels re-antialias by 1 or 2 colour levels, nothing visible |
| 5 | `print-1440` and `print-375`, operations and presentation light (4) | "Open the PDF" is underlined in the link colour |
| 5 | `print-printed`, operations and presentation light (2) | the same link in the printed page |
| Review fixes | none | |
| Final check | none | the full suite ran twice with no screenshot failure |

Before wave 2, your answers to wave 1 (v4.0.0) regenerated 20 page baselines; `wave-1-approval.md`
lists them.

## Final test count

Run by the verify agent on 2026-12-13, on the working tree as it stands (ports 3201, 3202 and 4218;
port 3000 untouched). Logs:
`C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w2/verify/logs/`.

| Command | Result |
| --- | --- |
| `npm run build`, `npm run build:registry` | exit 0 |
| `npm test` | exit 0: contracts 260 tests, 258 pass, 2 skipped, 0 fail; registry contract passes for 51 items; vitest 19 files, 341 pass |
| `npm run typecheck:registry`, `npx tsc --noEmit -p .` | exit 0 |
| `npm run build-showcase` | exit 0 |
| `node bin/udesign-check.mjs showcase/src` | 0 findings in 97 files |
| `npx vitest run` | 19 files, 341 pass |
| `node scripts/lint-design.mjs` | 0 errors, 0 warnings |
| `node --test tests/contrast.test.mjs` | 103 of 103 |
| `E2E_PORT=4218 E2E_WORKERS=4 npm run validate` | every step passed up to the browser tests; Playwright 1030 tests: 1013 passed, **6 failed**, 11 skipped (41.5 min) |
| Full Playwright run 1, `--workers=4` | 1030 tests: 1018 passed, **1 failed**, 11 skipped (31.1 min) |
| Full Playwright run 2, `--workers=4`, after the two test fixes below | 1030 tests: **1019 passed, 0 failed**, 11 skipped (28.4 min) |

The 11 skipped: 7 WebKit taps at 375 (open issue 1), 3 Firefox backdrop taps at 375 (open issue 2),
all named `test.fixme`, and one showcase check that was already skipped before wave 2 (a proposal's
link order).

What failed, and what it was:

- Validate, 4 of the 6, passed when run alone and in run 2, so they are load flakes, reported here,
  not hidden: the Toaster's "every timer waits while the focus is in the toasts" (the toast did not
  show within 5s), `print at 375px, presentation-light` (`net::ERR_NO_BUFFER_SPACE`, Windows out of
  socket buffers), `press.spec` "table, presentation-dark" (passed its 300s limit), and Firefox at 375
  "picker inside a sheet" axe (a `color-contrast` finding, most likely read while the popup faded in).
- Validate, the other 2: WebKit at 1280 "popover inside a drawer" check 1 and Chromium at 375 "menu
  inside a drawer" check 1, a race in the check, not in the Drawer. At the host's last control Tab lands on Base
  UI's focus guard, which moves the focus to the first control on the next animation frame; the check
  read the focus in the same frame and pressed Tab again, so the focus left the page. Alone it failed
  7 of 20 in WebKit and 4 of 10 in Chromium; with two frames between the presses it wrapped 20 of 20
  in both. Fixed in `tests/e2e/overlay-nesting.ts` (check 1 polls the focus after each Tab); then 390
  of 390 (every check 1 in a dialog, sheet and drawer, three engines, two sizes, five times each).
- Run 1, `static-batch2` Chromium "Toast: ... Annuler undoes it": two toasts had the same title,
  because the undone one stays in the page for `--motion-duration-fast` while it leaves and under load
  the second add came first. 24 of 24 alone. Fixed in `tests/e2e/static-batch2.ts` (it waits for the
  undone toast to leave). Both fixes are written into Δ-132.
- No baseline failed and none was regenerated in this check.
