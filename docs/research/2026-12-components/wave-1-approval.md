# Wave 1 approval list

Status: Approved by Kaleb 2026-12-13 ("Approuve all", scope "Waves 0, 1 and 2"), as built; release waits for his go.

Status when written: for Kaleb's review, nothing approved. Written 2026-12-12 for ECH-527 after the overnight build of
wave 1, "The look" (v4.0.0, A. Quiet Canvas), on `feat/v4-waves`, as the uncommitted working tree on top
of wave 0 (`3e85687`, v3.10.0, unreleased). Nothing is released, versioned, tagged, committed or pushed.
Every record is `PROPOSED` in `docs/v2/DECISIONS.md` round 27 (D-69 to D-75, Δ-59 to Δ-107; D-11
`PROPOSED` amended, your answer of 2026-12-12) until you approve the pages in the browser. Your answers
of 2026-12-12 are built: see "Your answers of 2026-12-12" after section 3. The plan is
[`wave-1-plan.md`](wave-1-plan.md); the changelog is `CHANGELOG.md` "Unreleased: v4.0.0". Wave 0's list,
[`wave-0-approval.md`](wave-0-approval.md), waits too.

## How to check

- Restart the dev server first (`npm run dev`, port 3000): the toolchain move changed the packages
  (React 19, Tailwind 4, shadcn CLI 4).
- Open each address in light and dark and at 375px. `&theme=dark` switches the theme (except on the
  Appearance page of stop 10, which switches with its own Clair, Sombre and Système choices), `&viewport=mobile`
  gives 375px; on a quadrants page (`&quadrants=1`) presentation and operations, light and dark, sit side
  by side. AGENTS.md asks for both themes and 375px before approval.
- The toolbar's new Density control (Product default, Standard, Compact; Floor is gone, Δ-142) is the app-wide setting
  a product puts in its settings page; there is no per-table switch any more. Product default is a person
  who has not chosen, so the production table opens compact on its own; Standard is a chosen 44px. In an
  address: `&density=standard` or `&density=compact`.
- Before and after in the browser: compare opens on wave 0 beside wave 1,
  http://localhost:3000/?page=ops-queue&compare=1&frames=v3.10.0:none,current:none . The v3.10.0 frame
  is frozen tokens under today's components, so it shows the token change, not the component change
  (Δ-71).
- Contact sheets, one per group: wave 0 (v3.10.0) at left, wave 1 at right, labelled, every profile and
  theme. 28 files in `C:/Users/Kaleb/WEBDEV/_review/ech527/w1/contact/` (a copy in the session scratchpad,
  `C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w1/verify/contact/`). The
  lines below name them as `contact/<file>`. Two sheets compare inside wave 1: `17-density-default-vs-compact.png`
  and `18-badges-a-and-b.png`. A component new in wave 1 shows no before side.
- Screenshots the slices took on private ports, in the session scratchpad (a reboot can clear it):
  `C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w1/slice-1/approval/` to
  `.../slice-5/approval/`. Slice 5's has every page in light, dark and at 375; its component shots show
  only the page head, so for the full matrices use `.../slice-5/shots/*-q.png` and slice 4's
  `approval/` folder.

## A walk-through, page by page

The plan's checklist (section 9). Each stop, then `&theme=dark` and `&viewport=mobile`; stop 10's
Appearance page takes its theme from its own Clair, Sombre and Système choices instead.

1. Job queue: the work panel, the sidebar with NavItem and Counter, two-line rows without lines,
   badges as tags. http://localhost:3000/?page=ops-queue&design=operations&theme=light
2. Production table: the 36px header, light row lines, sort headers, the sticky header; then Density on
   Compact. http://localhost:3000/?page=ops-table&design=operations&theme=light and
   http://localhost:3000/?page=ops-table&design=operations&density=compact
3. Job record: cards without borders, a card in the panel with white fields, MetricCard.
   http://localhost:3000/?page=ops-record&design=operations&theme=light
4. Shop Floor's phone press screen: the normal operations density (44px rows and touch targets on a
   phone), no row lines; the floor density is gone (Δ-142, Δ-143).
   http://localhost:3000/?page=ops-floor&design=operations&theme=light&viewport=mobile
5. Task tool: 44px rows, 6px corners, no row lines. http://localhost:3000/?page=task&design=operations&theme=light
6. Badges, A and B, seven tones, busy: http://localhost:3000/?component=badge&quadrants=1 and
   http://localhost:3000/?component=status-badge&quadrants=1
7. Buttons: http://localhost:3000/?component=button&quadrants=1
8. Fields: http://localhost:3000/?component=input&quadrants=1
9. Before and after: http://localhost:3000/?page=ops-queue&compare=1&frames=v3.10.0:none,current:none
   and http://localhost:3000/?page=ops-table&compare=1&frames=v3.10.0:none,current:none&design=operations&theme=dark
10. The Appearance settings section and the static catalog (switch the section's theme with its own
    Clair, Sombre and Système choices; `&design=presentation` shows the theme choice only):
    http://localhost:3000/examples.html?screen=appearance and
    http://localhost:3000/?component=page-canvas&design=presentation&theme=light

## 1. Visible changes, one line each

Approve or reject each line. In brackets: the plan item, then its record.

### The operations look

