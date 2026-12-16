# Wave 4 approval list

Status: for Kaleb's review, nothing approved. Written 2026-12-15 for ECH-527 after the build of wave 4,
"Records" (v4.3.0), on `feat/v4-waves`: slice 1 is committed there (`fc1bbec`), slices 2, 3 and 4 too
(their merges and the integration commit `c071a26`); slice 5, the fixes after the skeptic (Δ-218) and
the verify pass are the uncommitted working tree on top.
Wave 3 (v4.2.0), wave 2 (v4.1.0), wave 1 (v4.0.0) and wave 0 (v3.10.0) are unreleased below it. Nothing
is released, versioned, tagged or pushed. Every record is `PROPOSED` in `docs/v2/DECISIONS.md` round 30
(D-96 to D-108, Δ-192 to Δ-218) until you approve the pages in the browser, both themes and 375px. The
plan is [`wave-4-plan.md`](wave-4-plan.md); the changelog is `CHANGELOG.md` "Unreleased: v4.3.0".
Waves 3 to 0 have their own lists, [`wave-3-approval.md`](wave-3-approval.md) (approved 2026-12-14 but
the row check, which this wave changed), [`wave-2-approval.md`](wave-2-approval.md),
[`wave-1-approval.md`](wave-1-approval.md) and [`wave-0-approval.md`](wave-0-approval.md). Releasing
waits for your go-ahead: "v3.10.0 before v4.0.0 is fine. Releasing itself still waits for my go-ahead."

Your answers this wave builds, each still waiting for your look in the browser: labels, "E. Show less
(Recommended)" (the peek is the home of code, client, methods and quantity); undo, "Apply now, 8s
Annuler toast (Recommended)" (every edit in the record and the peek); rows (Q2), "Title opens, controls
work (Recommended)"; cards, "No border ever, tone in content (Recommended)"; controls, "32 everywhere on a
mouse (Recommended)"; row lines, "Lists none, tables light (Recommended)"; badges, "A and B". Your
GlobalVision and Boutique answers of 2026-12-13: authority, "per project bans need to be revised. The
design system has more authority so yes for this" (D-106); show less, "Show less is not a requirement
but an incentive so yes most of the time side panel. but no data is lost just as you said" (D-107); the
task rows, "Yes, ECHELON follows it" (D-108); the wrapping button, "Design system adds a wrapping size"
(D-105); the time field, "Design system adds a time field (Recommended)" (D-100); the static product
page, "Build it in wave 4 (Recommended)" (Δ-206). Your review of wave 3 on the row check, "the
checkboxes  deefault dont appear ... so long click to select then checkboxes appear i guess and when
checkboxes appear dont full break the viewe" (W4-34, Δ-215).

Numbering: round 29 ends at D-95, so the plan's D-96 to D-108 keep their numbers. The wave 2 open-issue
fixes took Δ-182 to Δ-191, so the plan's derived Δ-179 to Δ-200 are Δ-192 to Δ-213 here; slice 1 took
Δ-214, and the merge numbered slice 2's own entry Δ-215 and slice 4's Δ-216 and Δ-217. The item added
to slice 2 from your wave 3 review is W4-34 (slice 2's brief called it W4-17, which is the plan's
DatePicker). Slice 5 added no derived entry. The fixes after the skeptic took Δ-218; the next free
number is Δ-219.

## How to check

- Restart the dev server first (`npm run dev`, port 3000): wave 4 adds `react-day-picker` (with
  `date-fns` and `@date-fns/tz`).
- Open each address in light and dark and at 375px. `&theme=dark` switches the theme. A phone link
  uses `&viewport=mobile&frame=1` (a 375 frame); without `&frame=1` the 375 box keeps the window's width
  rules. On a quadrants page (`&quadrants=1`) presentation and operations, light and dark, sit side by
  side. To see a long press, open a phone link in Chrome's device mode (DevTools, the phone icon), since
  a mouse never long-presses.
- The phone frame is an iframe: click inside the page before pressing a key (J, Ctrl+\, Ctrl+K).
- The static catalog is rendered by the page-canvas page (`/examples/static-catalog.html` on port 3000
  serves the showcase itself): http://localhost:3000/?component=page-canvas&design=presentation , with
  `&theme=dark`, and at 375 with `&viewport=mobile&frame=1`. The static product page is served as is:
  http://localhost:3000/static-product.html (dark: `?theme=dark`).
- Contact sheets, one per group, in `C:/Users/Kaleb/WEBDEV/_review/ech527/w4/contact/` (a copy in the
  session scratchpad, `C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w4/verify/contact/`).
  The lines below name them `contact/<file>`. A before and after sheet has `31666be` (wave 3, as you
  approved it) on the left and the working tree on the right, light and dark, at 1280 and 375. The
  `01` to `13` sheets are pages, with operations for the ops pages and the task page and presentation for
  the print page; `02`, `03`, `05`, `06` and `07` are "in use" (the peek opened by a press, J, K and
  Escape; the record edited in place with its Annuler toast; the DatePicker and TimeField open; the
  rail; at 375 the drawer, the long press and "Details"); `14` and `15` are the static pages. A
  `20-wb-changed-*` sheet is a workbench page before and after, cut to the rows that changed (when a
  change at the top moves the whole page, as the wrapped class list does, the cut starts at the top); a
  `30-wb-new-*` sheet is a new workbench page in light and dark, at 1280 and 375, its top 3400px.
- Screenshots the slices took, in the session scratchpad (a reboot can clear it):
  `C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w4/w4-s1/shots2/`,
  `.../w4/w4-s2/shots/`, `.../w4/w4-s3/shots/`, `.../w4/w4-s4/shots/` and `.../w4/s5/shots/`; the
  before and after pairs in `.../w4/w4-s1/diffs2/`, `.../w4/w4-s2/diffs/`, `.../w4/w4-s4/diffs/` and
  `.../w4/s5/diffs/`.

## A walk-through, page by page

The plan's checklist (section 9). Each stop, then `&theme=dark` and `&viewport=mobile&frame=1`.

