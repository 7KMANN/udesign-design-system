# Wave 5 approval list

## Kaleb's approval, 2026-12-16

Kaleb went through every item in the approval tool (`approvals/wave-5.answers.json`) and wrote "Ok
done.". Of the 54 items, 53 are approved and one needed a change. Every record of round 31 in
`docs/v2/DECISIONS.md` is now `APPROVED`, except Δ-248, which came after. Releasing v5.0.0 still waits
for his go-ahead.

- **The change, built in this change (Δ-247):** on `w5-board-drag` he wrote "Ok feels good but when
  selecting the around ring only appears when you move the card this shows a little delay the selection
  ring should appear when you long press so as soon as the click is long enough to be a move then it
  appears not when yo ustart moing otherwise the functions work". Now a mouse or pen press held still
  for 200ms shows the lifted ring on the card before it moves. Moving it then lifts it as before; letting
  go without moving still opens the card; a quick click shows nothing new. A touch already showed the
  ring at its long press, before any move, and is unchanged. D-111 and Δ-231 are approved with this
  change.
- **The ten questions (69 to 78):** he took option a, the recommended one, on all of them, including
  question 70, "Accept it". Eight match what is built. Two did not, and are built since (2026-12-16):
  question 69, "Count it at once": while a figure saves, the line's Total and the footer count it at
  once and go back if the save is refused (D-112); and question 73, "Show the first name beside it": a
  board card's owner is the avatar with the first name beside it, cut with an ellipsis on a narrow
  card, on the React board and the static one (D-111).
- **After the approval (Δ-248, proposed, no visible change):** a press on a board card that has not
  the focus yet no longer redraws the whole board, only the card the focus leaves and the one it
  reaches. In a development build the press kept the page busy about 150ms, now about 50; in the
  production build 20 to 55ms, now 12 to 16. So the armed ring shows at its 200ms there too.
- **The five wave 4 items** (`w5-w4-...`) approve what wave 5's verify pass built from his wave 4
  answers. Their round 30 records were already approved.

Status: approved by Kaleb on 2026-12-16, with one change (see the section above). Written 2026-12-16 for ECH-527 after the build of wave 5,
"Consolidate" (v5.0.0, a major), on `feat/v4-waves`: slice 1 is committed there (`73ce1c4`), slices 2,
3 and 4 too (their merges and the integration commit `4b7ea21`); slice 5, the fixes after the skeptic
and the verify pass are the uncommitted working tree on top. Waves 4 to 0 (v4.3.0, v4.2.0, v4.1.0,
v4.0.0, v3.10.0) are unreleased below it. Nothing is released, versioned, tagged or pushed. Every
record of round 31 was `PROPOSED` in `docs/v2/DECISIONS.md` (D-109 to D-114, Δ-219 to Δ-245) until you
approved the pages in the browser, both themes and 375px. The plan is [`wave-5-plan.md`](wave-5-plan.md);
the changelog is `CHANGELOG.md` "Unreleased: v5.0.0". Wave 4's list is
[`wave-4-approval.md`](wave-4-approval.md). Releasing waits for your go-ahead: "v3.10.0 before v4.0.0
is fine. Releasing itself still waits for my go-ahead."

The approval tool holds this list: http://localhost:3000/?approve=wave-5 (`approvals/wave-5.json`, one
item per line or batch below, with before and after pictures in `approvals/wave-5/`).