1. Operations screens take A: a stone canvas (#f4f1ea light, #11100e dark), lighter lines (#e4ded0,
   #474036), 6px control corners and 10px cards, titles at 600 (24/20/16/14), Geist figures, 16px
   padding. (W1-01, D-69, Δ-60) http://localhost:3000/?page=ops-queue&design=operations&theme=light ,
   then `&theme=dark`, then each with `&viewport=mobile`. Sheets `contact/01-ops-queue-1280.png` to `contact/06-ops-pages-375-dark.png`.
2. Operations dark gets one distinct step each: muted #1e1b18, hover #221f1b, pressed #27231f, a dialog
   on the panel colour #191714 with a 1px rim, the well #0c0b0a. (W1-02, Δ-61, question Q3)
   http://localhost:3000/?component=dialog&design=operations&theme=dark , sheet `contact/06-ops-pages-375-dark.png` and the dark rows of sheets 01 to 04
3. Presentation dark pressed is #3e382f (was #38322a, almost the selected fill). (W1-03, Δ-62,
   question Q3) http://localhost:3000/?component=button&quadrants=1 , Pressed column, presentation dark. Sheets `contact/10-button-and-icon-button-1.png` and `contact/10-button-and-icon-button-2.png`.
4. Dark field and control borders are #7c705e in both profiles (was #786c5a). (W1-04, Δ-63, question
   Q2) http://localhost:3000/?component=input&quadrants=1 , sheet `contact/13-fields-input-native-select-select.png`
5. Operations light passes where wave 0 left it under target: muted text #685f52 reads 5.19:1 on hover,
   the slider's filled part 3.08:1 on its track. (W1-01, W1-07, D-69)
   http://localhost:3000/?component=slider&quadrants=1
