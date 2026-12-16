# Wave 3 approval list

**Approved, 2026-12-14:** Kaleb reviewed this list. On the row check he wrote: "the checkboxes  deefault
dont appear. they use horizontal space and really breaks the view on hthe mobile ops queue for example so
we need to fix so long click to select then checkboxes appear i guess and when checkboxes appear dont full
break the viewe like now its all seperate using too much vertical rest is fine". Every round 29 record in
`docs/v2/DECISIONS.md` is now `APPROVED`, as built, but D-86, D-87, D-88 and Δ-160, which stay `PROPOSED`:
the row check changed in wave 4 (W4-34, which wave 4 slice 2's brief called W4-17; Δ-215 in round 30),
hidden at rest with a long press on touch. Δ-155 (Steps and Disclosure, built in wave 4 as Δ-208) and the
items left for later (W3-15, W3-36, W3-38) stay open too, and so do the wave 2 open-issue fixes Δ-182 to
Δ-191. Releasing v4.2.0 still waits for his go-ahead. The list below is kept as it was reviewed.

Status when written: for Kaleb's review, nothing approved. Written 2026-12-14 for ECH-527 after the build and the
verify run of wave 3, "Lists and tables" (v4.2.0), on `feat/v4-waves`: the remaining wave 1 answers and
slice 1 are committed there (`265889b`), slices 2 to 4 too (the merge `348d4ca`); slice 5 and the
review fixes are the uncommitted working tree on top. Wave 2 (v4.1.0, `4a8cd33`), wave 1 (v4.0.0) and
wave 0 (v3.10.0) are unreleased below it. Nothing is released, versioned, tagged or pushed. Every record
is `PROPOSED` in `docs/v2/DECISIONS.md` round 29 (D-86 to D-95, Δ-147 to Δ-181) until you approve the
pages in the browser, both themes and 375px. The plan is [`wave-3-plan.md`](wave-3-plan.md); the
changelog is `CHANGELOG.md` "Unreleased: v4.2.0". Waves 2, 1 and 0 have their own lists,
[`wave-2-approval.md`](wave-2-approval.md), [`wave-1-approval.md`](wave-1-approval.md) and
[`wave-0-approval.md`](wave-0-approval.md). Releasing waits for your go-ahead: "v3.10.0 before v4.0.0
is fine. Releasing itself still waits for my go-ahead."

Your answers this wave builds, each still waiting for your look in the browser: rows (Q2), "Title opens,
controls work (Recommended)"; labels, "E. Show less (Recommended)"; undo, "Apply now, 8s Annuler toast
(Recommended)"; phone pagination, "Previous, Page 5 of 12, Next (Recommended)"; row lines, "Lists none,
tables light (Recommended)"; cards, "No border ever, tone in content (Recommended)"; controls, "32
everywhere on a mouse (Recommended)"; badges, "A and B".

Your remaining answers of 2026-12-12 were applied to v4.0.0 at the start of this wave (round 27, Δ-142
to Δ-146): "Yep remove floor", Shop Floor at regular density ("operations keep regular density but its
for mobile so take that in context"), the new Appearance setting for GlobalVision, the static phone
pagination and the metric's hidden word. Their lines are in `wave-1-approval.md`, "Your answers of
2026-12-12"; sheets 05 and 13 below show them too.

Numbering: round 28 ends at D-85, so the plan's D-86 to D-95 keep their numbers, and derived entries
start at Δ-147 (round 27 took Δ-142 to Δ-146). Slices 2, 3 and 4 were built at once, each from Δ-161:
the merge kept slice 2's Δ-161 to Δ-167, moved slice 3's to Δ-168 to Δ-171 and slice 4's to Δ-172, and
added its own Δ-173. Slice 5 took Δ-174 to Δ-178 and the review fixes Δ-179 to Δ-181. The next free
number is Δ-182.

## How to check

- Restart the dev server first (`npm run dev`, port 3000): wave 3 adds `@tanstack/react-table` and
  `@tanstack/react-virtual`.
- Open each address in light and dark and at 375px. `&theme=dark` switches the theme. The Inline view
  follows the window's width, so a phone link uses `&viewport=mobile&frame=1` (a 375 frame); without
  `&frame=1` the 375 box keeps the window's width rules. On a quadrants page (`&quadrants=1`)
  presentation and operations, light and dark, sit side by side.
- The phone frame is an iframe: click inside the page before pressing a key (J, Ctrl+K).
- The static catalog is rendered by the page-canvas page (`/examples/static-catalog.html` on port 3000
  serves the showcase itself): http://localhost:3000/?component=page-canvas&design=presentation , with
  `&theme=dark`, and at 375 with `&viewport=mobile&frame=1`.
- Contact sheets, one per group, in `C:/Users/Kaleb/WEBDEV/_review/ech527/w3/contact/` (a copy in the
  session scratchpad, `C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w3/verify/contact/`).
  The lines below name them `contact/<file>`. A before and after sheet has `4a8cd33` (wave 2 as
  committed) at left and the working tree at right; the right side also holds the remaining wave 1
  answers (no floor density, Shop Floor at regular density, the metric's hidden word). A component new
  in wave 3 has no before side: its sheets show the working tree only. Sheets 20 and 21 hold the
  changed workbench pages at 375 (operations, light then dark), 22 the new ones. Sheets 23 to 28 show the new
  parts in use on the ops pages (after only). The 375 shots were taken in a 375 window with a mouse, not
  with touch, so the toasts keep their "Ctrl Z" keycap there and the touch sizes of a tablet (the
  table's 44 rows at 1024) do not show; on a phone the toast has no keycap.
- Screenshots the slices took, in the session scratchpad (a reboot can clear it):
  `C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w3/w3-s1/` to
  `.../w3/w3-s5/shots/`, the merge's in `.../w3/merge/shots/`, the review's in `.../w3/review-use/` and
  `.../w3/skeptic/`, and the fixes' in `.../w3/fix/`.

## A walk-through, page by page

The plan's checklist (section 9). Each stop, then `&theme=dark` and `&viewport=mobile&frame=1`.

1. The parts, one page each:
   http://localhost:3000/?component=list-row&quadrants=1 ,
   http://localhost:3000/?component=bulk-bar&quadrants=1 ,
   http://localhost:3000/?component=data-table&quadrants=1 ,
   http://localhost:3000/?component=filter-chip&quadrants=1 ,
   http://localhost:3000/?component=filter-bar ,
   http://localhost:3000/?component=saved-views&design=operations ,
   http://localhost:3000/?component=display-options&design=operations ,
   http://localhost:3000/?component=tabs&quadrants=1 ,
   http://localhost:3000/?component=link-tabs&quadrants=1 ,
   http://localhost:3000/?component=choice-group&quadrants=1 (the segmented rows at the end),
   http://localhost:3000/?component=toggle-group&quadrants=1 ,
   http://localhost:3000/?component=command-menu&quadrants=1 ,
   http://localhost:3000/?component=empty-state&quadrants=1 ,
   http://localhost:3000/?component=progress&quadrants=1 ,
   http://localhost:3000/?component=pagination&quadrants=1 ,
   http://localhost:3000/?component=search&design=operations ,
   http://localhost:3000/?component=table&quadrants=1 and
   http://localhost:3000/?component=responsive-collection&quadrants=1
2. The job queue, http://localhost:3000/?page=ops-queue&design=operations : click a row (the peek
   opens), change a status in the row (it does not open), J and K, tick 3 rows with Shift+click, Move
   them, the 8s Undo, Ctrl+Z after; Delete asks first; "+ Filter", a chip, a saved view, its dot, Save.
   With the peek open, tick another row: the peek stays. At 1280x600, tick a row and hold J to the
   end: no row hides under the bar. At 375 (`&viewport=mobile&frame=1`): the stacked rows, "Filters",
   the bar above the toast.
3. The production table, http://localhost:3000/?page=ops-table&design=operations : sort, Display to
   hide a column, the compact default, tick rows (the selection's close is "Clear selection"); then
   `&rows=10000` and scroll to the end; at 375 Waiting comes first, the phone pagination ("Previous",
   "Page 1 of 2", "Next"), and Next puts `pg=2` in the address, which a reload keeps.
4. The record, http://localhost:3000/?page=ops-record&design=operations : underline tabs; the Files
   tab shows an upload with its bar and its words, which joins the list when done.
5. The task page in French, http://localhost:3000/?page=task&lang=fr : the segmented Moi, Jules, Tout
   le monde; a tick (the 3s hold, "Annuler"); Tab lands on the first tick, then J moves to the second
   task; Enter opens; a click anywhere on a row but its tick opens the item.
6. Ctrl+K (Cmd+K on a Mac) on any ops page, for example from the queue's search field: press J first,
   then "Actions for J-…" comes first, then Go to and Create; type "archive" and Enter, then Undo in the
   toast; "Change status" opens a sub-list; Go to "Table and density" lands on the table with the focus
   on its heading; Ctrl+K again shows it under Recent. At 375 it fills the screen, with a × named
   "Close".
7. The static catalog, http://localhost:3000/?component=page-canvas&design=presentation (then
   `&theme=dark` and `&viewport=mobile&frame=1`): "Commandes de l'équipe" (rows, chips, link tabs,
   segmented, toggles, the new empty state) and "Quantités par taille" (the bar, and the new bar without
   a value).
8. Forced colours (Chrome DevTools, Rendering, "Emulate CSS media feature forced-colors: active"): a
   ticked row's bar, the current underline tab, a pressed toggle, the chosen segment, the progress fill
   and the command menu's highlighted row take the highlight colour.
   http://localhost:3000/?component=list-row&design=operations ,
   http://localhost:3000/?component=tabs&design=operations ,
   http://localhost:3000/?component=toggle-group&design=operations ,
   http://localhost:3000/?component=progress&design=operations and
   http://localhost:3000/?component=command-menu&design=operations

## 1. Visible changes, one line each

Approve or reject each line. In brackets: the plan item, then its record.

### Lists and rows

1. ListRow: the title is the one press, stretched over the row; the check, the pickers and the "•••"
   sit on top and work in place; no line between rows; one Tab stop; J and K move a highlight apart
   from the ticks; the focus ring is drawn inside the row, so a pane no longer clips it. (W3-05, D-86,
   Δ-147) http://localhost:3000/?component=list-row&quadrants=1 , sheets
   `contact/14-wb-new-list-row-bulk-bar*.png` and `contact/22-wb375-new*.png`
2. The bulk bar: shown only while rows are ticked, at the foot of the list: the count, up to 3 ghost
   actions from 768px (1 below), "•••" with the rest and the red ones last, a ghost close; never the
   accent; it moves its actions into "•••" when the pane is too narrow; below 768px it is fixed to the
   foot and the toasts sit above it. (W3-06, D-87, Δ-149, Δ-159)
   http://localhost:3000/?component=bulk-bar&quadrants=1 , sheets `contact/14-wb-new-list-row-bulk-bar*.png`
   and `contact/23-use-rows-ticked-bulk-bar-undo-toast.png`
3. Job queue rows on ListRow: the show-less row (title, due or Overdue, the status as its one box, the
   owner), the status and the owner are ghost Pickers that work in the row, a press on the row opens the
   peek, X ticks, S and A open the status or owner Picker. Move and Assign apply at once with the Undo
   toast; Delete asks first. (W3-07, Δ-150) http://localhost:3000/?page=ops-queue&design=operations ,
   sheets `contact/01-ops-queue-1280.png`, `contact/06-ops-pages-375-light.png`,
   `contact/07-ops-pages-375-dark.png` and `contact/23-use-rows-ticked-bulk-bar-undo-toast.png`
4. The open row takes the hover tone with no bar; the selected fill and its bar now mean ticked. (Δ-148)
   same address, sheet `contact/01-ops-queue-1280.png` (J-2418 open at right)
5. On a mouse the check shows on hover, on the highlighted row and once any row is ticked; on touch and
   under 768px it always shows. The queue's columns are sized so every title fits beside the peek at
   1440. (Δ-160) same address and `&viewport=mobile&frame=1` , sheets `contact/01-ops-queue-1280.png`
   and `contact/06-ops-pages-375-light.png`
6. After the review: a press on a check, a Shift+click and a Ctrl+click tick without moving the
   highlight, so the open peek stays on its job; J and K stop each row above the floating bar, the last
   one included; a ticked row keeps the selected fill when it is also open, highlighted or focused; a
   row's status or owner toast names the job's title under its code. (Δ-179)
   http://localhost:3000/?page=ops-queue&design=operations , walk-through stop 2
7. The static `ud-list-row` family: native ticks that fill their row through CSS, groups on
   `<details>`, no script. (W3-05, Δ-153) the static catalog, "Commandes de l'équipe"

### Tables and pages of rows

8. DataTable: one sorted column, light row lines, a sticky header and leading column, groups with their
   count and sums, the check column, the title cell that opens the row, the "•••" and the right click,
   loading rows, the empty state by cause, Pagination or "Afficher 100 de plus". A click on a row's empty
   space does nothing (question 113). (W3-09, D-89)
   http://localhost:3000/?component=data-table&quadrants=1 , sheets `contact/15-wb-new-data-table*.png`
   and `contact/22-wb375-new*.png`
9. A sticky table header, and now a sticky column, take the fill of the surface under the table: on the
   canvas the header is the canvas tone, not the card fill, so no white strip shows. (W3-09, Δ-162)
   http://localhost:3000/?component=table&quadrants=1 , sheets
   `contact/09-wb-table-responsive-collection*.png` and `contact/20-wb375-changed-light*.png`
10. The production table on DataTable: the job code is a link to its record and the column that stays
    put, the Station and Status pickers stay in their cells, the compact default holds, the count and
    the selection share one bar (Move, Assign, "•••", "Clear selection"). (W3-13, Δ-151, Δ-164, Δ-180)
    http://localhost:3000/?page=ops-table&design=operations , and at your Standard density
    http://localhost:3000/?page=ops-table&design=operations&density=standard , sheets
    `contact/02-ops-table-1280.png`, `contact/03-ops-table-standard-1280.png` and
    `contact/26-use-data-table.png`
11. The production table on a phone: a list of ListRows (the client, the status and the due date; the
    job code for a screen reader only; quantity and money go), in the view's group order (Waiting
    first), 25 a page with the phone pagination, the page kept in the address as `pg`; ticked, the bar
    shows Move, "•••" (with "Assign 1 job to" first) and Clear. (W3-13, Δ-151, Δ-180; see question 117)
    http://localhost:3000/?page=ops-table&design=operations&viewport=mobile&frame=1 , sheets
    `contact/06-ops-pages-375-light.png`, `contact/07-ops-pages-375-dark.png`,
    `contact/26-use-data-table.png` and `contact/27-use-pagination.png`
12. 10,000 rows: only the rows in view are drawn (34 at load, about 46 after a scroll), the grouped table
    fits the 1440 pane. (W3-10, W3-14, D-89, Δ-180)
    http://localhost:3000/?page=ops-table&design=operations&rows=10000 , sheet
    `contact/26-use-data-table.png`
13. Pagination in React: the numbers with gaps from 768px; under 768px one line, "Précédent", "Page 5
    sur 12", "Suivant" ("Previous", "Page 5 of 12", "Next" on an English page); the current page on the
    selected fill, never the accent; buttons look like the links. (W3-12, D-95, Δ-167)
    http://localhost:3000/?component=pagination&quadrants=1 and
    http://localhost:3000/?component=pagination&quadrants=1&viewport=mobile&frame=1 , sheets
    `contact/12-wb-pagination-search*.png` and `contact/27-use-pagination.png`
14. ResponsiveCollection `mount="one"`: after the first render only the layout that fits is mounted; the
    default stays "both". (W3-11, D-89)
    http://localhost:3000/?component=responsive-collection&quadrants=1 , sheet
    `contact/09-wb-table-responsive-collection*.png`

### Filters, views and tabs

15. FilterChip: 32 high (44 on touch), four parts a 1px gap apart (field, "is" or "is not", the values,
    the remove), on the secondary fill and its steps, never the accent; a held chip greys every part.
    (W3-17, D-90, Δ-170, Δ-181) http://localhost:3000/?component=filter-chip&quadrants=1 , sheet
    `contact/16-wb-new-filter-chip-filter-bar*.png`
16. FilterBar: no bar while nothing is set, "+ Filter" (F) in the toolbar; a set filter shows a 44 view
    bar with the chips, "+ Filter" and "Clear"; under 768px "Filters (n)" opens a bottom Drawer with one
    row per filter. (W3-18, D-90, Δ-152) http://localhost:3000/?component=filter-bar and
    http://localhost:3000/?component=filter-bar&viewport=mobile&frame=1 , sheets
    `contact/16-wb-new-filter-chip-filter-bar*.png` and `contact/24-use-filter-chips-saved-view.png`
17. Search: the React twin of `ud-search`, a clear button while it holds text, Escape empties it.
    (W3-19, D-95) http://localhost:3000/?component=search&design=operations , sheet
    `contact/12-wb-pagination-search*.png`
18. The queue and the table filter by Status and Method chips and keep them, the search and the page in
    the address, so a link, a reload, Back and Forward keep them; the queue's toolbar pickers and
    Filters sheet go. (W3-20, Δ-152)
    http://localhost:3000/?page=ops-queue&design=operations&status=ready,in-production&method=!DTF ,
    sheet `contact/24-use-filter-chips-saved-view.png`
19. Underline tabs: a 44 bar with a hairline, the current tab in ink at 600 over a 2px bar, its width
    held so nothing shifts; the default stays `track` (question 115). (W3-21, D-92, Δ-171)
    http://localhost:3000/?component=tabs&quadrants=1 , sheet `contact/10-wb-tabs-choice-group*.png`
20. LinkTabs: the same look as a `<nav>` of links, the current one `aria-current="page"`. (W3-22, D-92)
    http://localhost:3000/?component=link-tabs&quadrants=1 , sheet
    `contact/18-wb-new-link-tabs-toggle-group*.png`
21. The record's Overview, Files and History are underline tabs. (W3-23, D-92)
    http://localhost:3000/?page=ops-record&design=operations , sheet `contact/04-ops-record-1280.png`
22. ToggleGroup: several choices each on or off, on is the selected fill and edge plus a check; static
    twin on native checkboxes. (W3-24, D-93)
    http://localhost:3000/?component=toggle-group&quadrants=1 , sheet
    `contact/18-wb-new-link-tabs-toggle-group*.png`
23. Segmented ChoiceGroup: two to five views or modes on a track, the chosen one a knob with the
    selected edge and a 600 label, no slide; 32 on a mouse, 44 on touch and under 768px. (W3-25, D-93
    amends D-49) http://localhost:3000/?component=choice-group&quadrants=1 , sheet
    `contact/10-wb-tabs-choice-group*.png`
24. Saved views: the views as link tabs, a 6px dot and hidden words for unsaved changes, "Save view",
    the view menu ("•••": Save as new view, Discard, Rename, Duplicate, Set as default, Delete asks
    first), "+" for a new view. (W3-26, W3-27, D-91)
    http://localhost:3000/?component=saved-views&design=operations , sheets
    `contact/17-wb-new-saved-views-display-options*.png` and `contact/24-use-filter-chips-saved-view.png`
25. Display: a ghost "Display" button (Shift+V) and its 320 popover: Group by, Sort by and Descending,
    the page's switches, the visible properties as a ToggleGroup, Reset, Set as default; no density.
    (W3-28, D-91) http://localhost:3000/?component=display-options&design=operations , sheets
    `contact/17-wb-new-saved-views-display-options*.png`, `contact/24-use-filter-chips-saved-view.png`
    and `contact/26-use-data-table.png`
26. The queue's views (All jobs, Mine, Overdue, a saved Embroidery) and the table's (All jobs, Overdue,
    a saved DTF) with Display; the saved views own the address, and a search marks the view unsaved.
    (W3-29, Δ-172, Δ-173) http://localhost:3000/?page=ops-queue&design=operations&view=embroidery&status=draft ,
    sheets `contact/01-ops-queue-1280.png`, `contact/02-ops-table-1280.png` and
    `contact/24-use-filter-chips-saved-view.png`

### Command menu, empty states, progress, the task page

27. The command menu on Ctrl or Cmd+K: Recent, "Actions for" the highlighted or ticked jobs (a chip in
    the field), Go to, Create; accents and case ignored; sub-lists; in the top third, rows 40 (44 on
    touch), the highlighted row in the popup hover tone, no accent; full screen under 768px with a ×
    named "Close". An action applies at once with its Undo toast on the page. (W3-30 to W3-32, D-94,
    Δ-174 to Δ-177, Δ-181) http://localhost:3000/?component=command-menu&quadrants=1 and the queue with
    Ctrl+K , sheets `contact/19-wb-new-command-menu*.png` and `contact/25-use-command-menu.png`
28. EmptyState by cause ("no-results" with "Clear filters", "nothing-yet" with the page's create
    action, "error" with "Retry"), one action at most; in operations no dashed box and no sunken fill,
    the title in the body's strong style; its title sits 8 from the text, not 4. (W3-33, D-95, Δ-178)
    http://localhost:3000/?component=empty-state&quadrants=1 and
    http://localhost:3000/?page=ops-queue&design=operations&q=zzzz , sheets
    `contact/11-wb-empty-state-progress*.png` and `contact/28-use-upload-task-tick-no-results.png`
29. Progress: a 6px bar with its words; without a value a third of the fill travels the track (at rest,
    full and faded, under reduced motion); the record's Files tab shows an upload. (W3-34, D-95, Δ-178)
    http://localhost:3000/?component=progress&quadrants=1 and
    http://localhost:3000/?page=ops-record&design=operations (Files) , sheets
    `contact/11-wb-empty-state-progress*.png` and `contact/28-use-upload-task-tick-no-results.png`
30. The task page: rows on ListRow with the TaskCheck as the Tab stop, a press anywhere on a row but its
    tick opens the item, J and K run through Today's two lists; the scope (Moi, Jules, Tout le monde) is
    a segmented ChoiceGroup, 44 on touch, and wraps under the heading when both do not fit. (W3-35,
    Δ-154; question 128) http://localhost:3000/?page=task&lang=fr and
    http://localhost:3000/?page=task&lang=fr&viewport=mobile&frame=1 , sheets `contact/08-task-fr.png`
    and `contact/28-use-upload-task-tick-no-results.png`
31. The static catalog gains the rows, a filter chip, link tabs, the segmented choice, a toggle group,
    a "no-results" empty state and an indeterminate progress bar. (Δ-153, Δ-178)
    http://localhost:3000/?component=page-canvas&design=presentation

### Shown again for the remaining wave 1 answers (built in v4.0.0, listed in `wave-1-approval.md`)

32. Shop Floor's press screen at regular density: 32 on a mouse, 44 on touch and under 768px; the floor
    rows are gone from the Button, Menu, Picker, Drawer and NavItem pages. (Δ-142, Δ-143)
    http://localhost:3000/?page=ops-floor&design=operations&viewport=mobile&frame=1 , sheets
    `contact/05-ops-floor-1280.png`, `contact/06-ops-pages-375-light.png` and
    `contact/13-wb-answers-floor-removed-metric-word*.png`

### No change on screen (approve as a batch)

33. `use-selection` and `selection-core.ts` (D-87); `use-shortcut` and its guards, `singleKeys` with
    the switch "Raccourcis d'une touche" in the Appearance example (D-88); `view-state.ts` and the
    Next.js address adapter in README (D-90, Δ-168); `use-view-state`, `ViewStore` and
    `createLocalViewStore` (D-91); `command-core.ts` (D-94); `undo-core.ts` in `core` (Δ-157); the
    packaging (Δ-158, Δ-166, Δ-168); `aria-rowcount` and `aria-rowindex` only when rows are missing
    (Δ-165); the showcase keeps a page's own params (Δ-169); the listbox scrolls in the command menu
    (Δ-175); the tests and forced colours (Δ-156); the consumer notes in the CHANGELOG.

## 2. Defaults taken without asking

Answer yes or no. A no reverts that default only.

### The lead's readings of your answers

34. "Title opens, controls work (Recommended)" for tables: a table row opens from its title cell, not
    from anywhere on it, since the sticky cells sit on top and its cells hold figures people select?
    (D-89; question 113 asks the look)
35. "No border ever, tone in content (Recommended)": an empty state counts as a card, so in operations
    it has no box and its title is the body's strong style? (D-95)
36. "E. Show less (Recommended)": the Method filter becomes a chip, a field people split by? (Δ-152)
37. "Apply now, 8s Annuler toast (Recommended)": the bulk actions and the command menu's actions apply
    at once with the toast; Delete always confirms first and is never in the command menu? (D-87,
    Δ-177)
38. A ticked "all" (every row past the loaded ones) clears when a filter changes, since it belonged to
    the old query? (D-87)
39. A sort never moves a group: DataTable groups the sorted rows itself, in the column's own order,
    instead of TanStack's grouping, which reorders groups by the sort? (D-89)
40. Group headings stay at the row height (36 compact, 44 regular), not the brief's 44? (Δ-161)
41. The sticky parts read the surface under the table, and the header's z-index goes from 1 to 3 so the
    sticky group heading passes under it? (Δ-162)
42. On a touch screen from 768px a long table pages 100 rows at a time instead of virtual rows? (Δ-163)
43. The production table keeps its own one-height view bar (Δ-101) rather than DataTable's `BulkBar
    placement="bar"`, which the workbench shows? (Δ-164)
44. `aria-rowcount` and `aria-rowindex` are written only when rows are missing from the page? (Δ-165)
45. `data-table` installs `selection-core.ts` as its own file? (Δ-166)
46. `ud-pagination` styles a `<button>` as it styles a link? (Δ-167)

### The planner's readings (plan section 10)

47. ListRow's title is its own button or link, not a `Pressable`? (D-86)
48. `singleKeys` lives in the Appearance setting beside the theme and the density? (D-88)
49. Ctrl or Cmd+click ticks a row whose title is a button; a title that is a link keeps the new tab?
    (D-87)
50. DataTable keeps a native keyboard: no J, K or Ctrl+A until the edit grid (wave 5)? (D-89)
51. `ResponsiveCollection mount="one"` is opt-in; "both" stays the default until v5.0.0? (D-89)
52. The bulk bar floats at the foot of a list and sits in the view bar in a table? (D-87)
53. A chip's four parts are divided by a 1px gap, with no new token? (D-90)
54. A filter change replaces the history entry; a view switch adds one, so Back returns to the last
    view, not to every keystroke? (D-90, D-91)
55. The open view's changes live in the address; another view's stay in memory until the page closes?
    (D-91)
56. Display uses native selects, so no popup opens inside its popover? (D-91)
57. The segmented knob does not slide in v4.2.0? (D-93)
58. The static ToggleGroup is native checkboxes, with no script? (D-93)
59. The command menu runs on Base UI Autocomplete, not cmdk; it passed every check in three browsers,
    for +6.5 KB gzip over the overlay set? (D-94)
60. Static rows tick through CSS (`:has`), with no selection script, so a static page has no range and
    no bulk bar? (Δ-153)
61. Progress shows on the record's Files tab as an upload? (D-95)
62. The segmented scope moved into the task toolbar with the task rows, so the task baselines changed
    once? (Δ-154)
63. Ctrl+K opens the command menu on the ops screens only, and no visible button opens it there?
    (Δ-176; see question 120)

### Slice 1 (ListRow, selection, keys, bulk bar, the queue)

64. The TanStack packages go in devDependencies beside Base UI, since the repository has no
    `dependencies`? (Δ-158)
65. `undo-core.ts` joins `core`, because `use-shortcut` reads its field guard? (Δ-157)
66. `selection-core.ts` ships as a file of `use-selection` and `list-row`, not an item of its own?
    (Δ-158)
67. The ring uses `--interactive-focus` and stays on the highlighted row until the next press anywhere?
    (Δ-147)
68. The queue shows 2 bulk actions on a desk (Move, Assign) and 1 on a phone, Archive sitting with
    Delete in "•••"? (Δ-159)
69. The queue's columns are page glue (`ops-queue.css`) sized from the small text and the avatar, and
    the in-row Pickers' hover boxes reach into the gap before the status? (Δ-160)
70. In presentation at 375 many queue rows take three lines and long titles end in "…" (rows 84 high
    for the 44 Pickers)? (Δ-160)

### Slice 2 (DataTable, virtual rows, Pagination, the table)

71. In the operations work panel the sticky parts read the panel's card fill? (Δ-162)
72. The title cell is a 44 box on touch (its cell drops its vertical padding), so a tablet finger gets
    44? (D-89)
73. Three speed fixes from the 10,000-row measure: one shared collator for the sort, rows memoized, and
    the "•••" builds its items only when it opens? (D-89)

### Slice 3 (filter bar, chips, the address, Search, tabs)

74. A list owns the `page` param unless the page names another; the showcase, which routes by `page`,
    names it `pg`; new params are written in the order view, filters, q, sort, group, cols, page?
    (Δ-168)
75. The queue and the table filter by two fields only, Status and Method? (Δ-152)
76. Choosing "is" or "is not" in a chip's operator menu closes the menu?
77. A chip's focus ring is drawn outside the part and raised above its neighbour, because inside, on
    the pressed fill, it is 2.61:1 in operations light? (Δ-170)
78. The phone "Filters (n)" button uses the list-filter icon, not the sliders, so it does not look like
    Display beside it?
79. "+ Filter" leaves once every field has a chip, rather than showing disabled?
80. The rows left are said politely after a filter change, never on the first render? (D-90)
81. Search takes its words from the page's language, and its landmark is named "Jobs" on both ops pages?
    (D-95)
82. Underline tabs wear the link tabs' classes, so one stylesheet serves both? (Δ-171)

### Slice 4 (ToggleGroup, segmented, saved views, Display)

83. Every column on is stored as no list (`cols` absent), so a new column appears by default? (D-91)
84. "Set as default" on a built-in view stores only its display, under the built-in id? (D-91)
85. In Display the labels sit above their controls, and the popover is 320 wide? (D-91)
86. The view's "•••" always shows, not only while the view is unsaved? (D-91)
87. A toggle gets wider when its check appears; no width is reserved? (D-93)
88. The seeded views are "Embroidery" on the queue and "DTF" on the table, and the table's late view is
    named "Overdue", the word the dates use (D-75)? (Δ-172)
89. Segments are the full control height (32 on a mouse, 44 on touch and under 768px), so the track is
    2px taller than a field? (D-93)
90. In forced colours a pressed toggle and the chosen segment fill with the highlight colour? (D-93)

### The merge

91. The saved views own the address on both pages: the chips show and write the view's Status and
    Method filters, a view's own owner or due filter stays behind its tab, and "Clear" clears only the
    chips? (Δ-173)
92. The search is part of a saved view, so typing a search marks the view unsaved (slice 4 had kept it
    out)? (Δ-173)
93. On the queue under 768px, Display is a section of the Filters drawer; the table keeps its own
    Display sheet? (Δ-173)
94. From the top: the view tabs with Display, then the chips (only while set), then the one-height
    count and bulk bar, then the rows? (Δ-173)

### Slice 5 (command menu, EmptyState, Progress, the task page)

95. Go to lists every showcase page with the rail's names and French keywords ("tableau", "dossier");
    Create holds "New job", an info toast in this preview; the menu's words are English on the English
    ops pages? (Δ-176)
96. "Actions for 3 jobs" when rows are ticked wins over the highlighted job, which shows only while the
    filters still show it; the current status and owner show disabled in their sub-lists? (Δ-177)
97. An action runs after the menu has closed and the focus is back, so its toast lands on the page; the
    focus goes back by hand, and after a Go to it lands on the new page's heading? (Δ-174)
98. The filter is the menu's own ranking (a word start first, the label before the keywords), not Base
    UI's `useFilter`, which cannot rank? (D-94)
99. EmptyState: `action` wins over `onClear` and `onRetry`, only its first child shows, the heading is
    h3 by default, and the "error" example has no static twin on the workbench page? (D-95)
100. Indeterminate Progress: a third of the fill crosses the track once per two spinner turns; an
     invalid max becomes 100 and the value is clamped? (D-95)
101. The record's upload is a simulation, 3.4 MB counting up from 1.2 MB, that joins the Files list
     when done? (W3-34)
102. The task page: one ListRows holds Today's two lists so J and K run from one into the other; the
     project table keeps its own row keys (a table is not a list); the leave and arrive motion collapses
     the row's own grid track; the header gap went from 16 to 12 so "Today" and the scope share a line
     at 375 in presentation? (Δ-154)
103. The static catalog gains an indeterminate `ud-progress` in "Quantités par taille" and a
     "no-results" `ud-empty-state` with a lucide search icon in "Commandes de l'équipe"? (Δ-178)
104. `progress` joins `core`, which is now 48 files? (Δ-178)

### The review fixes

105. While the floating bar shows, the list keeps room for it: a scroll margin at every width, and a
     padding under 768px only (from 768px the sticky bar is its own room)? (Δ-179)
106. Under 768px the table's "•••" starts with "Assign 1 job to" and its sub-list "Stations", with the
     current station disabled? (Δ-180)
107. Page 1 writes no `pg`; a filter, the search or another view starts again at page 1; the record link
     drops `pg`? (Δ-180)
108. On touch and under 768px the check, the title and the "•••" overlap the row's 1px line, so a table
     row is 44, not 45; on a desk nothing moves? (Δ-180)
109. The loading rows draw their bars on the secondary fill, one step off the canvas, the panel's card
     and a card, and none in the check and "•••" cells? (Δ-180)
110. The static catalog shows no held chip; its comment documents `aria-disabled="true"` instead?
     (Δ-181)

## 3. Questions for you

Each with its options; "as built" marks what the pages show today.

The plan's (section 9):

111. **The open row's look on the queue.** (a) The hover tone with no bar; the selected fill and its bar
     mean ticked, as built (Δ-148). (b) The open row keeps the selected fill, and ticked rows get another
     mark.
112. **The check on a mouse.** (a) It shows on hover, on the highlighted row and once any row is ticked,
     as built; on touch and under 768px it always shows. (b) Always show it.
113. **A click on a table row's empty space.** (a) It does nothing; only the title cell opens the row, as
     built (Q2's stretch is for lists). (b) A press anywhere on a table row opens it too, except on the
     check, the pickers and the "•••".
114. **Space on a row.** (a) Space ticks it, as built (spec 7 said Space peeks). (b) Space peeks, and X
     alone ticks.
115. **Tabs' default.** (a) `track` stays the default in v4.2.0; the record page uses `underline`, as
     built. (b) Flip the default to `underline` inside the unreleased v4.0.0, as a Breaking line there.
116. **Look A's 6px inset pill on a highlighted row** (`--row-inset`, `--row-radius`). (a) Keep it
     available, rows edge to edge by default, as built. (b) Drop it.

From the review (the skeptic's questions):

117. **The production table's phone row title.** On a phone each row's title is the client
     ("Atelier Montréal" shows 3 times on page 1), while your "E. Show less" answer put the client in
     the peek. (a) The client, as built. (b) The job itself, such as "36 polos, navy", as the queue does,
     with the client in the peek. Question 24 of the earlier list called the client title "Show less";
     that line is reworded here.
118. **A grouped queue.** Grouped by status or by owner, (a) each row still shows its status box and its
     owner, as built; or (b) the row hides the box the heading already names. And Sort by: (a) keep Job
     code and Client, as built; or (b) drop them, since the row no longer shows them.
119. **A list that only a search emptied.** (a) The empty state offers "Clear filters", which clears the
     search too, as built. (b) It says "Clear search" when only the search is set. And the queue's J, K,
     X hint over an empty list: (a) keep it, as built; or (b) hide it.
120. **A button for the command menu.** (a) Ctrl+K only, as built (Δ-176). (b) A ghost search-like
     button in the toolbar opens it too (a phone has no Ctrl+K; on a phone the menu shows "Actions for"
     only when rows are ticked or a row is highlighted).
121. **The task page's open row.** It keeps D-65's selected fill and bar, while on the queue that fill
     now means ticked (Δ-148). (a) Keep the task tool's own look, as built (Δ-154). (b) Move its open row
     to the hover tone, as the queue.
122. **The task tool's rows on ListRow** keep the task tool's own look; only the scope switch looks new.
     (a) Agreed, as built (Δ-154). (b) Take ListRow's look.
123. **A press on a task row now opens it,** where before only the title did; the tick's hit area is the
     row's height around the box. This amends D-65 departures 9 and 10, which you approved. (a) Agreed,
     as built (D-86, Δ-154). (b) Back to D-65: only the title opens, the whole row ticks.

## 4. Held items, later items and open issues

### Held, not built (cut at the slices' cut lines, listed at the top of the v4.2.0 changelog)

- The redo keys, Ctrl or Cmd+Shift+Z and Ctrl+Y (W3-36, amends D-77 in D-88).
- `Steps` and `Disclosure` in React (W3-37): they move to wave 4 and stay static patterns (Δ-155).
- `showcase/static-admin.html` and the Python `list_row()`, `link_tabs()` and `pagination()` (W3-38).
- ListRows' virtual mode (W3-15): `list-row` is in `core`, which must stay free of `@tanstack/*`; it needs
  its own small windowing or a slot DataTable fills.
- The sticky group heading in a virtual table.
- "More (n)" for saved views that do not fit: at 375 the queue's Embroidery tab is cut off, and the
  table's DTF is reached by scrolling the tabs. An end fade on the scrolling tabs goes with it.

### Later

- The record page shows one fixed sample whatever row is opened; it should read `?job=` with wave 4,
  "Records" (v4.3.0).

### Open issues

1. **WebKit, as Playwright runs it on Windows:** the 10,000-row table jumps back to the top when
   scrolled past about half its height, and its first render is 1,011ms against the 1,000ms gate; at
   375 a status chosen by touch in a queue row showed no toast (Δ-156). Chromium and Firefox reach row
   10001. If Safari on your Mac or iPhone does the same at
   http://localhost:3000/?page=ops-table&design=operations&rows=10000 , it is a bug to fix before
   release.
2. **Firefox:** `list-row.spec.ts`'s 375 queue test sets `isMobile`, which Firefox does not support, so
   it cannot run there. A limit of the test, not the product.
3. **The 10,000-row timing test (W3-14) under load:** it passes alone and can miss its 1,000ms gate by
   88 to 470ms when 6 workers share the machine. See "Final test count".
4. **At 1280 the 10,000-row grouped table** is 1,154 wide in a 1,030 pane, so it scrolls sideways there;
   the sticky code column holds. It fits at 1440.
5. **Pickers build their whole option list on every render,** even closed; with two per row they are
   most of the scroll cost of the 10,000-row table. The fix belongs in `picker.tsx` (wave 2's).
6. **Rows render again when a page passes new inline callbacks** (`rowLabel`, `rowHref`); the production
   table does, so a tick redraws the 40 or so rows in view. Correct, only slower.
7. **The queue's peek keeps showing a job the filters hide** (J-2418, for example). Older than wave 3.
8. **A status in the address that matches no option** shows "Choose" on its chip.
9. **The task heading:** when the scope wraps under it (a narrow window, or French under about 340px),
   there is no gap between them.
10. **The quadrant matrix baselines** (filter chip, link tabs, toggle group) are cut at each quadrant's
    width, so they cover the rest and hover columns; the focus, pressed and disabled states are checked
    by their own tests.
11. **`scripts/test-registry-install.mjs`** does not yet check the new `core` files (`list-row.tsx`,
    `use-selection.ts`, `use-shortcut.ts`, `selection-core.ts`, `undo-core.ts`, `pagination.tsx`,
    `search.tsx`, `link-tabs.tsx`, `progress.tsx`); it passes.
12. **The DataTable's 44 touch rows at 1024** are tested, but a mouse browser on port 3000 cannot show
    them; DevTools' touch emulation can.
13. **Three wave 2 browser tests are flaky on this PC** (none of their lines changed in wave 3): the
    dialog motion test in `overlays-slice3.spec.ts` can hang to its 300s limit, the forced-colours
    Picker outline in `wave2-finish.spec.ts` can read black instead of Highlight, and Firefox's submenu
    Left key in `overlay-nesting.ts` can leave the submenu open. Each passed on rerun; see "Final test
    count". They want their own small fixes in the wave 2 tests.
14. **The list-row state matrix is cramped in the quadrants view at 1280:** five state columns share a
    quarter of the window, so its cells are about 70px wide (sheet 14). A wider window, or one quadrant
    without `&quadrants=1`, shows it at a readable size.

### Release order

v3.10.0, then v4.0.0, then v4.1.0, then v4.2.0, each on your go-ahead. Slices 1 to 4 are committed on
`feat/v4-waves`; slice 5 and the review fixes are not committed. Nothing is tagged.

## Screenshot baselines regenerated in this wave

Each was regenerated only after reading its diff.

| Step | Baselines | Reason |
| --- | --- | --- |
| Remaining wave 1 answers | `ops-floor-1440`, four quadrants, and `ops-floor-375`, operations light and dark (6) | the press screen at regular density; presentation changes only in two "Ready" tags |
| Remaining wave 1 answers | `button-matrix` (workbench-controls) | 905 pixels of anti-aliasing at a new subpixel offset, after the rule line above it was re-wrapped |
| Slice 1 | `ops-queue-1440` and `ops-queue-375`, four quadrants each (8) | ListRow rows, the open row's hover tone, the in-row Pickers, the checks at 375, the hint names X |
| Slice 1 | new `list-row-matrix`, `bulk-bar-matrix` (list-row) | new |
| Slice 2 | `ops-table-1440` and `ops-table-375`, four quadrants each (8) | DataTable: the sticky code column, the title link, new widths; at 375 ListRows with the phone pagination |
| Slice 3 | `ops-queue-1440` (4), `ops-queue-375` presentation light and dark (2) | `Search` and "+ Filter" replace the pickers; "Filters" opens the drawer |
| Slice 3 | `ops-table-1440` and `ops-table-375` (8) | `Search` and "+ Filter", or "Filters" at 375 |
| Slice 3 | `ops-record-1440` and `ops-record-375` (8) | underline tabs; the content moves down a few pixels |
| Slice 3 | `tabs-matrix` (workbench-controls); new `filter-chip-matrix`, `link-tabs-matrix` (filters-and-views) | the underline block; the track cells unchanged |
| Slice 4 | `ops-queue` and `ops-table`, 1440 and 375 (16) | the view tabs and Display; the table's Group by select and "View" sheet go |
| Slice 4 | `choice-group-matrix` (workbench-controls); new `toggle-group-matrix` (saved-views) | the segmented rows; 47 anti-aliased pixels elsewhere |
| Merge | `ops-queue` and `ops-table`, 1440 and 375 (16) | the joined toolbar: view tabs and Display above the chips and the count bar |
| Slice 5 | `task-1440` and `task-375`, four quadrants each (8) | the segmented scope, about 4px shorter, so the content moves up about 4px |
| Review fixes | `ops-table-1440` (4) | the sort line says "soonest first" |
| Review fixes | `ops-table-375` (4) | the phone list opens on Waiting, not Done |
| Review fixes | `list-row-matrix` | the ticked row in the focus-visible column keeps the selected fill |
| Verify | none | no screenshot test failed in `npm run validate` or in the full run, so none was regenerated |

## Final test count

Run by the verify agent on 2026-12-14, on the working tree as it stands (ports 3221, 3222 and 4228;
port 3000 untouched). Logs: `C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w3/verify/logs/`.

| Command | Result |
| --- | --- |
| `npm run build`, `npm run build:registry` | exit 0 |
| `npm test` | exit 0: contracts 289 tests, 287 pass, 2 skipped, 0 fail; registry contract passes for 66 items; vitest 35 files, 549 pass |
| `npm run typecheck:registry`, `npx tsc --noEmit -p .` | exit 0 |
| `npm run build-showcase` | exit 0 (a chunk size warning only) |
| `node bin/udesign-check.mjs showcase/src` | 0 findings in 110 files |
| `npx vitest run` | 35 files, 549 pass |
| `node scripts/lint-design.mjs` | 0 errors, 0 warnings |
| `node --test tests/contrast.test.mjs` | 131 of 131 |
| `E2E_PORT=4228 E2E_WORKERS=4 npm run validate` | every step passed up to the browser tests, the clean registry install too; Playwright 1198 tests: 1184 passed, **3 failed**, 11 skipped (38.6 min) |
| Full Playwright run, `E2E_PORT=4228 npx playwright test --workers=6` (5.1 GB free) | 1198 tests: 1186 passed, **1 failed**, 11 skipped (32.1 min) |
| The same, `--last-failed` | 1 of 1 passed |
| The 3 validate failures, `--repeat-each=3 --workers=3` | 5 passed, 4 failed: W3-14 3 of 3, the forced-colours Picker test 1 of 3 |
| W3-14 alone, `--repeat-each=3 --workers=1` | 3 of 3 passed |

The 11 skipped are the same as in wave 2: 7 WebKit and 3 Firefox taps at 375, named `test.fixme`
(wave 2's open issues 1 and 2), and the showcase check of a proposal's link order.

What failed, and what it was. Each is a flake, reported here, not hidden; only W3-14 is wave 3's:

- W3-14, `data-table.spec.ts:197`, "10,000 rows reach the first row within a second of 30 rows":
  1,274ms in validate (4 workers) and 1,042 to 1,544ms with three copies of itself at once, against
  1,000ms. It passed in the full run (6 workers) and 3 of 3 alone. A timing gate read on a loaded
  machine (open issue 3).
- `overlays-slice3.spec.ts:308` (wave 2), "a dialog enters on standard and leaves on fast": it reached
  the 300s test limit in validate. Most likely the read of the leaving dialog, a locator `evaluate`
  with no timeout, waited for a dialog that had already unmounted. It passed in the full run and 3 of 3
  on rerun. The fix is a short timeout on that `evaluate`, in the wave 2 test.
- `wave2-finish.spec.ts:164` (wave 2), "the Picker's highlighted option has a solid outline in
  Highlight": the outline read `rgb(0, 0, 0)` in validate and in 1 of 3 reruns; it passed in the full
  run. The answers agent saw it fail on a clean `4a8cd33` too. The test reads the colour once; it should
  wait for it to settle.
- `overlay-nesting.ts:435` (wave 2's lines), Firefox at 1280, "menu inside a sheet: a submenu opens,
  its item runs, and Escape or Left steps back one level": the submenu was still open 1.5s after
  ArrowLeft in the full run. It passed on `--last-failed`.
- No baseline failed in either run, and none was regenerated in this check. The verify agent changed no
  product or test file; its only edit is this list.