1. The parts, one page each, with `&quadrants=1`:
   http://localhost:3000/?component=peek&quadrants=1 ,
   http://localhost:3000/?component=property-list&quadrants=1 ,
   http://localhost:3000/?component=editable-text&quadrants=1 ,
   http://localhost:3000/?component=record-layout&quadrants=1 ,
   http://localhost:3000/?component=date-picker&quadrants=1 ,
   http://localhost:3000/?component=time-field&quadrants=1 ,
   http://localhost:3000/?component=due-date&quadrants=1 ,
   http://localhost:3000/?component=relative-time&quadrants=1 ,
   http://localhost:3000/?component=timeline&quadrants=1 ,
   http://localhost:3000/?component=breadcrumbs&quadrants=1 ,
   http://localhost:3000/?component=app-shell-header&quadrants=1 ,
   http://localhost:3000/?component=description-list&quadrants=1 (the dense list),
   http://localhost:3000/?component=avatar&quadrants=1 (the 24px avatar),
   http://localhost:3000/?component=button&quadrants=1 (the "icon and label" and "wrap" blocks),
   http://localhost:3000/?component=card&quadrants=1 ,
   http://localhost:3000/?component=drawer&quadrants=1 ("Full height, phone"),
   http://localhost:3000/?component=steps&quadrants=1 ,
   http://localhost:3000/?component=disclosure&quadrants=1 ,
   http://localhost:3000/?component=nav-item&quadrants=1 (the rail rows),
   http://localhost:3000/?component=app-shell&quadrants=1 ("Rail, 1280px"),
   http://localhost:3000/?component=list-row&quadrants=1 (rest, hover, the frames at 375) and
   http://localhost:3000/?component=context-menu&quadrants=1 (Shift+F10 on a row).
2. The job queue, http://localhost:3000/?page=ops-queue&design=operations : click a row (the peek
   opens beside the list, the focus on its title); J and K (it follows); Enter on the peeked row (the
   record); Escape (the focus back on the row); Back; Copy link; drag the peek's edge wider and reload;
   the facts in the peek; the due chip in the peek (type "demain", a preset, the arrows); the condensed
   activity; Shift+F10 on a row. Narrow the window to 1000: the peek floats over the list's end. At 375
   (`&viewport=mobile&frame=1`, device mode): a tap opens the full-height drawer, Back closes it; a long
   press ticks a row and shows every check, a tap toggles, Back ends it.
3. The record, http://localhost:3000/?page=ops-record&design=operations : the header with "Production /
   Job queue / J-2431", the title (click it, edit, Enter, the 8s Annuler, Ctrl+Z after), Escape on the
   next step; pick a status; owner Rosalie (refused: the error toast and the value back); the due date
   (type "demain", a preset, the keys); the pickup time (type "14h30", then "19:00", which it refuses
   and says why); the Invoice lock and its reason; the Activity tab. At 375: "← Job queue", and
   "Details" closed, then open.
4. Ctrl+\ (Cmd+\ on a Mac) on the queue or the record: the sidebar folds to the rail; hover an icon (its
   name and count); Tab through it (the name shows at once); reload (it stays folded); Ctrl+\ again.
   Narrow the window to 860 with the rail "auto" (not on the ops pages, which keep your choice; see
   http://localhost:3000/?component=app-shell ).
5. The task page with compact density: http://localhost:3000/?page=task&density=compact (36px rows on a
   mouse).
6. http://localhost:3000/static-product.html (and `?theme=dark`, at 1440 and at 375) and the static
   catalog, http://localhost:3000/?component=page-canvas&design=presentation : "Suivi des commandes" (the
   list and the detail), "Où se trouve une page" (the breadcrumbs) and "Suivi de votre commande" (the
   record and its timeline).
7. Dashboard and Analytics: http://localhost:3000/?page=dashboard and
   http://localhost:3000/?page=analytics .
8. Forced colours (Chrome DevTools, Rendering, "Emulate CSS media feature forced-colors: active"): the
   docked peek's seam, today's ring and the chosen day in the DatePicker, the lock on a read-only
   property. http://localhost:3000/?page=ops-queue&design=operations (open the due chip) and
   http://localhost:3000/?page=ops-record&design=operations .

## 1. Visible changes, one line each

Approve or reject each line. In brackets: the plan item, then its record.

### The peek and the lists

1. The peek: a panel beside the list, never modal. Docked from 1024px in its own column with a 1px
   seam; floating over the list's end from 768 to 1023; the full-height drawer under 768. Its header
   holds the position, Previous and Next (K, J), Open the page, Copy link, "•••" and Close. (W4-11,
   D-96, Δ-196 to Δ-198) http://localhost:3000/?component=peek&quadrants=1
   Sheets `contact/30-wb-new-peek.png`, `contact/02-use-queue-peek.png`, `contact/03-use-queue-375.png`
2. The peek's edge resizes it from 360 to 720, kept per person; presentation's peek is held to 360 at
   least (its 20rem token pushed Close out of the header; see question 118). (W4-11, Δ-196)
   http://localhost:3000/?page=ops-queue&design=operations (drag the peek's left edge, reload) and `&design=presentation` ,
   sheets `contact/30-wb-new-peek.png`, `contact/02-use-queue-peek.png`
3. `?item=` in the address: a link opens the peek, opening pushes a history entry, a step replaces it,
   Back closes it. (W4-10, Δ-197)
   http://localhost:3000/?page=ops-queue&design=operations&item=J-2432 ,
   sheet `contact/02-use-queue-peek.png`
4. The job queue's peek is the registry Peek: code, client, methods, quantity, sizes and payment in the
   dense list (show less), the status and owner as Pickers, the due date as a DatePicker chip, the next
   step, the last four activity lines as a condensed Timeline, Archive and Delete in "•••". (W4-15,
   W4-29, Δ-200, Δ-210) http://localhost:3000/?page=ops-queue&design=operations
   Sheets `contact/01-ops-queue-before-after.png`, `contact/02-use-queue-peek.png`
5. The row check: none at rest and no room kept for it. On a mouse from 768px it shows on the row
   pointed at or focused by the keys, and on every row once one is ticked; on touch or under 768px a long
   press (500ms) ticks the row and enters selection mode, where a tap toggles; Clear, Escape and Back end
   it. A phone row is 70px (was 84) and keeps its height with the checks shown. (W4-34, Δ-215)
   http://localhost:3000/?page=ops-queue&design=operations&viewport=mobile&frame=1
   Sheets `contact/03-use-queue-375.png`, `contact/20-wb-changed-list-row.png`, `contact/01-ops-queue-before-after.png`
6. On the queue's phone rows a long press no longer opens the row's menu: it ticks (item 5). The menu
   is still a right click or Shift+F10; on the table a long press still opens it. (W4-34, Δ-215)
   http://localhost:3000/?page=ops-queue&design=operations&viewport=mobile&frame=1 (device mode) ,
   sheet `contact/03-use-queue-375.png`