6. Controls are 32px on a mouse from 768px in operations, toolbars and compact included; 44 on touch
   and below 768px. Presentation keeps 44. (W1-06, D-69, Δ-64; the floor's 40 is gone, Δ-142)
   http://localhost:3000/?component=button&quadrants=1 , then the same with `&viewport=mobile`
7. Compact rows are 36px on a mouse from 768px. The floor density this line described is gone
   (Δ-142, your answer "Yep remove floor"); the press screen is at the normal density. (W1-06, D-70, Δ-64)
   http://localhost:3000/?page=ops-table&design=operations&density=compact and
   http://localhost:3000/?page=ops-floor&design=operations&theme=light&viewport=mobile , sheets `contact/17-density-default-vs-compact.png` and `contact/04-ops-floor-1280.png`
8. Task rows are 44px (were 48), in the presentation quadrant of the task page too; the tick keeps a
   6px corner. (W1-01, Δ-67) http://localhost:3000/?page=task&design=operations&theme=light , then
   `&design=presentation` , sheets `contact/07-task-1280.png` and `contact/08-task-375.png`

### Shell and navigation

9. AppShell draws one white work panel from 768px: inset 8px, 10px corners, a 1px rim, a line under
   the toolbar. Below 768px the panes run full bleed on the white panel. (W1-10, D-69)
   http://localhost:3000/?page=ops-queue&design=operations&theme=light , then `&viewport=mobile` , sheets `contact/01-ops-queue-1280.png` and `contact/05-ops-pages-375-light.png`
10. The sidebar sits on the canvas with no edge, 15rem wide. Its links are the new NavItem: 32px, the
    current one a white tab with a 600 label, a Counter at the end; NavGroup headings fold. (W1-11,
    D-69, D-72, Δ-69) http://localhost:3000/?component=nav-item&quadrants=1 and
    http://localhost:3000/?component=counter&quadrants=1 , sheet `contact/16-nav-item.png` (new, no before side)
11. The toolbar no longer forces its controls to the compact height, so presentation's toolbar search
    and select grow to 44. (W1-10, D-69)
    http://localhost:3000/?page=ops-queue&design=presentation&theme=light
12. Presentation panes sit 1px in from 768px (the rim takes its width, drawn transparent). (W1-10,
    D-69, builder's reading) same address
13. Static twins of the shell: the `ud-app-shell` panel, `ud-nav`, `ud-nav-item`, `ud-nav-group`,
    `ud-counter`. (W1-13, Δ-68) http://localhost:3000/?component=app-shell&quadrants=1 , static rows
14. The Appearance settings section products copy, in fr-CA: "Apparence", "Thème" (Clair, Sombre,
    Système), "Densité" (Standard, Compacte), the Densité group in operations only. (W1-14, D-70,
    Δ-70, Δ-100) http://localhost:3000/examples.html?screen=appearance , then `&design=presentation`
    (the theme choice only). This page has no viewport key: narrow the window to 375px.
15. The showcase has a Density control beside Theme (Product default, Standard, Compact; no Floor since Δ-142). The production table's
    "Compact rows" switch and the queue's density menu are gone. (W1-15, D-70, Δ-71)
    http://localhost:3000/?page=ops-table&design=operations
16. The Proposal menu is hidden; an old proposal address loads the base. (W1-08, W1-15, Δ-66)
    http://localhost:3000/?component=button&quadrants=1&proposal=a-quiet-canvas

### Cards, tables, lists

17. Operations cards have no border and no shadow. In the work panel, a Dialog or a Sheet a card is
    #f4f1ea (light) with white fields. Presentation cards keep their border. (W1-16, D-71, Δ-72, Δ-73)
    http://localhost:3000/?component=card&surface=panel&quadrants=1 and
    http://localhost:3000/?page=ops-record&design=operations&theme=light , sheets `contact/09-card-and-metric-card-1.png` to `contact/09-card-and-metric-card-5.png` and `contact/02-ops-record-1280.png`
18. A card's header can hold one secondary or ghost action on the title's line (CardAction,
    `ud-card-header`). (W1-16, Δ-73) card address
19. Inside a Dialog or a Sheet, hover in operations light is #f4f1ea (was #efe9dd), as in the work
    panel; a select there hovers one step darker, #efe9dd, since it rests on #f4f1ea (Δ-96). (W1-16,
    Δ-73) http://localhost:3000/?component=dialog&design=operations&theme=light
20. MetricCard loses its tone fill and border in both profiles; its change shows in the tone with a sign
    and an arrow. (W1-17, D-71, Δ-77) http://localhost:3000/?component=metric-card&quadrants=1 , sheets `contact/09-card-and-metric-card-1.png` to `contact/09-card-and-metric-card-5.png`
21. Table: 44px rows (36 compact), a 36px header, a light line under every body row but the last, the
    header line, sort headers with arrows, a sticky header, a group heading row at 44, a focus ring on
    the scroll region. (W1-18, D-70, Δ-75) http://localhost:3000/?component=table&quadrants=1 and
    http://localhost:3000/?page=ops-table&design=operations&theme=light , then
    `&theme=dark&viewport=mobile` , sheets `contact/11-table-1.png`, `contact/11-table-2.png` and `contact/03-ops-table-1280.png`
22. Static `ud-table` does the same, with `ud-table-sticky`, `ud-table-sort` and `ud-table-group`; a
    selected row keeps its fill under the pointer. (W1-19, Δ-74) table address, static rows
23. Lists draw no row lines: the job queue, the task tool's rows, the record's phone list of order
    lines, the floor's "Next in queue". Record and floor rows start on the card's inset. (W1-20, D-70,
    Δ-76) http://localhost:3000/?page=ops-queue&design=operations&theme=dark&viewport=mobile ,
    http://localhost:3000/?page=ops-record&design=operations&theme=light&viewport=mobile ,
    http://localhost:3000/?page=task&design=operations&theme=light , sheets `contact/01-ops-queue-1280.png`, `contact/05-ops-pages-375-light.png` and `contact/07-task-1280.png`

### Buttons, fields, badges

24. Button is one height in every size. Compact narrows only the padding, so a presentation compact
    button grows from 36 to 44; the label is 14px at 500 in operations (was 13). (W1-21, D-69, Δ-78)
    http://localhost:3000/?component=button&quadrants=1 , sheets `contact/10-button-and-icon-button-1.png` and `contact/10-button-and-icon-button-2.png`
25. A secondary button darkens on hover and press (in operations light its hover was lighter than its
    rest); the red button's hover is a colour, not a fade. (W1-21, Δ-78) same address, Hover and
    Pressed columns
26. A pending button keeps focus: the label hides, a spinner shows after a short delay, clicks and Enter
    do nothing. (W1-21, D-73, Δ-79) same address, Pending column
27. Fields are 32 on a mouse in operations; NativeSelect's text is centred; a one-line Textarea is as
    tall as an Input; the Dialog and Sheet close button is a square of the control height. (W1-22,
    D-69, Δ-80) http://localhost:3000/?component=input&quadrants=1 , then `component=native-select`,
    `select`, `textarea` and `dialog` , sheet `contact/13-fields-input-native-select-select.png`
28. Checkbox, Switch and Tabs show a hover; a checked box pressed takes the checked pressed step.
    (W1-23, Δ-81) http://localhost:3000/?component=checkbox&quadrants=1 , then `switch` and `tabs` , sheet `contact/15-tabs-and-checkbox.png`
29. Badge A: the pill with a dot becomes a square tone tag, 20px at 500 in operations and 24px at 600 in
    presentation; the queue's outline chips become neutral tags. (W1-24, D-72, Δ-82)
    http://localhost:3000/?component=badge&quadrants=1 ,
    http://localhost:3000/?component=status-badge&quadrants=1 and
    http://localhost:3000/?page=ops-queue&design=operations&theme=light , sheets `contact/12-badge-and-status-badge-1.png` to `contact/12-badge-and-status-badge-3.png`, and `contact/18-badges-a-and-b.png` (A at left, B at right)
30. Badge B (`variant="icon"`): a tone icon and the word, no box, one fixed icon per tone (Circle, Info,
    CircleCheck, TriangleAlert, OctagonAlert, Contrast, Star). (W1-24, D-72) badge address
31. A busy badge shows a spinner: before the word in A, in place of the icon in B. (W1-24, D-72, W0-09)
    status-badge address
32. Static twins: the `ud-badge` family, `ud-spinner`, `ud-native-select`, `ud-btn-destructive`,
    `ud-btn-link` and a busy `ud-btn`. (W1-21, W1-22, W1-24, Δ-78, Δ-80, Δ-83) the same addresses,
    static rows

### Static batch 1

33. `ud-alert`, the twin of Alert. (W1-25, Δ-85) http://localhost:3000/?component=alert&quadrants=1 ,
    static row
34. `ud-skeleton`; the React Skeleton pulses at 1200ms again (it ran at 2s after the toolchain move).
    (W1-25, Δ-86) http://localhost:3000/?component=skeleton&quadrants=1 , sheets `contact/14-alert-skeleton-spinner-1.png` to `contact/14-alert-skeleton-spinner-3.png` (lines 33 and 34)
35. Five new static patterns: `ud-search`, `ud-progress`, `ud-steps`, `ud-pagination`, `ud-disclosure`.
    (W1-25, D-74, Δ-88) http://localhost:3000/?component=steps&quadrants=1 , then `search`,
    `progress`, `pagination` and `disclosure`
36. The static catalog uses them, with fr-CA placeholder copy. (W1-25, Δ-89)
    http://localhost:3000/?component=page-canvas&design=presentation&theme=light , static frames at
    1280 and 375, then `&theme=dark`

### From the toolchain move

37. Overrides the old showcase dropped now apply as in a product: the operations lockup is 24px (was
    32), the record page's tab panel has no top margin (was 8px), the production table's group-by select
    is 176px (was 160). (Δ-59) http://localhost:3000/?page=ops-table&design=operations&theme=light and
    http://localhost:3000/?page=ops-record&design=presentation&theme=light
38. A disabled, checked Switch greys its thumb (under Tailwind 4 it kept its checked fill, in the
    products too). (Δ-59) http://localhost:3000/?component=switch&quadrants=1 , Disabled column
39. lucide-react 1.91 redraws a few icons by a pixel or two (Cog, Star, Search, the queue's nav icons).
    (Δ-59, Δ-84) http://localhost:3000/?component=alert&quadrants=1

### Fixed after Kaleb's first look (2026-12-12)

Your two remarks of 2026-12-12 (the Due date field drawn twice, the pointer that stayed an arrow), then
what a review of the built pages found. Each is `PROPOSED` in round 27 (Δ-92 to Δ-105) and in CHANGELOG
"Unreleased: v4.0.0". Your remark on the queue's tags (Embroidery, DTF) is not part of these fixes.

From your remarks:

- A focused field draws one 2px line, its border in the focus colour, by mouse and by keyboard, React
  and static: no ring outside the field, none inside its border. (Δ-92)
  http://localhost:3000/?page=ops-record&design=operations&theme=light , click the year in Due date
  (in Chrome a click on the field's blank middle focuses nothing, before as now), then Tab through the
  fields; http://localhost:3000/?component=input&quadrants=1 , Focus visible column (also `textarea`,
  `native-select`, `select`)
- Every enabled button, icon button, sort header, tab, choice, checkbox, switch, task tick, select and
  its items, slider, close button, nav item, nav group heading and pressable row shows the hand, static
  twins too; a disabled one shows not-allowed, a pending button the wait cursor. (Δ-93)
  http://localhost:3000/?component=button&quadrants=1 , point at each column, React and static rows
- A disabled Checkbox, Switch, task tick, Slider, Select, NativeSelect or chosen ChoiceGroup choice no
  longer presses under the mouse (open issue 10). (Δ-93)
  http://localhost:3000/?component=slider&quadrants=1 , press and hold in the Disabled column
- A nav item steps to its pressed fill on a press (before, only a 0.995 scale showed); a disabled
  current item dims its label in React too. (Δ-94)
  http://localhost:3000/?component=nav-item&quadrants=1 , press and hold a label row, then see the
  current row's Disabled column

From the review:

- Production table: a ticked row shows the selected fill, sticky cells included (it stayed white).
  (Δ-95) http://localhost:3000/?page=ops-table&design=operations&theme=light , tick a row
- Selects in the work panel, a Dialog or a Sheet show their hover in operations light, #efe9dd (rest
  and hover were both #f4f1ea), and so does the table's group toggle. (Δ-96)
  http://localhost:3000/?page=ops-queue&design=operations&theme=light , point at "Filter by status";
  the table address, point at "Group by" and a group heading
- Going back up the production table with Shift+Tab, the focused row never hides under the sticky
  header. (Δ-97) the table address in a window about 720px tall: tick the last row's box, then press
  Shift+Tab up the table
- In forced colours (a Windows contrast theme) the static icons stay visible: the select chevron,
  search magnifier, badge icons, sort arrows, pagination and disclosure chevrons, a done step's check.
  (Δ-98) http://localhost:3000/?component=native-select&quadrants=1 , static rows, then `search`,
  `pagination`, `disclosure`, `steps`, `badge` and `table`
- Task tool: a ticked step in the detail panel shows its check (it was 1.2:1). (Δ-99)
  http://localhost:3000/?page=task&design=operations&theme=light , open "Order DTF film"
- The Appearance section in presentation shows the theme choice only; its title sits 8px over its
  description. (Δ-100) http://localhost:3000/examples.html?screen=appearance&design=presentation
- Production table: ticking a row no longer moves the table down 1px. (Δ-101) the table address, tick
  a row and watch the column header
- The table workbench's static step tags show their tones, as the React rows do. (Δ-102)
  http://localhost:3000/?component=table&quadrants=1
- The Appearance page opens in the theme you stored, with no light flash. (Δ-103)
  http://localhost:3000/examples.html?screen=appearance , choose Sombre, then reload
- No change on screen: the CHANGELOG's notes for GlobalVision, Boutique and UDesign Pages, and the
  records that contradicted each other (codes stay mono, ban 12, ban 33, the task corner). (Δ-104,
  Δ-105)

### No change on screen (approve as a batch)

40. React 19, Tailwind 4 and shadcn CLI 4 for the source, the showcase and the tests (Δ-59); the
    conditions token group (Δ-64); the new roles and hooks (Δ-65, Δ-87); the Appearance hook's
    mechanics (Δ-70); lucide-react pinned `~1.91.0` (Δ-84); the proposals' record (Δ-66); README,
    DESIGN.md and AGENTS.md rule 3 (W1-27, Δ-90); the tests each slice added.

## 2. Defaults taken without asking

Answer yes or no. A no reverts that default only.

### The lead's readings of your answers

41. Badges: does the status pill with a dot go away everywhere (Badge and StatusBadge, both profiles,
    React and static)? (D-72)
42. Is A, the square tone tag, the default, and B, the icon and word, a variant? (D-72)
43. Does B use one fixed icon per tone, chosen once in `badge.tsx`, so no status gets its own icon?
    (D-72)
44. Is density an app-wide Appearance setting on `<html>`, beside the theme, chosen in a product's
    settings, operations only, with no per-table or per-page switch? (D-70)
45. The imitation pages (Login, Dashboard, Analytics) were cut from wave 1 and move to wave 2, ahead of
    the new static patterns in the cut order. Fine? (W1-26, Δ-91)

### The planner's readings

46. Presentation controls stay 44 on a mouse ("32 everywhere on a mouse" read as operations only)?
47. Presentation cards keep their neutral border? (D-71)
48. MetricCard drops its tone fill in both profiles, not only in operations? (D-71)
49. Counter takes the tag shape, not a pill? (D-72)
50. The presentation badge keeps weight 600 (operations 500)? (D-72)
51. Controls, nav items, fields and task rows at 6px corners; 4px only for small marks (checkbox,
    badge, counter)? (Δ-60)
52. A group heading in a table is a 44px body row, not a 36px header row? (Δ-60)
53. The queue's two-line row stays 60px (the row plus 16)? (Δ-76)
54. Cell padding follows the row: 6px by default, 2px compact, 0 on touch? (Δ-64)
55. Wave 0's held items taken: StatusBadge busy on the Spinner (W0-09), the Button's own text size
    (W0-11), the wrapped badge's line (W0-04), the table's scroll focus ring?

### The toolchain's defaults

56. v4.0.0 drops React 18 and Tailwind 3 (W0-Q6, never put to you)? (Δ-58, Δ-59)
57. Keep what the page code says where the old showcase ignored it: lockup 24px, no 8px under the
    record's tabs, the group-by select at 176px (line 37)? (Δ-59)
58. Tailwind's `text-sm` and `text-xs` follow the token hooks, as in a product? (Δ-59)

### Slice 1 (tokens)

59. The floor's controls are 44 below 768px and 40 only on a mouse from 768px? (Δ-64; withdrawn with the
    floor, Δ-142)
60. The task tick keeps a literal 6px corner (so presentation's 10px does not make it a circle)? (Δ-67)
61. The 44px task row also shows in the presentation quadrant of the task page? (Δ-67)
62. A `default` density block that restores the profile inside a compact region, and a 1.5rem body line
    on the floor? (Δ-64)
63. Operations dark keeps A's `--accent` #25211c, and the operations sidebar keeps no border? (D-69)
64. An old `density=comfortable` address shows the default? (Δ-64)

### Slice 2 (shell, navigation, Appearance)

65. The hook ships as `components/ui/use-appearance.ts`, not under `hooks/`? (Δ-70)
66. Counter's height is a new hook, `--counter-height`, 18px operations and 20px presentation? (Δ-69)
67. The static nav group is `<details><summary>`? (Δ-68)
68. The showcase's Density control offers Floor, only to review the floor screens (the hook offers
    Standard and Compacte only)? (D-70; withdrawn with the floor, Δ-142)
69. The queue's NavGroups are open by default? (D-69)
70. Counter's "99+" cap is React only; the static counter has none? (Δ-69)
71. The presentation toolbar's controls at 44 (line 11) and the 1px inset (line 12)? (D-69)

### Slice 3 (cards, tables, lists)

72. A new role, `--panel-card-field`, keeps fields one step off a card in the panel? (Δ-72)
73. Only the last row of the last table body loses its line, so grouped tables keep a line between
    groups? (Δ-75)
74. `aria-sort` only on the sorted column; an unsorted sortable column shows ChevronsUpDown? (Δ-75)
75. A sticky header needs the panel or a card (on the bare canvas it shows a white strip)? (Δ-75)
76. MetricCard's `trend`, so "good news, going down" shows a down arrow in a positive tone? (Δ-77)
77. List rows on the record and floor pages move onto the card's inset, record rows with 12px above and
    below? (Δ-76)
78. Lines kept on purpose: the queue's list header strip, the record's description list rule, the
    floor's stepper marks, the task tool's dev list and project boxes, the strip dividers between
    metrics in `examples/operations-queue.tsx`? (D-70, D-71)

### Slice 4 (buttons, fields, badges)

79. Presentation compact buttons at 44 (were 36)? (Δ-78)
80. The static `ud-btn` keeps its 1px transparent border (2px wider than React secondary, as before)?
    (Δ-78)
81. A one-line Textarea is `rows={1}`; without `rows` it stays 6rem? (Δ-80)
82. The close button 8px from the corner, the title 4px clear of it? (Δ-80)
83. `variant="outline"` falls back to the tag at run time (and is a type error)? (Δ-82)
84. The queue's method chips become neutral tags; the card page's status uses the icon look? (Δ-82)
85. lucide-react pinned `~1.91.0`, the version the static masks are drawn from? (Δ-84)
86. Alert keeps its own icons (Check, Clock, Cog), which differ from the badge's, until a later wave?
    (Δ-82)
87. One test now allows 16 differing pixels on a forced focus ring (fractional label width); the
    control pages' axe test has a 10 minute limit? (Δ-78)

### Slice 5 (static batch, docs)

88. `ud-alert` mirrors today's Alert, with no actions, dismiss or flush form until wave 2? (Δ-85)
89. The React Skeleton fixed to pulse once per 1200ms again, as its static twin does? (Δ-86)
90. The static catalog draws no skeleton (nothing on it loads); its markup sits in a comment? (Δ-86)
91. The static-only workbench pages take their future React names (`search`, `progress`, `steps`,
    `pagination`, `disclosure`) and say the twin comes in wave 3? (Δ-88)
92. Pagination's workbench shows rest and focus only (four columns wrapped the page run); tests hold its
    hover and press? (Δ-88)
93. Pagination's current page is the selected fill with an inset border and a 600 figure, never the
    accent; the progress bar uses the Slider's roles? (D-74)
94. Steps: each mark in the tag shape and the neutral tone, the current step in ink, a done step shows a
    check, no lines join the steps? (D-74)
95. The static catalog's placeholder fr-CA content (8 articles on two pages, 18 of 24 sizes, an info
    alert, two questions), and its table region renamed "Tableau des quantités par taille" to fix an
    older axe defect? (Δ-89)