Your answers this wave builds, each still waiting for your look in the browser: the move, "Look first,
then Base UI (Recommended)" (D-76, finished by D-109); cards, "No border ever, tone in content
(Recommended)" (the board's white cards in a stone column, D-111); labels, "E. Show less
(Recommended)" (a card shows title, due and owner); undo, "Apply now, 8s Annuler toast (Recommended)"
(every board move and grid edit); row lines, "Lists none, tables light (Recommended)" (the grid keeps
the table's light divider); controls, "32 everywhere on a mouse (Recommended)"; Shop Floor,
"operations keep regular density but its for mobile so take that in context" (the static `ud-board`
for press capacity, documented only). The approval tool (D-114): "Build a simple tool for this type of
stuff thisbshould be the default for the design system updates it should be live on the showcase an
visually show whatever needa approuval using frames" and "always use recommencer for easy clicking
usually thats the one we picl so savez time andale it mobile friendly for on the go".

Two answers the records quote but no answers file holds (the skeptic's finding 32): on `asChild`,
"Remove it; the codemod converts (Recommended)", and on presence, "Build it in v5.1.0", both dated
2026-12-15. They first appear in `73ce1c4`. Questions 71 and 72 ask you to confirm them; until you do,
`asChild` stays removed as built and presence stays unbuilt.

Numbering: round 30 ends at D-108 and Δ-218, so the plan's D-109 to D-112 keep their numbers and slice
1's derived entries are one up from the plan (Δ-219 to Δ-224). The parallel slices' placeholders were
numbered on the merge: slice 2 Δ-225 to Δ-230, slice 3 Δ-231 to Δ-234, slice 4 Δ-235 to Δ-238. Slice 5
took Δ-239 to Δ-245. Presence is D-113 and the approval tool D-114. The fixes after the skeptic went into
the entries they change (no new number). GlobalVision's migration took D-115 (the neutral confirm) and
Δ-246 (the checker's fix and Field's grouping parts) on 2026-12-16, so the next free numbers are D-116 and
Δ-247.

## How to check

- The dev server on port 3000 serves this working tree. Wave 5 adds no package (`@base-ui/react` and
  `sonner` were already there), so a reload is enough.
- Open each address in light and dark and at 375px. `&theme=dark` switches the theme; a phone link uses
  `&viewport=mobile&frame=1` (a 375 frame); without `&frame=1` the 375 box keeps the window's width
  rules and draws the desk layout squeezed into 375. On a quadrants page (`&quadrants=1`)
  presentation and operations, light and dark, sit side by side.
- The phone frame is an iframe: click inside the page before pressing a key. To see a long press, open
  a phone link in Chrome's device mode (DevTools, the phone icon), since a mouse never long-presses.
- Contact sheets, one per group, in `C:/Users/Kaleb/WEBDEV/_review/ech527/w5/contact/` (a copy in the
  session scratchpad,
  `C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w5/verify/contact/`). The
  lines below name them `contact/<file>`. A before and after sheet has `bba32e2` (wave 4 as built,
  before your wave 4 answers) on the left and the working tree on the right, light and dark, at 1280 and
  375 (a 375 page shot is a full-page capture, which drops the touch pointer for the capture in both
  trees; the in-use sheets show touch). `01` to `08` are pages (operations for the ops pages and the
  task page); `10` and `11` the two new pages; `12` to `17` are "in use" (the board dragged by the mouse
  and by the keys with its Annuler toast, the board at 375 a column a screen, the grid's keys and
  in-cell editing, the grid at 375 as a list of records, the static board, the toolbar); `18` the fixes;
  `19` the date picker's two wave 4 answers; `20-compare-*` each migrated part's compare block (the
  frozen v4.3.0 part beside the v5.0.0 one, light and dark, 1280 and 375); `21` the `render` rows; a
  `30-wb-changed-*` sheet is a workbench page before and after, cut to the rows that changed (a block
  added at the top moves the whole page, so the cut then starts at the top); a `40-wb-new-*` sheet is a
  new workbench page.
- Screenshots the slices took, in the session scratchpad (a reboot can clear it):
  `C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w5/w5-s1/shots/`,
  `.../w5/w5-s2/shots/`, `.../w5/w5-s3/shots/`, `.../w5/w5-s4/shots/`, `.../w5/merge/shots/`,
  `.../w5/w5-s5/shots/` and `.../w5/fix/`.

## A walk-through, page by page

The plan's checklist (section 9). Each stop, then `&theme=dark` and `&viewport=mobile&frame=1`.

1. The compare blocks: each page draws the frozen v4.3.0 Radix part beside the v5.0.0 Base UI one, open
   in a frame and live below it. They must look the same; press, Tab, Escape and click outside in each.
   http://localhost:3000/?component=checkbox&quadrants=1 ,
   http://localhost:3000/?component=task-check&quadrants=1 ,
   http://localhost:3000/?component=switch&quadrants=1 ,
   http://localhost:3000/?component=slider&quadrants=1 ,
   http://localhost:3000/?component=tabs&quadrants=1 ,
   http://localhost:3000/?component=dialog&quadrants=1 ,
   http://localhost:3000/?component=sheet&quadrants=1 ,
   http://localhost:3000/?component=confirm-dialog&quadrants=1 ,
   http://localhost:3000/?component=select&quadrants=1 and
   http://localhost:3000/?component=tooltip&quadrants=1 .
2. The `render` rows (a link or another element drawn by the part):
   http://localhost:3000/?component=button&quadrants=1 ,
   http://localhost:3000/?component=badge&quadrants=1 ,
   http://localhost:3000/?component=pressable&quadrants=1 ,
   http://localhost:3000/?component=skeleton&quadrants=1 ,
   http://localhost:3000/?component=nav-item&quadrants=1 and
   http://localhost:3000/?component=link-tabs&quadrants=1 .
3. The job board, http://localhost:3000/?page=ops-board&design=operations : drag J-2427 to Quote sent,
   then Annuler; drag within a column; drop outside (nothing moves). Space on a card, the arrows, Space;
   Escape cancels; Ctrl+Z after a move (the focus stays on the card). S picks a column. Use S to put four
   jobs into In production: "7 / 6 Full" and "454 pieces". Open Picked up (folded). Click a card: the
   peek; J and K inside it. A, then Escape. At 375
   (http://localhost:3000/?page=ops-board&design=operations&viewport=mobile&frame=1): the columns scroll
   one at a time; a long press drags (Chrome's device mode); "•••" then "Move to…". Also
   http://localhost:3000/?component=board&quadrants=1 .
4. The cost lines, http://localhost:3000/?page=ops-costs&design=operations : the arrows; Enter or F2;
   type to replace; Enter commits and moves down; Tab; Escape; Delete; copy and paste; "Digitizing, cap
   logo" is refused after a moment (its value goes back); "Setup and proof" is locked (on invoice
   F-1042): type on it and read the reason under the cell; Ctrl+Z, then Ctrl+Shift+Z ("Rétabli"); the
   header menu (sort, group, hide); drag a column wider and reload; scroll sideways (the Line header
   stays on top); Add a line, then Escape ("Required"); the sums. At 375
   (http://localhost:3000/?page=ops-costs&design=operations&viewport=mobile&frame=1): the list and the
   drawer; type -3 in Qty. Also http://localhost:3000/?component=edit-grid&quadrants=1 .
5. The job queue, http://localhost:3000/?page=ops-queue&design=operations : Ctrl+K (the command menu,
   now a Base UI Dialog); a picker inside a dialog, Escape closes the picker first, then the dialog, and
   the focus goes back to the trigger. At 375
   (http://localhost:3000/?page=ops-queue&design=operations&viewport=mobile&frame=1), "Menu" opens the
   navigation Sheet.
6. A consumer's own Radix dialog with our popups inside:
   http://localhost:3000/fixtures.html?fixture=overlay-nesting&host=radix&widget=select .
7. A toast over a drawer's footer at 375:
   http://localhost:3000/fixtures.html?fixture=overlay-nesting&host=drawer&widget=toast&footer=1 in
   Chrome's device mode at 375 wide (the fixtures page has no `&viewport` or `&frame`); open the drawer,
   press Archive: the toast's Annuler is above the footer button.
8. The static board: http://localhost:3000/?component=page-canvas&design=presentation , section "Où en
   sont les commandes" (`examples/static-catalog.html`).
9. Forced colours (Chrome DevTools, Rendering, "Emulate CSS media feature forced-colors: active") on
   ops-board (a card's edge, a lifted card, the column it will land in) and ops-costs (the active cell,
   the editor, an invalid figure).
10. The approval tool: the "Approvals" link beside the UDesign name at the top of
    http://localhost:3000/?page=system opens the list of sets.
11. Your wave 4 answers, built in this pass: the record's phone trail
    (http://localhost:3000/?page=ops-record&design=operations&viewport=mobile&frame=1), January dates on
    the phone queue, the peek's due date
    (http://localhost:3000/?page=ops-queue&design=operations&item=J-2418) and the date picker's Effacer
    and "Essayez :" line (http://localhost:3000/?component=date-picker&quadrants=1 , open a date).

## 1. Visible changes, one line each

Approve or reject each line. In brackets: the plan item, then its record. "Fix list" is the skeptic's
confirmed list that the fix pass built (its item number).

### The parts on Base UI

1. Checkbox looks and works as in v4.3.0; a box that starts indeterminate leaves that state on its first
   press, as before. (W5-06, D-109, Δ-222) http://localhost:3000/?component=checkbox&quadrants=1 ,
   sheets `contact/20-compare-checkbox.png`, `contact/30-wb-changed-checkbox.png`
2. TaskCheck looks and works as in v4.3.0. (W5-06, Δ-222)
   http://localhost:3000/?component=task-check&quadrants=1 , sheets `contact/20-compare-task-check.png`,
   `contact/30-wb-changed-task-check.png`
3. Switch looks and works as in v4.3.0. (W5-07, Δ-222)
   http://localhost:3000/?component=switch&quadrants=1 , sheets `contact/20-compare-switch.png`,
   `contact/30-wb-changed-switch.png`
4. Slider looks as in v4.3.0; its fill runs from the start to the value, as Radix drew it. (W5-07,
   Δ-222) http://localhost:3000/?component=slider&quadrants=1 , sheets `contact/20-compare-slider.png`,
   `contact/30-wb-changed-slider.png`
5. Tabs look as in v4.3.0; a disabled tab now takes the focus (the arrows stop on it) but never opens.
   (W5-07, Δ-223) http://localhost:3000/?component=tabs&quadrants=1 , sheets
   `contact/20-compare-tabs.png`, `contact/30-wb-changed-tabs.png`
6. Dialog looks as in v4.3.0 and slides and fades the same. (W5-08, Δ-225)
   http://localhost:3000/?component=dialog&quadrants=1 , sheets `contact/20-compare-dialog.png`,
   `contact/30-wb-changed-dialog.png`
7. Sheet looks as in v4.3.0 and slides the same. (W5-08, Δ-225)
   http://localhost:3000/?component=sheet&quadrants=1 , sheets `contact/20-compare-sheet.png`,
   `contact/30-wb-changed-sheet.png`
8. ConfirmDialog looks as in v4.3.0 and never closes on a press outside; its page gains a compare block,
   whose note says why only v5's frame rings Annuler (a frame opened with no press). (W5-09, W5-28,
   Δ-226, Δ-245, fix list 24) http://localhost:3000/?component=confirm-dialog&quadrants=1 , sheets
   `contact/20-compare-confirm-dialog.png`, `contact/30-wb-changed-confirm-dialog.png`
9. Select looks as in v4.3.0, and highlights the chosen item when its list opens (Radix did not).
   (W5-11, Δ-228) http://localhost:3000/?component=select&quadrants=1 , sheets
   `contact/20-compare-select.png`, `contact/30-wb-changed-select.png`
10. Tooltip waits 400ms on a mouse hover and opens at once on a keyboard focus; a focus after a click no
    longer opens it. (W5-12, Δ-229) http://localhost:3000/?component=tooltip&quadrants=1 , sheets
    `contact/20-compare-tooltip.png`, `contact/30-wb-changed-tooltip.png`
11. The `render` row on six pages: Button, Badge, Pressable, Skeleton, NavItem and LinkTabs drawn as a
    link or another element; a pending Button drawn as a link shows its spinner too. (W5-04, Δ-220)
    http://localhost:3000/?component=button&quadrants=1 (and badge, pressable, skeleton, nav-item,
    link-tabs), sheets `contact/21-render-rows.png`, `contact/30-wb-changed-button.png`
12. The queue's and the record's navigation gain "Board" and "Costs", and the command menu goes to both.
    (W5-01) http://localhost:3000/?page=ops-queue&design=operations , sheets
    `contact/01-ops-queue-before-after.png`, `contact/03-ops-record-before-after.png`

### The job board

13. The job board: the queue's jobs as white cards in stone columns, one per status, no border; a card
    shows its title, its due date or Overdue, and its owner. (W5-18, D-111, Δ-233)
    http://localhost:3000/?page=ops-board&design=operations , sheets `contact/10-ops-board-new.png`,
    `contact/12-use-board-1280.png`
14. Drag by the mouse: a press that moves 4px lifts a copy, the cards make room, the board scrolls at
    its edges, a drop applies at once with the 8s Annuler toast; a drop outside or Escape cancels.
    (W5-16, D-111, Δ-231) http://localhost:3000/?page=ops-board&design=operations , sheet
    `contact/12-use-board-1280.png`
15. The keys: one Tab stop for the cards; J, K and the arrows move; Space lifts, the arrows carry, Space
    drops, Escape cancels; S picks a column, A the owner, Shift+F10 the card's menu. The focus stays on
    the card after Ctrl+Z, after folding or opening a column, after A then Escape, and J and K work from
    inside the peek. (W5-16, Δ-231, fix list 2, 3, 4, 23)
    http://localhost:3000/?page=ops-board&design=operations , sheet `contact/12-use-board-1280.png`
16. Columns: In production has a limit of 6 ("7 / 6", "Full" in the warning tone) and its pieces summed
    on a second line; Picked up starts folded to a strip and still takes a drop; the target column's ring
    now closes over its sticky header. (W5-16, W5-18, D-111, Δ-233, fix list 19)
    http://localhost:3000/?page=ops-board&design=operations , sheets `contact/10-ops-board-new.png`,
    `contact/40-wb-new-board.png`
17. At 375 the board shows one column a screen and snaps to the next; a long press drags; "•••" then
    "Move to…" moves a card without a drag. (W5-16, W5-18, Δ-233)
    http://localhost:3000/?page=ops-board&design=operations&viewport=mobile&frame=1 , sheet
    `contact/13-use-board-375.png`
18. The Board's workbench page. (W5-16, D-111) http://localhost:3000/?component=board&quadrants=1 , sheet
    `contact/40-wb-new-board.png`
19. The static board `ud-board` in the static catalog, "Où en sont les commandes"; it takes a Tab stop so
    the keys can scroll it. (W5-17, Δ-232, fix list 20)
    http://localhost:3000/?component=page-canvas&design=presentation , sheet `contact/16-static-board.png`

### The cost lines

20. The cost lines page: job J-2431's 10 lines in an edit grid, the sums at the foot, a lock on the
    invoiced line; the columns are narrower so every header fits in the 1200 preview. (W5-23, D-112,
    Δ-237, fix list 22) http://localhost:3000/?page=ops-costs&design=operations , sheets
    `contact/11-ops-costs-new.png`, `contact/14-use-grid-1280.png`
21. The grid's keys and in-cell editing: the arrows, Home and End, Enter or F2, a typed key replaces,
    Enter commits and moves down, Tab, Escape, Delete, copy and paste; the save shows at once with its 8s
    Annuler toast; scrolled sideways, the Line header stays above the others. (W5-21, D-112, Δ-235, fix
    list 5) http://localhost:3000/?page=ops-costs&design=operations , sheet `contact/14-use-grid-1280.png`
22. A refused save puts the value back and says why; a key or a press on the locked line shows its
    reason under the cell; Add a line, then Escape, marks the new line Required. (W5-21, D-112, Δ-237,
    fix list 8, 21) http://localhost:3000/?page=ops-costs&design=operations , sheet
    `contact/14-use-grid-1280.png`
23. The header menu (sort, group, hide), Display to bring a column back, and widths by drag or
    Alt+arrows, kept after a reload. (W5-21, D-112) http://localhost:3000/?page=ops-costs&design=operations ,
    sheet `contact/14-use-grid-1280.png`
24. At 375 the grid is a list of lines with its totals, 25 a page; a line opens a full drawer that edits
    as the grid does; its figure fields are 16px with the number keyboard, and a bad figure keeps the
    field open with its message. (W5-22, Δ-236, fix list 6, 7)
    http://localhost:3000/?page=ops-costs&design=operations&viewport=mobile&frame=1 , sheet
    `contact/15-use-grid-375.png`
25. The edit grid's workbench page. (W5-21, D-112) http://localhost:3000/?component=edit-grid&quadrants=1 ,
    sheet `contact/40-wb-new-edit-grid.png`
26. Redo: Ctrl or Cmd+Shift+Z, or Ctrl+Y, outside a field, redoes the last undone change and says
    "Rétabli : …". (W5-24, Δ-238) http://localhost:3000/?page=ops-costs&design=operations (change a Qty,
    Ctrl+Z, then Ctrl+Shift+Z), sheet `contact/14-use-grid-1280.png`

### Fixes and the showcase

27. A toast in a phone drawer shows above the drawer's footer, so its Annuler can be pressed. (Δ-227)
    http://localhost:3000/fixtures.html?fixture=overlay-nesting&host=drawer&widget=toast&footer=1 (device
    mode, 375), sheet `contact/18-fixes.png`
28. The ghost Picker's hover fill reaches 8px past the property column on the right too, as on the left.
    (W5-28, Δ-245) http://localhost:3000/?page=ops-record&design=operations , sheet `contact/18-fixes.png`
29. In forced colours the grid no longer draws a box round every cell, the active cell's ring is
    Highlight, and the board's cards, lifted card and target column keep a system colour. (W5-28, Δ-245)
    http://localhost:3000/?page=ops-costs&design=operations (DevTools forced colours), sheet
    `contact/18-fixes.png`
30. The showcase's toolbar gains "Approvals" beside the UDesign name. (D-114)
    http://localhost:3000/?page=system , sheet `contact/17-toolbar-approvals.png`
31. The workbench's frames load three at a time, nearest first, with a "Reload frame" button on one still
    loading after 15 seconds, so a page of 28 frames loads on the dev server. (fix list 9)
    http://localhost:3000/?component=dialog&quadrants=1 , sheet `contact/30-wb-changed-dialog.png`

### Your wave 4 answers, built in this pass

32. The record's phone trail: lucide's ChevronLeft before "Job queue", in place of the text arrow you
    marked ("Yes but the arrow icon is not a propre i on it doesnt look good"). (w4-record-top, Δ-210)
    http://localhost:3000/?page=ops-record&design=operations&viewport=mobile&frame=1 , sheet
    `contact/03-ops-record-before-after.png`
33. Question 117, option b: no year on a date within 6 months, so January dates read "Wed, Jan 20".
    (D-99) http://localhost:3000/?page=ops-queue&design=operations&viewport=mobile&frame=1 , sheet
    `contact/01-ops-queue-before-after.png`
34. Question 121, option b: the peek's due date is a borderless ghost DatePicker. (D-100, Δ-210)
    http://localhost:3000/?page=ops-queue&design=operations&item=J-2418 , sheet
    `contact/02-ops-queue-peek-before-after.png`
35. Question 126, option b: under 768px Effacer sits beside the presets, no scroll needed. (D-100,
    Δ-213) http://localhost:3000/?component=date-picker&quadrants=1 (open a date in the phone frame),
    sheet `contact/19-date-picker-q126-q131.png`
36. Question 131, option b: the line under the typing field reads "Essayez : demain, ven., 19 déc."
    ("Try: tomorrow, fri, dec 19"). (D-100, Δ-203) http://localhost:3000/?component=date-picker&quadrants=1
    (open a date), sheet `contact/19-date-picker-q126-q131.png`

### No change on screen (approve as a batch)

37. `asChild` is gone from every registry part; `scripts/codemod-v5.mjs` converts a product's code, and
    now also reports `data-state` in a string in any source file and rewrites TaskCheck's state classes.
    (W5-19, W5-25, Δ-234, Δ-239, fix list 11, 12)
38. `core` installs Base UI and sonner, no Radix, and holds the menus, pickers, the Toaster, the command
    menu, the peek, TimeField and EditableText. (W5-26, D-109, Δ-240)
39. `ResponsiveCollection` mounts only the layout that fits, by default. (W5-27, Δ-241)
40. A popup opened inside a registry Dialog or Sheet now sits beside it in the page, not inside it.
    (W5-10, Δ-227)
41. A tooltip's trigger no longer makes Chromium restyle a whole list page through `:has()`, and the
    guard test reads every `:has()` form. (W5-28, Δ-245, fix list 18)
42. The static board names each card's owner for a screen reader, as the React card does. (Δ-232, fix
    list 10)
43. The records and notes the skeptic corrected: the `--overwrite` step replaced by a merge of the files
    a product owns, the Boutique and GlobalVision notes, D-89, D-58, D-76 and D-85 named where they are
    amended, the Tooltip prop names renamed by hand, the release notes trimmed. (fix list 1, 13 to 17,
    26 to 33)
44. Question 122, option b: Breadcrumbs takes `linkAs` for a product's own link; question 124, option b:
    a screen reader hears the record title's label as a hint. (D-102, Δ-205, D-97)
45. The tests: the board and the grid in three engines, forced colours, the restyle traces in three
    engines, the nesting checks for every host. (W5-13, W5-28, Δ-230, Δ-245)

### Added after the final check (d9b7f1c)

79. ConfirmDialog's neutral tone: the accent confirm for a step that cannot be taken back or sends
    something outside the app and deletes nothing, such as placing an order; deletes stay red, and a step
    that can be undone uses the 8s Annuler toast instead, with no confirm. You chose the rule in chat on
    2026-12-16 ("Neutral confirm, only when it can't be undone (Recommended)"); this checks how it looks.
    (D-115) http://localhost:3000/?component=confirm-dialog&quadrants=1 , example "Open, neutral",
    pictures `approvals/wave-5/confirm-neutral-*.png`
80. Field's grouping parts: `FieldSet`, `FieldLegend`, `FieldGroup` and `FieldTitle`, with shadcn's names
    and props; the workbench page gains four examples. (Δ-246)
    http://localhost:3000/?component=field&quadrants=1
81. No change on screen (in the batch with 37 to 45): `udesign-check` no longer flags the registry's own
    `pagination.tsx`; `ud-pagination`'s press now counts for its plain buttons. (Δ-246)

## 2. Defaults taken without asking

Answer yes or no. A no reverts that default only.

### The lead's readings

46. `core` takes the items whose only reason to stay out was Base UI or sonner; Board stays out as one
    screen's part, as DataTable does? (D-109, Δ-240)
47. The approval tool's page is showcase tooling, so ban 27 (AppShell) does not apply to it? (D-114)
48. Until you answer question 70, D-110 reads (a): no change for overlays on a page with a classic
    scrollbar? (D-110)

### The planner's readings (plan section 10)

49. Space lifts a card for a keyboard move, and S moves it by picking a column (D-86's S kept)?
    (D-111)
50. Limits are advisory: a drop over the limit is allowed and shows "Full"? (D-111)
51. A press that moves 4px drags; a click opens the peek; order within a column is priority? (D-111)
52. `ud-board` is a CSS-only static twin, against the roadmap's "No", for Shop Floor's press capacity?
    (Δ-232)
53. One toast per grid edit, replacing the last; every edit stays undoable with Ctrl+Z? (D-112)
54. Choice cells use NativeSelect; widths change by Alt+arrows on a header or by dragging? (D-112)
55. The Radix devDependencies and the frozen v4 copies leave after your approval, in v5.1.0? (Δ-221)

### The slices' readings

Each written in its own entry and marked "slice's reading". Approve each slice as a batch, or name the
one to revert.

56. Slice 1 (Δ-220 to Δ-224): Button `pending` works under `render`; Button and Pressable add no `type`
    of their own; the dark card hover #38322a in presentation; `keepMounted` for `forceMount`; a disabled
    tab focusable; the Slider's fill from its start; an indeterminate box leaving that state on its first
    press; Board after Queue and Costs after Invoices in the nav?
57. Slice 2 (Δ-225 to Δ-230): popups in `<body>`; the Select's "popper" position and its value type; the
    Tooltip's role and mapped props; Tab closes a ContextMenu in a dialog; the Select's `data-held`
    press; `DialogModal` no longer exported?
58. Slice 3 (D-111, Δ-231 to Δ-234): corners `--radius-lg`; a column's "+" and "•••" keep their own Tab
    stops; the count said inside the heading; S puts the card at the top; Picked up folded; only Draft
    quote has "+"; the sum on its own line; an empty column says "Aucune commande" under its header; the
    words follow the page's language; the codemod's choices?
59. Slice 4 (D-112, Δ-235 to Δ-238): a toggle cell is a Checkbox; the phone drawer's Close in its
    header; the grid's scroll region not a Tab stop; the refused line is "Digitizing, cap logo"; widths
    160, 64 to 640; a redo pressed while the undo still saves does nothing; the grid binds no J and K?
60. Slice 5 (Δ-239 to Δ-245): all three cut-line items moved to v5.1.0; the codemod reports
    `render={expression}`; the compare blocks' v4 side composed with `asChild`; the ghost Picker's
    width; the Firefox and WebKit restyle legs check what they can; the Approvals link beside the name,
    not among the controls; the ConfirmDialog compare names Cancel "Annuler"; the grid's cells draw no
    outline at rest?

### The merge and the fixes after the skeptic

61. The merge: the edit grid folded into DESIGN.md "Boards and grids"; every Dialog, Sheet and Drawer's
    toast slot at `--z-toast`; the codemod writes `data-[selected]:` on a `SelectItem`; the workbench's
    own axe check skips its frames; the ToggleGroup test waits for its transition?
62. The frames load through a queue (3 at once, nearest first) without `loading="lazy"`, since a lazy
    frame far down would hold its turn and block the ones after it? (fix list 9)
63. On the board, J and K pressed with the focus on the page (not a card) also move the focus to the
    card; the column menu gives the focus back to its trigger unless Collapse was picked? (fix list 3,
    4)
64. In the grid, the note under a locked cell is hidden from screen readers (the live region already
    says it), and an empty required cell shows "Required" only while it is the active cell? (fix list
    8, 21)
65. Question 117 also hides the year on a date up to 6 months behind? (D-99, lead's reading)
66. "Essayez :" keeps a no-break space before the colon, and the English line keeps the option's
    lowercase "fri, dec 19"? (Δ-203)
67. The approved records D-100, D-102, Δ-205 and Δ-210 now describe what is built, each saying what it
    was before; question 131's answer was recorded through the tool's own answer route, stamped when it
    was recorded, not when you wrote it? (fix pass)

### The verify pass

68. Your wave 4 answers built in this pass (items 32 to 36) are approved here, in wave 5's set, since
    wave 4's set is already answered?

## 3. Questions for you

Each with its options, the recommended one first; "as built" marks what the pages show today.

69. **Totals while a figure saves.** In the grid, while a changed figure saves (about a second), the
    line's Total and the footer keep the saved figures: Qty 24 to 30 shows 30 while the Total and the
    footer stay $153.60 and $780.50 until the save returns. (a) Count it at once and go back on a
    refusal, as a spreadsheet does (Recommended). (b) Keep the saved figures until the save returns, as
    built.
70. **A Dialog, Sheet or Select on a page that scrolls, on a desk with a classic scrollbar** restyles
    the whole page as it opens and as it closes (D-110: a Select on a long page, about 10,400 elements a
    cycle against 2,190 on v4.3.0). (a) Accept it, as built (Recommended by the lead): no change;
    NativeSelect stays the choice for dense grids and phones. (b) `scrollbar-gutter: stable` on `<html>`
    in operations only (amends D-85): under 115 elements a cycle, but a 15px empty band on the right of a
    Windows desk when the page does not scroll.
71. **`asChild` removed outright in v5.0.0.** The records quote you, 2026-12-15: "Remove it; the
    codemod converts (Recommended)", but no answers file holds it. (a) Yes, removed outright, as built
    (Recommended). (b) Keep a deprecated alias until v6.
72. **Presence** (a dot or a stack of who else is viewing a record, which departs from D-64: an avatar
    never stands alone). The records quote you, 2026-12-15: "Build it in v5.1.0" (D-113), but no answers
    file holds it, and nothing is built. (a) Yes, build it in v5.1.0 under D-113, its terms in the v5.1.0
    plan (Recommended: what the records say you chose). (b) Leave it out.
73. **The owner on a board card** is an initial alone; approved D-64 and D-104 say the name always
    stands beside an avatar. (a) Show the first name beside the initial, as the queue row does
    (Recommended: it follows the approved rule). (b) Keep the initial alone on board cards, as built,
    and amend D-64 for them.
74. **`core` grows** by the Base UI items and sonner: 231.3 KB gzip with every part imported, about
    what GlobalVision ships once it has those items installed by name (233.4). (a) As built
    (Recommended). (b) Keep the v4 list and install those items by name.
75. **`ResponsiveCollection` mounts one layout by default** (`mount="one"`), and the codemod keeps old
    call sites on `"both"`. (a) As built (Recommended). (b) Keep `"both"` the default.
76. **No code on a board card** (Labels E sends it to the peek; the spec put "ID in mono 13" on the
    card). (a) As built (Recommended). (b) The code on the card.
77. **The card's hover tone**: light #faf8f5; dark #2b2722 in operations, #38322a in presentation.
    (a) As built (Recommended). (b) Another step.
78. **The held items ride v5.1.0** ("More (n)" for saved views, virtual ListRows, `static-admin.html`
    and the Python helpers): (a) Yes, as cut (Recommended). (b) Build them before v5.0.0 ships.

## 4. Held items, later items and open issues

### Held, not built (cut to v5.1.0)

Slice 5's cut line, in the brief's order, all three past its time:

- **"More (n)" for saved views** (W5-30, Δ-242): at 375 the queue's fourth view tab is still cut off
  ("Embr…"). The `ops-queue` 375 baselines did not move.
- **ListRows' virtual mode** (W5-31, Δ-243; W3-15 stays open in D-89).
- **`showcase/static-admin.html` and the Python helpers** `list_row()`, `link_tabs()`,
  `pagination()`, `breadcrumbs()`, `description_list(dense=)` and `board()` (W5-32, Δ-244).

### Later

- Presence (D-113), v5.1.0, if you confirm it (question 72).
- The Radix devDependencies (`@radix-ui/react-checkbox`, `-dialog`, `-select`, `-slider`, `-slot`,
  `-switch`, `-tabs`, `-tooltip`) and the ten frozen v4 copies in `showcase/src/workbench/v4/` leave
  after your approval, in v5.1.0; `@radix-ui/react-slot` is imported by nothing already. The v4
  keyframes go with them.
- The IconButton page's tooltip restyle (open issue 1), v5.1.0.
- Wave 4's later items not taken up: Δ-195's last two due marks (`OpsTable.tsx`, the task tool's
  `DueMark`), the phone peek's swipe dead band, TimeField's list reopened within 200ms, a static twin
  for DatePicker and TimeField.

### Open issues

1. **The IconButton page's tooltip still restyles about 1,800 elements a cycle in Chromium.** Slice 5
   removed the cause slice 2 found (`data-popup-open` read inside `:has()`), but a tooltip's open and
   close still restyle about 665 elements each on that page through other `:has()` rules, such as
   `.ud-filter-chip:has(:disabled) > *`. For v5.1.0 (Δ-245).
2. **The restyle trace's Firefox and WebKit legs run with overlay scrollbars** (0px): neither engine
   takes a classic scrollbar headless here. They check the scroll, the sideways shift and what the lock
   leaves; the classic 15px case is Chromium's leg (Δ-245).
3. **The verify pass's full run** (section "Final test count"): the failures and the flaky tests it
   found are listed there.
4. **A dialog of a product's own on Radix** (GlobalVision) under the command menu keeps its focus trap
   until the product moves it to the registry Dialog (Δ-227).
5. **The WebKit tap on a Select option at 375** stays a named `test.fixme`; unconfirmed on an iPhone.
6. **Base UI moves the focus into a dialog one frame after it opens** (Radix did it at once); a test
   waits for it.
7. **A redo pressed while the undo's save is still pending does nothing** (Δ-238).
8. **Chromium reads a stray space before the hidden count's comma** in a board column's name ("In
   production , 7 of 6 jobs, full"); harmless.
9. **The workbench's "inside a dialog" frames still say a popup "portals into the dialog"** (and "into
   the sheet"): ten sentences in the Combobox, ContextMenu, Menu, Picker and Popover pages
   (`showcase/src/workbench/specs/`), wrong since Δ-227 put those popups in `<body>` beside the
   dialog. Found by the verify pass; not changed here.
10. **In those frames the dialog now sits 8px lower and is 16px shorter** than in v4.3.0 (most
    likely v4 counted the popup's node, portalled inside the dialog, as one more row of its gap), so
    in the 420px frame the Combobox's list now opens above its field, over the dialog's title
    (`contact/30-wb-changed-combobox.png`). A frame artefact: in a window there is room below. Menu,
    Popover, Picker and ContextMenu show the same 8px shift only.
11. **The codemod turns `<SheetClose asChild><Link …/></SheetClose>` into
    `<SheetClose nativeButton={false} render={<Link …/>} />`**, and Base UI then gives that link
    `role="button"`: it stops being a link to a screen reader. The same holds for DialogClose and the
    triggers. This repository's example had it (fixed in the verify pass); a GlobalVision or Boutique
    phone nav that closes its sheet this way would too. Found by the verify pass; fixed by the lead before
    the package went to GlobalVision: the codemod now leaves `asChild` on a Dialog or Sheet trigger or
    close that wraps a link, and reports the line with the hand fix (Δ-234).

### Release order

v3.10.0, then v4.0.0, v4.1.0, v4.2.0, v4.3.0 and v5.0.0, each on your go-ahead. Nothing is tagged.

## Screenshot baselines regenerated in this wave

Each was regenerated only after reading its diff.

| Step | Baselines | Reason |
| --- | --- | --- |
| Slice 1 | `ops-queue-1440` and `ops-record-1440`, four quadrants each (8) | the sidebar gains Board and Costs |
| Slice 2 | none | |
| Slice 3 | `board-matrix` (new); `ops-board-1440` and `ops-board-375`, four quadrants each (8, new) | the new board pages |
| Slice 4 | `edit-grid-matrix` (new); `ops-costs-1440` and `ops-costs-375`, four quadrants each (8, new) | the new grid pages |
| Merge | none | |
| Slice 5 | `edit-grid-matrix` | the grid's cells lost their transparent outline at rest (forced colours, Δ-245); only the text antialiasing of one locked row moved |
| Fixes | `board-matrix`; `ops-costs-1440` (4); `ops-queue-1440` (4) | the drop ring closes over the sticky header (fix list 19); narrower cost columns (fix list 22); no year on January dates (q117) and a borderless due date in the peek (q121) |
| Verify | none | every baseline passed unchanged in the full run |

## Final test count

Run by the verify pass on the working tree (2026-12-16), 4 Playwright workers (the PC had 1.2 to 4.8 GB
free):

- `npm run build`, `npm run build:registry`, `npm run typecheck:registry`, `npx tsc --noEmit -p .`,
  `npm run build-showcase`: all pass.
- `npm test`: node tests 327 (325 pass, 2 skipped, 0 fail); the registry contract passed for 80 items;
  Vitest 63 files, 1,090 passed.
- `npx vitest run`: 63 files, 1,090 passed. `node bin/udesign-check.mjs showcase/src`: 0 findings in 146
  files. `node scripts/lint-design.mjs`: 0 errors, 0 warnings. `node --test tests/contrast.test.mjs`:
  155 of 155.
- `E2E_PORT=4243 E2E_WORKERS=4 npm run validate`: every step passed up to the full Playwright suite
  (`npm run test:registry-install` included), which ran 1,739 tests in 55.0 minutes: 1,690 passed, 43
  skipped, 6 failed.
  - **data-table W3-14** (the 10,000-row first render under load): flaky, as every slice saw. It
    passed in the rerun of the failures.
  - **layout-audit, "operations on a phone: the sidebar hides and the same nav opens in a sheet"**: a
    real failure. Slice 5's hand edit of `examples/operations-queue.tsx` rendered each nav link through
    `<SheetClose nativeButton={false}>`, and Base UI gives that link `role="button"`, so the sheet held
    buttons, not links with `aria-current="page"`. Fixed by the verify pass: the sheet is controlled and
    each link closes it on click (Δ-239 says so now).
  - **workbench-card, "at 375px ... every control is 44px", four pages**: a real failure since slice 1
    (W5-06), not one from before wave 5. Base UI's hidden 1px form input beside a Checkbox was counted
    as a control. Fixed by the verify pass in the test, as slice 1 had done in
    `workbench-controls.spec.ts`: an `aria-hidden` input is no target.
- `npx playwright test --last-failed`: 6 of 6 passed. `layout-audit.spec.ts` whole after the fix: 29 of 29.
- The two failures slice 2 had marked as older than this slice, the workbench-table sortable header and
  the forced-colours Picker outline, passed in the full run.
- `npx vitest run tests/components/approvals-validate.test.ts` (with `approvals/wave-5.json`): 19 of 19.
- `npm test` again after the verify fixes and `approvals/wave-5.json`: node tests 327 (325 pass, 2 skipped,
  0 fail), registry contract 80 items, Vitest 63 files, 1,091 passed (the new approvals file adds one).
  `npx tsc --noEmit -p .`: passes.