7. A ContextMenu opened by Shift+F10 or the menu key highlights its first item; the row it acts on keeps
   its hover tone while it is open. (W4-16, Δ-201)
   http://localhost:3000/?component=context-menu&quadrants=1
   Sheet `contact/20-wb-changed-context-menu.png`
8. The dense DescriptionList: 12px muted labels beside the values, stacked under a 20rem container.
   (W4-13, D-98) http://localhost:3000/?component=description-list&quadrants=1
   Sheet `contact/20-wb-changed-description-list.png`
9. The 24px avatar for rows; the queue's owners take it. (W4-14, D-104)
   http://localhost:3000/?component=avatar&quadrants=1
   Sheets `contact/20-wb-changed-avatar.png`, `contact/01-ops-queue-before-after.png`
10. The full-height drawer (`size="full"`). (W4-09, Δ-199) http://localhost:3000/?component=drawer&quadrants=1
    Sheets `contact/20-wb-changed-drawer.png`, `contact/03-use-queue-375.png`

### Dates and times

11. DueDate: one due mark for lists, peeks and records. A row shows the date muted, or a word alone,
    "Bientôt" (1 or 2 days), "Aujourd'hui", "En retard"; overdue is the warning icon and word (Badge B);
    the full form adds the date after the word. (W4-06, D-99)
    http://localhost:3000/?component=due-date&quadrants=1
    Sheets `contact/30-wb-new-due-date.png`, `contact/02-use-queue-peek.png`
12. RelativeTime: "il y a 3 heures", "hier", then the date past 7 days, the full date in its title.
    (W4-06, D-99) http://localhost:3000/?component=relative-time&quadrants=1
    Sheet `contact/30-wb-new-relative-time.png`
13. DatePicker: a chip, ghost or field trigger; the popup has a typed field with what it reads on a live
    line ("demain", "ven.", "19 déc."), four presets, a Monday-first month with today ringed and bold,
    and Effacer; under 768px it opens on the bottom edge, the focus on the month. (W4-17, D-100, Δ-203)
    http://localhost:3000/?component=date-picker&quadrants=1 and
    http://localhost:3000/?component=date-picker&viewport=mobile&frame=1
    Sheets `contact/30-wb-new-date-picker.png`, `contact/05-use-record.png`, `contact/06-use-record-375.png`
14. TimeField: a time typed as people write it ("14h30", "1430", "2:30 pm", "midi"), shown "14 h 30",
    with 15-minute steps opened on the nearest; a time it cannot read keeps its text and says why.
    (W4-18, D-100, Δ-204) http://localhost:3000/?component=time-field&quadrants=1
    Sheets `contact/30-wb-new-time-field.png`, `contact/05-use-record.png`
15. The queue and the record show the registry DueDate ("Overdue", "Today", "Soon" or the date); a date
    in another year shows its year ("Wed, Jan 13, 2027"). (W4-06, Δ-195)
    http://localhost:3000/?page=ops-queue&design=operations and http://localhost:3000/?page=ops-record&design=operations ,
    sheets `contact/01-ops-queue-before-after.png`, `contact/04-ops-record-before-after.png`

### The top of a page, and the rail

16. Breadcrumbs: the ancestors as muted links, the page itself in ink, one line; under 768px only the
    parent, as "← Commandes", 44 high; a crumb may carry a chevron menu of its sibling views. (W4-19,
    D-102, Δ-205) http://localhost:3000/?component=breadcrumbs&quadrants=1
    Sheets `contact/30-wb-new-breadcrumbs.png`, `contact/07-use-header-breadcrumbs-rail.png`
17. AppShellHeader: breadcrumbs, then the actions and the one accent button; the title (the page's
    `<h1>`) with its status and badge; a muted description; the tabs. Under 768px the accent goes full
    width under the title. (W4-20, D-102) http://localhost:3000/?component=app-shell-header&quadrants=1
    Sheets `contact/30-wb-new-app-shell-header.png`, `contact/07-use-header-breadcrumbs-rail.png`
18. The record's top is AppShellHeader: "Production / Job queue / J-2431" ("← Job queue" on a phone),
    "•••" as the actions, the next action as the accent, the title, the status, then the client and the
    due date. (W4-29, Δ-210) http://localhost:3000/?page=ops-record&design=operations
    Sheets `contact/04-ops-record-before-after.png`, `contact/07-use-header-breadcrumbs-rail.png`
19. The queue's top is AppShellHeader: "Production / Job queue" with the search and "+ Filter" on the
    same 44 row; on a phone the title "Job queue" shows as before. (W4-29, Δ-210)
    http://localhost:3000/?page=ops-queue&design=operations
    Sheets `contact/01-ops-queue-before-after.png`, `contact/07-use-header-breadcrumbs-rail.png`