96. DESIGN.md's `rounded.sm` corrected from 6px to 7px, the presentation token since before this wave?
    (Δ-90)
97. README "Tailwind compatibility" says Tailwind 4 only and maps the roles with `@theme inline`?
    (Δ-90)

## 3. Your four open questions

Answered on 2026-12-12: Q1 "B. Amend (Recommended)", Q2 and Q4 and part 2 of Q3 with "Take all three
(Recommended)", Q3 "B. One colour per step (Recommended)". The next section lists what each changed. The
questions as they were asked:

- **Q1. D-11.** It says "Density is not a fault in operations", in your words. Does A's calmer screen
  supersede that conviction, or amend it (calm by default, dense on request through the Compact
  setting)? Only your own words can change D-11; until then it is not marked superseded. (D-69)
- **Q2. Dark field border #7c705e.** One step lighter than #786c5a, both profiles, so a field on a
  muted fill reaches 3:1 (2.89 to 3.06)? It reverts in one token. On presentation dark's hover step it is
  still 2.82:1; no field sits there today. (Δ-63, line 4)
- **Q3. The operations dark ladder and presentation dark pressed #3e382f.** Operations dark: the panel
  and raised surfaces #191714, the well #0c0b0a, muted #1e1b18, hover #221f1b, pressed #27231f. Keep
  these, and presentation dark pressed #3e382f? (Δ-61, Δ-62, lines 2 and 3)
- **Q4. The darker udprint PDF secondary text #685f52.** Client PDFs drawn by udprint read the
  presentation secondary text role, so their secondary text is #685f52 (was #706759) since wave 0.
  Keep it, or must PDFs stay as they were? Keeping the old value changes D-66. (D-67 (b), D-66; wave 0
  line 25)

## Your answers of 2026-12-12

One line per change, with the address to check it (light, then `&theme=dark`, then `&viewport=mobile`).
Each is `PROPOSED` until you approve it there.

- **D-11, "B. Amend (Recommended)"** (D-11's amendment, Δ-106): operations opens calm at 44px; the
  production table opens compact (36px on a mouse) until a person chooses, and a chosen density wins
  everywhere. Product default:
  http://localhost:3000/?page=ops-table&design=operations ; a chosen Standard, 44px:
  http://localhost:3000/?page=ops-table&design=operations&density=standard ; the job queue, calm:
  http://localhost:3000/?page=ops-queue&design=operations . At 375 the table keeps 44:
  http://localhost:3000/?page=ops-table&design=operations&viewport=mobile
- **The Appearance section offers Automatique** (Δ-106): Automatique (checked until you choose), Standard
  and Compacte, its note naming the production table:
  http://localhost:3000/examples.html?screen=appearance (it switches theme with its own choices; resize
  the window to 375 for the phone).