20. The sidebar rail: a toggle first in the header (a ghost icon button, "Collapse the menu" or "Expand
    the menu", Ctrl or Cmd+\) folds the sidebar to a 64px rail of icons; each icon's name and count
    show in a tooltip on its right; the group headings hide, every item shows; the logo shows its mark.
    It stays folded after a reload. Nothing changes under 768px. On the queue and the record only.
    (W4-28, D-103, Δ-210) http://localhost:3000/?page=ops-queue&design=operations , then Ctrl+\
    Sheet `contact/07-use-header-breadcrumbs-rail.png`
21. The rail in the workbench: "Rail, 1280px" on the app shell page (React and static) and two rail
    rows in the nav item matrix. (W4-28, D-103)
    http://localhost:3000/?component=app-shell&quadrants=1 and
    http://localhost:3000/?component=nav-item&quadrants=1
    Sheets `contact/20-wb-changed-app-shell.png`, `contact/20-wb-changed-nav-item.png`

### The record

22. RecordLayout: from 1024px the main column beside a sticky property sidebar of 296px on a 1px rule,
    no card; under 1024px the sidebar folds behind "Details", open from 768px, closed under it. (W4-24,
    D-97, Δ-207) http://localhost:3000/?component=record-layout&quadrants=1
    Sheets `contact/30-wb-new-record-layout.png`, `contact/04-ops-record-before-after.png`, `contact/06-use-record-375.png`
23. PropertyList: each label 12/16 muted over its value, the value a full-width ghost control; an empty
    value names its action ("Add a pickup time"), never a dash; a read-only value shows a lock and its
    reason; a search past 12 properties; the foot "Créée il y a 3 jours par Jules · Modifiée hier".
    (W4-23, D-97, Δ-216, Δ-217) http://localhost:3000/?component=property-list&quadrants=1
    Sheets `contact/30-wb-new-property-list.png`, `contact/05-use-record.png`, `contact/06-use-record-375.png`
24. EditableText: a click, Enter or F2 edits; Enter saves, Escape puts it back; a save shows a spinner;
    a refusal puts the value back with an error toast; Annuler for 8s. (W4-22, D-97)
    http://localhost:3000/?component=editable-text&quadrants=1
    Sheets `contact/30-wb-new-editable-text.png`, `contact/05-use-record.png`
25. The record page on these parts: status, owner and payment as ghost Pickers, the due date as a
    DatePicker, a new "Pickup time" as a TimeField, each applying at once with Annuler and an activity
    line; the Invoice locked with its reason; owner Rosalie refused; the activity as a Timeline in its own
    tab with a comment box; who made and changed it in the foot. The old "Details" card, the files card
    and the empty History tab went. (W4-27, W4-29, D-97, Δ-210)
    http://localhost:3000/?page=ops-record&design=operations
    Sheets `contact/04-ops-record-before-after.png`, `contact/05-use-record.png`, `contact/06-use-record-375.png`
26. The Timeline: days over events on a 2px thread with 32px badges (16px condensed), the older events
    folded behind a button. (W4-26, D-101) http://localhost:3000/?component=timeline&quadrants=1
    Sheets `contact/30-wb-new-timeline.png`, `contact/05-use-record.png`, `contact/02-use-queue-peek.png`
27. Steps and Disclosure in React, the same markup as the static ones; the press screen's step bar is
    Steps. (W4-25, Δ-208) http://localhost:3000/?component=steps&quadrants=1 ,
    http://localhost:3000/?component=disclosure&quadrants=1 and
    http://localhost:3000/?page=ops-floor&design=operations
    Sheets `contact/20-wb-changed-steps.png`, `contact/20-wb-changed-disclosure.png`, `contact/09-ops-floor-before-after.png`

### Buttons, cards and type

28. Button `wrap`: a label on two lines, balanced and centred, for a narrow card. (W4-07, D-105)
    http://localhost:3000/?component=button&quadrants=1
    Sheet `contact/20-wb-changed-button.png`
29. A button's icon is 16px unless it sets its own size, as GlobalVision's copy does. (W4-07, D-105)
    http://localhost:3000/?component=button&quadrants=1 ("icon and label") ,
    sheet `contact/20-wb-changed-button.png`
30. CardDescription may hold a list or a second paragraph (it is a `<div>`). (W4-07, D-105)
    http://localhost:3000/?component=card&quadrants=1
    Sheet `contact/20-wb-changed-card.png`
31. The showcase's body text is in `--font-body` (Geist in presentation); the page headings keep the
    display face. (W4-08, Δ-194) http://localhost:3000/?page=print&design=presentation
    Sheet `contact/13-print-before-after.png`
32. The task tool's rows follow the app's density: 36px compact on a mouse. (W4-03, D-108)
    http://localhost:3000/?page=task&density=compact
    Sheet `contact/10-task-before-after.png`

### Static pages

33. `ud-list-detail`: a list and one record beside it from 1024px, with no script. (W4-12, Δ-202) The
    static catalog's "Suivi des commandes".
    http://localhost:3000/?component=page-canvas&design=presentation ,
    sheet `contact/14-static-catalog.png`
34. `ud-record` and `ud-timeline`, an order and its activity with no script. (W4-24, W4-26, Δ-209) The
    static catalog's "Suivi de votre commande".
    http://localhost:3000/?component=page-canvas&design=presentation ,
    sheet `contact/14-static-catalog.png`
35. `ud-breadcrumbs`, the same markup as the React part. (W4-19, Δ-205) The static catalog's "Où se
    trouve une page".
    http://localhost:3000/?component=page-canvas&design=presentation ,
    sheet `contact/14-static-catalog.png`
36. `showcase/static-product.html`: a Selection System product page in fr-CA on shipped static parts
    only, with the gallery, the swatch and size choices, the size guide, the "Retiré de la sélection"
    toast with Annuler, the measures table, the other products and their filter sheet. (W4-21, Δ-206)
    http://localhost:3000/static-product.html
    Sheet `contact/15-static-product.png`
37. The static rail: `ud-app-shell[data-sidebar="rail"]`, each item's `title` as its tooltip. (W4-28,
    D-103) http://localhost:3000/?component=app-shell (the static frame of "Rail, 1280px")
    Sheet `contact/20-wb-changed-app-shell.png`

### Dashboard and Analytics

38. The Dashboard's client cells are plain text (the status is the row's one box) and its "Responsive
    collection" eyebrow is gone. (W4-31, Δ-212) http://localhost:3000/?page=dashboard
    Sheet `contact/11-dashboard-before-after.png`
39. Analytics' "Tooltip surface" is now the chart's own tooltip, labelled as such, with a caption; the
    tooltip page shows the registry Tooltip beside it; the responsive collection page shows the table at
    1024 beside the cards at 375. (W4-31, Δ-212) http://localhost:3000/?page=analytics ,
    http://localhost:3000/?component=tooltip and
    http://localhost:3000/?component=responsive-collection
    Sheets `contact/12-analytics-before-after.png`, `contact/20-wb-changed-tooltip.png`, `contact/20-wb-changed-responsive-collection.png`

### No change on screen (approve as a batch)

40. `date-core.ts`, `peek-core.ts` and `edit-core.ts`: the dates, the peek's state and the edit's keys
    in plain modules with no React. (W4-05, W4-10, W4-22, Δ-193)
41. `react-day-picker` 10.0.3 installed as a devDependency, never in `core`: 24.7 KB gzip with the
    fr-CA locale and the zone type. (W4-01, D-100, Δ-192)
42. DESIGN.md "Authority" and AGENTS.md: a product rule that conflicts with an approved rule here is
    revised; a tool's quirk stays as a contained deviation marked `DS-GAP: <what> (<why>)`. (W4-03,
    D-106)
43. DESIGN.md "Visual conviction" and "Labels on a row": show less is a strong default and no data is
    lost. (W4-03, D-107)
44. An Undo toast already on screen moves into an opened ConfirmDialog, where Tab reaches its Annuler;
    this was already true, and a test now holds it. (W4-30, Δ-211)
45. The tests: the peek, its drawer, the DatePicker and the TimeField in Chromium, Firefox and WebKit at
    1280 and 375; forced colours; reduced motion; axe on every new page and both ops pages; the known
    gaps written as named `test.fixme` entries. (W4-32, Δ-213)

### After the skeptic (approve as a batch, Δ-218)

- TimeField: typing no longer opens the list; ArrowDown or a press opens it on the step nearest the
  typed time, so typing "10:10" then Enter saves 10:10, never the first step.
  http://localhost:3000/?page=ops-record&design=operations (Pickup time) and
  http://localhost:3000/?component=time-field , sheet `contact/05-use-record.png` ("Pickup time: typed
  10:10, then ArrowDown": 10:00 a.m. is highlighted)
- On the phone queue a long press on a row's status or owner ticks the row and opens no picker; in
  selection mode a tap anywhere on a row, its status included, toggles it.
  http://localhost:3000/?page=ops-queue&design=operations&viewport=mobile&frame=1 , sheet
  `contact/03-use-queue-375.png`
- The peek's due chip reads the word and the date, "Overdue · Wed, Dec 9".
  http://localhost:3000/?page=ops-queue&design=operations&item=J-2423 , sheet `contact/02-use-queue-peek.png`
- The peek's "•••": after Archive the focus is on the next row, after Delete then Cancel on the job's
  row, after Escape back on "•••".
- Forced colours (Windows contrast themes): the row the peek shows keeps a Highlight frame.
- A property group's labels line up with the ungrouped ones.
  http://localhost:3000/?component=property-list , sheet `contact/30-wb-new-property-list.png`
- The record's cleared next step says "Next step cleared"; the workbench wraps a static row's class
  list instead of running it over the specimens. http://localhost:3000/?component=peek , sheets
  `contact/20-wb-changed-button.png` and the other `20-wb-changed-*` sheets (the class list in the left
  column)

## 2. Defaults taken without asking

Answer yes or no. A no reverts that default only.

### The lead's readings of your answers

46. "E. Show less (Recommended)" with "no data is lost": the queue's peek holds every fact that left the
    row, and the due date shows once there, as the chip, not again in the facts list? (D-107, Δ-210)
47. "Apply now, 8s Annuler toast (Recommended)": every edit in the record and the peek applies at once
    with Annuler, the pickup time and the due date included; Delete and the invoice stay behind a
    confirm or a lock? (D-97, Δ-210)
48. The `DS-GAP:` comment is the mark of a contained deviation? (D-106)
49. "so long click to select then checkboxes appear": on a mouse the check also shows on the row
    pointed at, since a mouse has no long press? (W4-34, Δ-215)

### The planner's readings (plan section 10)

50. The peek floats, not modal, from 768 to 1023? (Δ-196)
51. Space keeps ticking; Enter on the peeked row opens the page? (Δ-198)
52. A click moves the focus into the peek; Enter and O leave it on the row? (D-96)
53. Opening the peek pushes a history entry, a step replaces it, Close goes back? (Δ-197)
54. The showcase queue opens J-2418 from 1024 when the address names no item? (W4-15)
55. The record's sidebar folds into "Details", open from 768 to 1023, closed under 768? (D-97)
56. A read-only value's lock is a small button with a Tooltip? (D-97, Δ-216)
57. A multi-line edit saves on Ctrl or Cmd+Enter? (D-97)
58. "Shift+arrows by week" is read as the month's Up and Down? (Δ-203)
59. On a phone the DatePicker focuses the month, not the field? (Δ-203)
60. A date typed without a year takes the nearest one? (Δ-193)
61. "Bientôt" and "Aujourd'hui" stay in ink; only overdue takes the warning tone? (D-99)
62. RelativeTime is a Tab stop only with `focusable`? (D-99)
63. The timeline and the record layout get static twins with no script? (Δ-209)
64. Under 768 the header's accent sits full width under the title? (D-102)
65. The rail's default stays `full`, and `auto` (folded at 880px or less) is a product's choice? (D-103)
66. Ctrl or Cmd+\ toggles the rail? (D-103)
67. `wrap` is a prop, not a size? (D-105)
68. CardDescription's ref type change is a fix, not a break? (D-105)
69. Analytics' chart tooltip stays the chart's own surface, labelled? (Δ-212)

### Slice 1 (records, dates core, shared fixes)

70. Only "En retard" carries an icon; "Bientôt" and "Aujourd'hui" are words alone (D-75 says a date that
    is not late is plain text, where the plan said "icon and word always")? (D-99; question 116)
71. A date in another year shows its year ("Wed, Jan 13, 2027")? (D-99; question 117)
72. The record's property column reads `--record-side-width`, 8px wider than before? (Δ-214)
73. A `focusable` RelativeTime shows its full date in a Tooltip, not the browser's title tooltip? (D-99)
74. The print page's own headings keep Montserrat through their own rule, since a rule on every heading
    would move the workbench's? (Δ-194)

### Slice 2 (the peek and the queue)

75. On a desk the check's room opens on the whole list while the pointer or the keys are in it, so the
    titles do not move from row to row; the cost is that all titles shift 30px when the pointer enters
    the list? (Δ-215; question 119)
76. A mouse in a window under 768px also gets the long press? (Δ-215)
77. Entering selection mode pushes a history entry, so a phone's Back ends it? (Δ-215)
78. A static list on touch always shows its checks, since it has no long press? (Δ-215)
79. Inside a list with a selection, a touch long press ticks the row and the row's menu steps aside;
    right click and the keys still open it? (Δ-215)
80. The peek's width is held to 360px at least in React and static (presentation's 20rem pushed Close
    out)? (Δ-196; question 118)
81. The peek's header keeps the count whole and hides the list's name when it is narrower than 26rem?
    (D-96)
82. A stacked row with a lead icon or avatar sets its meta under the title's text, so a shown check
    covers no text? (Δ-215)
83. `peek` is not in `core`, since its phone form needs Base UI? (D-96)

### Slice 3 (dates, header, breadcrumbs, the static product page)

84. The DatePicker's phone form is the Picker's own bottom sheet on the same popup, not the Drawer?
    (Δ-203)
85. The DatePicker is modal with a backdrop, as the Picker is, not the non-modal Popover? (Δ-203)
86. Its typed field opens empty, the current value as its placeholder; Effacer shows unless `required`?
    (Δ-203)
87. TimeField is built on Base UI's Combobox, not Autocomplete, so its list opens on the nearest step?
    (Δ-204)
88. TimeField has no label of its own; the page gives it one? (Δ-204)
89. In TimeField, Enter picks a step only after the arrows or the pointer moved to one; otherwise it
    saves the typed time? (Δ-204)