- **Labels, "E. Show less (Recommended)"** (D-75): each queue row shows the title, the due date or
  Overdue (the warning icon and the word), the status tag and the owner, one line at 1280; code, client,
  methods and quantity are in the peek:
  http://localhost:3000/?page=ops-queue&design=operations ,
  http://localhost:3000/?page=ops-queue&design=operations&theme=dark ,
  http://localhost:3000/?page=ops-queue&design=operations&viewport=mobile
- **The Method filter** (D-75, Δ-107): beside the status filter at 1280; below 1024px both sit in a
  "Filters" sheet, so the toolbar keeps one row:
  http://localhost:3000/?page=ops-queue&design=operations&viewport=tablet and
  http://localhost:3000/?page=ops-queue&design=operations&viewport=mobile
- **The record shows one box** (D-75): Payment and Methods in the Details card are plain text:
  http://localhost:3000/?page=ops-record&design=operations
- **The production table's late date** (D-75): "Late" in red becomes the date plus "Overdue" in the
  warning icon look: http://localhost:3000/?page=ops-table&design=operations (UD-2041 and UD-2049; at
  375 in the cards).
- **The label standard in DESIGN.md** (D-75): "Labels on a row", under "Components", and the D-11
  bullets under "Visual conviction".
- **Dark steps, "B. One colour per step (Recommended)"** (Δ-61): already built; now also tested so no
  hover, press or the well is 1.00:1. A tab's hover in its list and the dialog's close button:
  http://localhost:3000/?component=tabs&design=operations&theme=dark and
  http://localhost:3000/?component=dialog&design=operations&theme=dark ; queue rows hovered and
  selected: http://localhost:3000/?page=ops-queue&design=operations&theme=dark
- **Dark field border #7c705e, "Take all three (Recommended)"** (Δ-63): already built, both dark
  profiles: http://localhost:3000/?component=input&quadrants=1 . One gap stays listed: a checkbox or a
  field in a selected row sits on the selected fill #382f25 at 2.71:1. #847764 would reach 3.00:1; that
  is a new question for you, not taken.