90. Breadcrumbs takes `renderLink`, not the repository's usual `linkAs`? (Δ-205; question 122)
91. A trail of one crumb shows nothing on a phone? (Δ-205)
92. The static product page has two small inline scripts: the "Retirer" undo toast and, in the showcase
    only, `?theme=dark`? (Δ-206; question 123)

### Slice 4 (the record)

93. The ops pages speak English ("Details", "Properties", "Why it is locked"); the components default
    to French? (D-97)
94. On the record the empty History tab is gone and the Activity tab holds the Timeline; the old Details
    card, the files card and the Overview's activity card went (show less)? (D-97)
95. Pressing the lock shows the reason under the value, since a Tooltip never opens on touch? (Δ-216)
96. The foot's times are a Tab stop only with a mouse from 768px? (Δ-217)
97. A neutral timeline badge has a 1px edge, since its fill equals the page in operations? (D-101)
98. A day with more than 4 activity lines folds its middle behind "3 hidden events"? (D-101)
99. A person's own "Details" fold resets when the window crosses 768 or 1024px? (D-97)
100. The floor's "Done", "Now" and "To do" words went with the switch to Steps? (Δ-208)

### The merge

101. The added row-check item is numbered W4-34, after the plan's last item? (W4-34)
102. `timeInZone` moved into `date-core.ts` and takes any instant? (D-100)

### Slice 5 (the rail, the integration, the hardening)

103. The queue's `<h1>` is hidden on a desk, where the breadcrumb's current page names the page, and
     shows on a phone, where the breadcrumb would only say "← Production", a page that does not exist?
     (Δ-210)
104. The queue's search and "+ Filter" sit in the header's accent slot, so the desk keeps one 44 row;
     the search is 160px wide from 768 to 1023px, so at 768 the trail keeps "Job queue" whole? (Δ-210)
105. The record keeps Copy link inside "•••" rather than as a second button in the header (show less)?
     (Δ-210)
106. The record's tabs stay in its main column, beside the properties, not in the header's tabs slot,
     whose line would run over the sidebar? (Δ-210)
107. The pickup time is 09:00 to 17:00 by 30 minutes, sample hours of the preview, not the shop's? (Δ-210)
108. Only the queue and the record take the rail; the table and the press screen keep the full sidebar?
     (Δ-210)
109. The toggle sets `full` or `rail`, so a person's choice leaves `auto`; folded by the width, the
     toggle opens it full? (D-103)
110. A NavItem's tooltip opens only in a folded rail, and closes when the rail unfolds? (D-103)
111. A folded NavGroup shows its items, open or closed, since no heading is there to open it? (D-103)
112. The rail's item rules fold under any `data-sidebar` ancestor, so a workbench cell can show one item
     in the rail? (D-103)
113. EditableText's value may be 1rem wider than its container (its margins), so the record's title no
     longer wraps one word early? (Δ-210)
114. Every toast moves into an open dialog, not only those with Undo: a toast left behind an inert page
     can be neither read nor closed? (Δ-211)
115. The Dashboard's eyebrow goes, not renamed; the heading names the work? (Δ-212)

## 3. Questions for you

Answered 2026-12-16 in the approval tool (`approvals/wave-4.answers.json`): Kaleb took the recommended
option on every question. 117, 121, 122, 124, 126 and 131 are option b and are built since (DECISIONS.md
round 30, "Approved, 2026-12-16"); the others are option a, as built. He first marked 131 Later in the
tool, then corrected it the same day: "The date picker was a mistake it was approuved ony thhe record
header needs the change."

Each with its options; "as built" marks what the pages show today.

The plan's (section 9) and the slices':

116. **A clock beside "Bientôt" and "Aujourd'hui"?** (a) Words alone, only "En retard" has its icon, as
     built (D-75). (b) A clock icon beside both, as the plan first wrote.
117. **The year on a date a month into next year.** (a) Always, as built: "Fri, Jan 15, 2027" pushes the
     status to a second line in one queue row at 375. (b) Only past 6 months ahead.
118. **Presentation's peek width.** (a) Held to 360px by the component, as built. (b) Raise
     presentation's `--peek-width` token to 22.5rem.
119. **The titles shift 30px when the pointer enters a list** (item 75). (a) Keep it: rows never move
     from one to the next, as built. (b) Make room on the hovered row only: that row's title moves.
120. **"Due" in the peek's dense list** read in the DueDate's quiet grey while the other values are in
     ink, and a static due mark took its container's colour. Slice 5 moved the due date out of the facts
     list into the chip. (a) Leave it so, as built. (b) A `ud-due-date` class for the static mark (the
     plan ruled it out).
121. **The DatePicker chip in the peek** carries a border, so it looks heavier than the ghost status and
     owner beside it. (a) Keep the chip, as built. (b) Make it ghost, as in the record.
122. **`renderLink` or `linkAs`** for Breadcrumbs. (a) `renderLink`, as built. (b) `linkAs`, as
     DataTable and NavItem say it.
123. **The static product page's inline script** (the undo toast). (a) Acceptable, as built. (b) `ud-static.js`
     gains an undo you can declare in markup (a new D).
124. **The record's heading name.** The `h1` reads "Title Staff kit: …" to a screen reader, since the
     button in it is named by its label and value. (a) Leave it. (b) Move the label to the button's
     description inside a heading.
125. **The properties at 800px** stack in one long column before the tabs. (a) As built. (b) Two
     columns from 768 to 1023.
126. **Effacer on a phone** sits below the fold of the 812px sheet; you scroll the sheet to reach it.
     (a) As built. (b) Move Effacer next to the presets.
127. **The floating peek from 768 to 1023** instead of a modal sheet. (a) Floating, as built. (b) A
     modal sheet.
128. **TimeField's 15-minute list.** (a) 15 minutes by default, as built (the record uses 30). (b) 30.
129. **The rail's default and `auto`.** (a) `full` by default; `auto` folds at 880px or less, as built.
     (b) `auto` by default.

The skeptic's, after the build (an addition to question 127):

130. **From 768 to 1023 the floating peek covers the rows' right side**: the due words are cut and the
     status and owner hidden under the panel (sheet `contact/02-use-queue-peek.png`, "At 1000px").
     (a) The list stays as built, under the panel. (b) The rows switch to their stacked phone form while
     the peek floats, so the due, status and owner sit under the title, clear of the panel. (c) The peek
     opens as a modal sheet at that width, as question 127 (b).