- **Presentation dark pressed #3e382f** (Δ-62): already built:
  http://localhost:3000/?component=tabs&design=presentation&theme=dark
- **Client PDF secondary grey #685f52** (D-67): kept, as built since wave 0; the print page:
  http://localhost:3000/?page=print&design=presentation
- **`E2E_WORKERS`** (tooling): `E2E_WORKERS=4 npm run validate` runs the browser tests with 4 workers;
  README "Build and verify".

Your remaining answers (applied 2026-12-13, round 27, Δ-142 to Δ-146):

- **The floor density, "Yep remove floor"** (D-70 amended, Δ-142): the Density control offers Product
  default, Standard and Compact, no Floor; an old Floor address opens on Product default:
  http://localhost:3000/?page=ops-table&design=operations&density=floor . The workbench's Density
  offers Default and Compact, and the table, menu and picker pages lose their Floor examples:
  http://localhost:3000/?component=table&quadrants=1 , http://localhost:3000/?component=menu&quadrants=1 ,
  http://localhost:3000/?component=picker&quadrants=1 . A product that set `data-density="floor"` falls
  back to the normal values (CHANGELOG v4.0.0, Breaking).
- **Shop Floor, "operations keep regular density but its for mobile so take that in context"** (Δ-143):
  the press screen is operations at the normal density, phone first: 44px rows, step button and toast
  buttons on a phone, the 14px body, its badge back to the normal tag. Its menu label is "Shop Floor,
  phone press screen"; the address is unchanged. In a 375px frame, so the phone's 44px targets apply:
  http://localhost:3000/?page=ops-floor&design=operations&viewport=mobile&frame=1 , then `&theme=dark` ,
  then the desk, http://localhost:3000/?page=ops-floor&design=operations (32px controls on a mouse). The consumer note is CHANGELOG v4.0.0 "For Shop Floor".
- **GlobalVision's theme, "New Appearance setting (Recommended)"** (Δ-144): a note only, CHANGELOG
  v4.0.0 "For GlobalVision": the provider swap, the storage key and the no-flash script that replace
  next-themes. The Appearance section it points to:
  http://localhost:3000/examples.html?screen=appearance