The verify pass's:

131. **The DatePicker's example line** under the typed field reads "For example tomorrow, Fri, Dec 19"
     ("Par exemple demain, ven., 19 déc."): three forms you can type, but it reads as one date, and
     December 19, 2026 is a Saturday (sheets `contact/05-use-record.png` and
     `contact/06-use-record-375.png`). (a) As built. (b) Mark them as forms to type: "Try: tomorrow, fri,
     dec 19" ("Essayez : demain, ven., 19 déc.").

## 4. Held items, later items and open issues

### Held, not built

Nothing was cut in wave 4: no slice reached its cut line. Two items were built smaller than written:

- W4-30, the toast move (Δ-211): toasts already moved into an open dialog (W2-19); the test is new. Only
  the "move only Undo toasts" half is not built (default 114).
- W4-28's static rail: a closed `<details>` group keeps its items folded with no heading to open it,
  so a static rail writes its groups `open` (a named `test.fixme`).

### Later

- Wave 3's held items, not taken up here: the redo keys (W3-36), the static admin page and its Python
  helpers (W3-38), ListRows' virtual mode (W3-15), "More (n)" for saved views (at 375 the queue's fourth
  view tab is still cut off, "Embr…").
- Python helpers `breadcrumbs()` and `description_list(dense=)` for UDesign Pages.
- A static twin for DatePicker and TimeField: a static form uses a native date or time input in
  `ud-input` (D-100).
- Shop Floor is rebuilt from a prompt once the reskin is far enough along (your note); this repository
  only documents what it needs. Steps wraps onto two lines on the floor at 375.
- Δ-195's last two due marks: the production table's cell (`OpsTable.tsx` `Due`) and the task tool's mark
  (`task-tool/parts.tsx` `DueMark`) still draw their own; moving them to `DueDate` moves their baselines.
  Carried to wave 5.
- The phone peek's swipe down (the skeptic's, for wave 5 hardening): a swipe that starts in the top band
  of the drawer (9 to 16px from its edge, the grab handle and just below it) never closes it; it closes
  from 3 to 8px and from 18px down. Not the handle element (with its pointer events off the band still
  fails): the cause is in or near Base UI's swipe start, so there is no safe fix today. No `test.fixme`
  names it yet; open issue 11. Scripts:
  `C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w4/skeptic/s-swipe4.mjs` and
  `s-swipe5.mjs`.
- TimeField's list, reopened at once (the verify pass's): after a press opens the list, typing closes
  it; ArrowDown within about 200ms of that close (a paste, or typing faster than a person does) opens it
  on the step the earlier open highlighted, not on the step nearest the typed time. Base UI clears its
  highlight only when the closed list unmounts, after its exit. Enter still saves the typed time. At a
  person's pace (measured: 250ms and more) the list opens on the nearest step. Open issue 12.

### Open issues

1. **Closed by the verify pass: `workbench.spec.ts` "a forced cell shows the real state: focus
   visible, the accent"** failed with 48 differing pixels against a limit of 16 since slice 1's
   checkpoint `fc1bbec`. Measured: the button is 68.95px wide in Geist (Δ-194), and the 48 pixels sit at
   the focus ring's anti-aliased corners and edges, none more than 5 of 255 apart; the computed styles of
   the forced and the real state are equal. The test now counts a pixel only when a channel moves by
   more than 8 of 255 (`SHADE`), with the limit still 16: a wrong ring colour, width or offset moves its
   pixels far more. It passes, 18 of 18 runs of the six forced cells.
2. **Dark presentation's today ring on a hovered day measures 2.82:1,** under the 3:1 target; the bold
   weight still marks today (a note in `tests/contrast.test.mjs`).
3. **The static rail's tooltip is the browser's title:** it waits the browser's delay and never shows on
   a keyboard focus. The static item keeps its name for a screen reader.
4. **The ghost Picker ends 8px short of the property column** on the right (`w-full -mx-2` in
   `picker.tsx`).
5. **Under load** (the PC at under 1 GB free), the browser tests that open many pages run past their
   timeouts; they pass alone. In the verify pass's full run (four workers, the PC down to 0.4 GB free
   while other sessions ran) three tests failed this way and passed on the rerun, unchanged:
   `press.spec.ts` "button, operations-light" and "operations-dark: the hand and a visible press when
   enabled" (past the 300s limit), and `peek.spec.ts` "a touch that moves is a scroll, never a long
   press" (the touch's move reached the page after the 500ms, so the row was ticked).
6. **WebKit paints no forced-colour palette** in Playwright on Windows, so the forced-colour checks run
   in Chromium and Firefox only (a named skip).
7. **AppShellHeader's one row is 46px high from 768px,** where the toolbar it replaced on the queue and
   the record was 44: the row is `--toolbar-height` (44) and the panel's 1px rim and divider sit outside
   it, where the toolbar drew them inside. The queue's content sits 2px lower. Slice 3 built it so; the
   test now checks the row. To match the toolbar, the header's first row would be 44 less its borders.