- **Phone pagination, "Previous, Page 5 of 12, Next (Recommended)"** (D-74 amended, Δ-145): the static
  `ud-pagination` is one line at 375 and the numbers on a desk. The workbench page is in English
  (Previous, Page 5 of 12, Next). The line follows the width, so look in a 375px frame (`&frame=1`; the
  inline 375 box keeps the window's width and shows the numbers):
  http://localhost:3000/?component=pagination&design=operations&viewport=mobile&frame=1 , then
  `&theme=dark` , then the desk, http://localhost:3000/?component=pagination&quadrants=1 . In the
  static catalog, in French under the articles, the 375 frame shows Précédent, Page 1 sur 2, Suivant
  and the 1280 frame the numbers:
  http://localhost:3000/?component=page-canvas&design=presentation&theme=light . The React Pagination
  comes in wave 3.
- **Metric trend, "Arrow plus hidden word (Recommended)"** (D-71 amended, Δ-146): MetricCard's change
  reads "hausse +8", "baisse" or "stable" to a screen reader on a French page, "up +8", "down" or "no
  change" on an English one; nothing changes on screen (the word is hidden). The showcase is in English,
  so it says "up": http://localhost:3000/?component=metric-card&quadrants=1 and the metrics page
  http://localhost:3000/?page=dashboard&design=operations ; to hear it, a screen reader on the change,
  or the accessibility tree of the browser's developer tools. The French words are held by
  `tests/components/cards-and-tables.test.tsx`.

## 4. Held items and open issues

### Held, not built

- W1-12, the sidebar rail: the plan's cut line, moved to wave 4 with `AppShellHeader`.
  `--sidebar-rail-width` is published with no reader until then.
- W1-26, the Login, Dashboard and Analytics pages rebuilt from registry parts: moved to wave 2 (Δ-91).
- W0-21's static label rule: still held (no static page puts a label beside a `ud-input`).
- `ud-alert`'s actions, dismiss and flush form wait for wave 2 with the React side (Δ-85).
- A sticky first column, ListRow, DataTable: wave 3, as planned.

### Open issues from the reports

1. Muted fills vanish in a card in the panel: in operations light `--muted` (#f4f1ea) equals
   `--panel-card`, so a table footer, the production table's group rows inside a card and other muted
   fills there do not show. The neutral badge tag (#f1eee8) barely shows on it either; its word still
   reads 4.5:1. Needs a decision on the muted fills.
2. A neutral Counter in the sidebar is subtle on the operations canvas.
3. A sticky table header on the bare canvas shows as a white strip (Δ-75).
4. The workbench's framed examples do not receive the showcase density yet; pages and compare frames do.
5. The static `ud-app-shell` toolbar has no wrap, so its input overflows at 375px in the workbench
   static frame (likely older than this wave).
6. Five matrices moved by a subpixel in slice 2; the cause (the workbench toolbar above them) is
   inferred, not proven.
7. Products on lucide-react below 1.91: any shadcn add now pulls 1.91 (Δ-84). GlobalVision should check
   its icon imports.
8. `npm audit` reports 12 vulnerabilities (6 moderate, 5 high, 1 critical); not checked against the
   state before the toolchain move.
9. The registry install test likely fetches `utils` from ui.shadcn.com (inferred), so it is not fully
   offline.
10. Fixed by Δ-93: the Slider paired `group-active` with `group-data-[disabled]`, so a disabled slider
    could press; the disabled rules now outrank the press.
11. Seven files no slice edited are CRLF in the working tree while the index is LF, for example
    `showcase/src/pages/ops/queue-data.ts`, `showcase/src/workbench/example-kit.css` and
    `showcase/src/workbench/specs/checkbox.tsx`; git writes them as LF on commit (`eol=lf`).
12. The control pages' axe test takes about 3.6 minutes alone; splitting it per page is the better fix.
13. At the v3.10.0 release: add v3.10.0 to `versions.js` and `history/`, then delete
    `showcase/public/frozen/` and the FROZEN map in `App.tsx` (Δ-71).
14. The five new static patterns have no React twins until wave 3 (D-74); their workbench pages say so.
15. `WAVE1_PENDING_HOOKS` in `scripts/test-registry.mjs` now holds only `sidebar-rail-width`, for the
    rail in wave 4.
16. Still pending you: every D-69 to D-75 part, Δ-58 to Δ-107, W0-Q6, D-11's amendment, and all of
    wave 0 (round 26).
17. New from your answers: the dark field border on the selected fill #382f25 is 2.71:1 (listed in
    `KNOWN_BOUNDARY_GAPS`); #847764 would reach 3.00. The floor's "Next in queue" rows and the task
    tool's overdue mark (a Clock in its own colour) were checked against the label standard and left:
    the floor has no peek, and D-65 owns the task tool (D-75).
18. From the remaining answers (Δ-142 to Δ-146), for wave 3's planner: the React `Pagination` (wave 3)
    must write the same markup as the static twin, a `ud-pagination-page` line ("Page 5 sur 12",
    "Page 5 of 12" in English) before Next, one line under 768px and the numbers from 768px, the current
    number `aria-current="page"`; its slice owns the French and English words ("Précédent", "Suivant",
    "Previous", "Next"). Δ-142 to Δ-146 are taken, so wave 3's derived entries start at Δ-147.
19. MetricCard has no static twin (its workbench page says so), so the hidden word is React only; a
    static metric pattern, if one comes, needs the same word. MetricCard is now a client component
    (`"use client"`), which matters for a GlobalVision server component that rendered it directly.

### Release order

v3.10.0 (wave 0) is released first, then v4.0.0 (wave 1), so `history/v3.10.0` holds wave 0 and the
frozen copy can go. Kaleb, 2026-12-12: "Yes to the release order: v3.10.0 before v4.0.0 is fine.
Releasing itself still waits for my go-ahead." Nothing here releases anything.

## Screenshot baselines regenerated in this wave

Each was regenerated only after its diff was read; the reasons are the slices' own.

- **Toolchain, 24:** ops-queue, ops-table and ops-floor at 1440 in all four quadrants (the 24px lockup,
  lucide 1.x icons, the 176px select); ops-record at 1440 and 375 in all four (no tab panel margin,
  8px up); the Alert and StatusBadge matrices with and without proposal A (lucide redraws Cog and Star).
- **Slice 1, 49 regenerated and 16 deleted:** 24 operations page shots (A's tokens), 6 presentation dark
  (field borders #7c705e), 4 task in presentation (rows 48 to 44), the Button matrix and 15 control
  matrices (32px, 6px corners, focus offset, ladders); the 16 `-a-quiet-canvas` matrices deleted.
- **Slice 2, 39:** 32 page shots (the work panel, the NavItem sidebar, toolbars no longer compact), 5
  matrices (ChoiceGroup, Badge, Alert, StatusBadge, Button: a subpixel shift), 2 new (NavItem, Counter).
- **Slice 3, 36:** task, ops-queue, ops-record, ops-table and ops-floor page shots (row lines removed,
  cards without borders on `--panel-card`, table lines on the cells, sort icons, group rows).
- **Slice 4, 43:** 9 matrices (Button, IconButton, NativeSelect, Textarea, Checkbox, Switch, Tabs,
  Badge, StatusBadge) and 34 page shots (tags for pills, centred select values, body-size labels).
- **Slice 5, 1:** the Alert matrix, which gains its `ud-alert` row under every tone and layout; the
  React rows only move right with the wider label column.
- **After your browse, 8:** the ops-table page shots at 1440 and 375 in all four quadrants: everything
  under the view bar moves 1px down, since the bar keeps its 41px (53 at 375) in both states (Δ-101).
- **Total:** 200 regenerations (2 of them new files; some files were regenerated more than once) and
  16 deletions. Slice 5's final full run: 300 passed, 1 skipped (the live-proposal test, with no
  proposal live).
- **Final check after the fixes (2026-12-12):** no baseline regenerated; the full suite, 397 tests:
  396 passed, 1 skipped (the same live-proposal test).
- **Your remaining answers (2026-12-13), 7:** the ops-floor page shots at 1440 in all four quadrants
  and at 375 in both operations themes: the press screen drops the floor density (normal 44px rows on a
  phone, 32px controls on a mouse, the 44px toolbar, 16px padding, the 14px body) and its badge
  override, so the presentation shots change only in the two "Ready" tags (Δ-142, Δ-143). The Button
  matrix: 905 pixels of anti-aliasing at a new subpixel offset, the matrix itself unchanged; the
  likely cause is the page's D-69 rule line, which drops the floor and re-wraps the rules above it
  (inferred, not proven). The ops-floor shots at 375 in presentation did not move.