8. **Slice 2 left three older checks on the old row check:** `ops-actions.spec.ts` expected a long press
   on a queue row to open its menu, `wave1-finish.spec.ts` ticked a table row at 375 by its visible
   check, and two specs looked for the queue's toolbar. Slice 5 moved them to W4-34 and AppShellHeader
   (the specs slice 2 and the merge ran did not include them). `workbench-shell.spec.ts` measured the
   work panel on the queue's toolbar; it now measures it on the production table, which keeps
   AppShellToolbar. `command-menu.spec.ts` ticked a row whose check no longer shows at rest; it points
   at the row first. `press.spec.ts` read a disabled Button's label turning from LCD to grey
   antialiasing, when its matrix region took the focus on the press, as a press (W4-07's "icon and
   label" block); the region now takes the focus first.
9. **Firefox under Playwright's touch emulation** sometimes sends a fresh page's first tap on a queue row
   with no click after it (the pointer and touch events, then nothing), so the engines' drawer test taps
   again. Not seen on a device and not checked on one: a check on a phone in Firefox would settle it (a
   named `test.fixme`).
10. **In presentation at 375 the record's status badge sits centred beside a three-line title** (the
    display face at the phone's `h1` size). AppShellHeader's layout, slice 3's; a top alignment, or the
    badge under the title on a phone, would read better.
11. **The phone peek's swipe down has a dead band** near its top edge (see "Later"). Found by the
    skeptic; carried to wave 5.
12. **TimeField's list reopened within about 200ms** of a typing close opens on the earlier highlight
    (see "Later"). Found by the verify pass; Enter still saves the typed time.

### Release order

v3.10.0, then v4.0.0, v4.1.0, v4.2.0 and v4.3.0, each on your go-ahead. Slice 1 to 4 and their merge are
committed on `feat/v4-waves`; slice 5 is not committed. Nothing is tagged.

## Screenshot baselines regenerated in this wave

Each was regenerated only after reading its diff.

| Step | Baselines | Reason |
| --- | --- | --- |
| Slice 1 | `button-matrix` (workbench) | the new "icon and label" and "wrap" blocks; the rest unchanged |
| Slice 1 | `ops-queue-1440` and `ops-queue-375`, four quadrants each (8) | the registry DueDate's words; Geist body text in presentation |
| Slice 1 | `ops-record-1440` and `ops-record-375`, four quadrants each (8) | DueDate's full form; the property column 8px wider at 1440; Geist in presentation |
| Slice 1 | `print-1440`, `print-375`, printed (3) | the running text in Geist, the headings still Montserrat |
| Slice 2 | `ops-queue-1440` and `ops-queue-375`, four quadrants each (8) | the docked Peek, the dense list, 24px owners; at 375 no checks at rest and 70px rows |
| Slice 2 | `ops-table-375`, four quadrants (4) | its phone rows are ListRows, so the checks hide at rest; same height |
| Slice 2 | `list-row-matrix` (list-row) | no check at rest; the 24px avatar row; the two 375 frames |
| Slice 3 | none | no page or matrix moved |
| Slice 4 | `ops-record-1440` and `ops-record-375`, four quadrants each (8) | the record on RecordLayout, the sidebar with no card, Activity in place of History, "Details" folded at 375 |
| Slice 4 | `ops-floor-1440` and `ops-floor-375`, four quadrants each (8) | the step bar is Steps |
| Merge | none | no baseline moved on the merged tree |
| Slice 5 | `ops-queue-1440` and `ops-queue-375`, four quadrants each (8) | AppShellHeader with the toggle and the trail at 1440, the phone's header a few pixels tighter at 375; the peek's due chip and its condensed Timeline |
| Slice 5 | `ops-record-1440` and `ops-record-375`, four quadrants each (8) | AppShellHeader (the trail, "•••", the accent, the status beside the title; "← Job queue" and the accent full width at 375); the DatePicker and "Pickup time" in the properties |
| Slice 5 | `nav-item-matrix` (workbench-controls) | the two rail rows; the other rows unchanged |
| After the skeptic (Δ-218) | `list-row-matrix` (list-row), `button-matrix` (workbench), `icon-button-matrix`, `badge-matrix`, `status-badge-matrix` and `alert-matrix` (workbench-controls) (6) | a static row's class list wraps in its header cell, so that column is narrower and the specimens sit further left, or rows grow a line; no specimen changed, and the Button matrix's Disabled column is no longer cut off |
| Verify pass | none | no baseline failed in the full run |

The full sidebar stays the default, so the rail moved no page. Side by sides of slice 5's:
`C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w4/s5/diffs/`.
The skeptic's fixes moved no page: the queue's default peek (J-2418) is not due soon, so its chip reads
the same in either form. Their side by sides:
`C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w4/fix/diffs-b/` and
`C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w4/fix/diffs/`.

## Final test count

The verify pass, 2026-12-15, on the working tree (slice 5 and the fixes after the skeptic on top of
`c071a26`):

- `npm run build` and `npm run build:registry`: exit 0, and they wrote nothing new (`dist/` and
  `public/r/` already matched).
- `npm test`: the contract tests 307, 305 passed, 2 skipped, 0 failed; the registry contract passed for
  78 items; Vitest 50 files, 789 tests passed. `npx vitest run` again: 789 of 789.
- `npm run typecheck:registry`, `npx tsc --noEmit -p .` and `npm run build-showcase`: exit 0.
  `node bin/udesign-check.mjs showcase/src`: 0 findings in 123 files. `node scripts/lint-design.mjs`: 0
  errors, 0 warnings. `node --test tests/contrast.test.mjs`: 143 of 143.
- `E2E_PORT=4235 E2E_WORKERS=4 npm run validate`: every step before the browser tests passed (the
  registry install included); the full Playwright suite, 1444 tests in 1.1 hours: 1404 passed, 35
  skipped (the named `test.fixme` entries and engine skips), 5 failed, so `validate` exited 1. Two were
  real and are fixed: `data-table.spec.ts` "one row ticked" at 375 still tapped the row's check, which
  wave 4 hides at rest (W4-34), and now ticks the row by a long press; and the forced cell (open issue
  1). Three failed under load and passed unchanged on the rerun (open issue 5).
- `npx playwright test --last-failed`: 5 of 5 passed. The two fixed tests three times each, with the
  other forced cells: 21 of 21.
- No baseline failed and none was regenerated in the verify pass.

Earlier, on the slice 5 tree, 2026-12-15:

- `npm test`: the contract tests 307, 305 passed and 2 skipped; the registry contract; Vitest 50 files,
  784 tests passed. `npm run typecheck:registry`, `npx tsc --noEmit -p .`,
  `node bin/udesign-check.mjs showcase/src` (0 findings), `node scripts/lint-design.mjs` (0 errors) and
  `tests/contrast.test.mjs` (143 passed) pass.
- Playwright, 21 specs at once (the wave 4 specs `peek`, `dates`, `static-product` in three engines,
  `record`, `wave4-finish`, `wave4-engines` and `forced-colours` in three engines; the older specs slice
  5 touched; `pages`, `workbench-controls` and `workbench`): 424 tests, 382 passed, 18 skipped (the named
  `test.fixme` entries and engine skips), 24 failed: the 17 baselines above (each diff read, then
  regenerated, 19 of 19 passing after), 6 checks fixed and passing on a rerun (the queue at 768, the
  rail's Tab order, the NavItem matrix's rows and its 375 targets, Firefox's first tap), and
  `workbench.spec.ts` "a forced cell shows the real state" (open issue 1).
- The other specs that open the ops pages (`command-menu`, `menus-and-pickers`, `press`,
  `saved-views`, `showcase`, `wave2-finish`): 153 tests, 149 passed, 1 skipped, 3 failed, then
  passing after the fixes above or on a rerun alone (`showcase.spec.ts` under load); `press.spec.ts`'s
  15 disabled and pending runs pass. `workbench-shell.spec.ts`: 7 of 7.
