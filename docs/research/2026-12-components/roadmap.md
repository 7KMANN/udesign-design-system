# Component roadmap (ECH-527)

Written 2026-12-11 on branch `feat/ops-reskin-proposals`, one commit past release v3.9.0. This is a
plan, not a decision. Nothing here is approved or released. Every change below starts as a
showcase page and needs Kaleb's approval in a browser, in both themes and at 375px, before it is
recorded as `APPROVED D-nn` and released (AGENTS.md, "Changing this repository").

**The look it plans for:** written for **A. Quiet Canvas** ([a]): a stone canvas with one white
work panel inset 8px, with 10px corners and a hairline rim; the sidebar on the canvas with no edge,
its current item a white tab cut from the panel; no card borders, a card one tone step off what it
sits on; Geist with tabular figures, mono for codes only; 4/6/10 corners; 32px controls on a mouse
(toolbars and the compact size included) and 44 on touch; 44px rows and 36px header rows; a 44px
toolbar; 16px padding. Row lines and density were answered on 2026-12-11 (below).

**Owner answers, 2026-12-11 (Kaleb, in the question dialog; not yet `APPROVED D-nn`, which still
needs the built pages approved in the browser):**

- **The pick moved to A. Quiet Canvas** (`proposals/a-quiet-canvas/`): "the more im looking at it
  the more im liking the A So swithc to that". This roadmap is re-derived from A; the values that
  changed are listed at the end of 7.3. B2 stays a listed proposal ([b2]).
- **Control size, "Button and field height on a mouse":** "32 everywhere on a mouse". One control
  height for every control on a fine pointer from `md`, toolbars and the compact size included; 44
  on touch and under 768px; 40 in the floor density. A as first built dropped to 28 in toolbars and
  in the compact size: that is superseded.
- **Q6, row lines:** "Lists none, tables light (Recommended)". Lists such as the job queue and
  task rows have no row line; data tables keep a light 1px divider, #e4ded0 light, #474036 dark.
  D-70, `wave-1-plan.md` 3.4.
- **Q7, density:** "44 default 36 toggle but this is a main GLOBALVISION setting for example or
  anywhere in a project settings not per page appearance mode is now more than just like or dark
  mode we have more options". Lead's reading (a default, stated as such): density is an app-wide
  Appearance setting on the document root beside light and dark, 44 default, 36 compact, the floor
  56, chosen in a product's settings; no per-table or per-page switch. D-70, `wave-1-plan.md` 3.2
  and 3.3.
- **Q1, library:** (b) the look first on today's Radix, new overlays and pickers on Base UI from
  v4.1.0, the rest in v5.0.0. Wave 2 records it as D-76 (`wave-2-plan.md` section 2; round 27 took D-75, so the plan's numbers move up one).
- **Q2, rows that hold pickers:** (a) the title is the open target stretched over the row, the
  checkbox and pickers sit on top; a highlight (J and K) separate from the ticked selection. Wave 3 builds it as D-86 (`wave-3-plan.md` section 3.1).
- **Q3, undo:** (b) apply at once, an 8 second "Annuler" toast, Ctrl+Z still works after it; ticks
  in task lists keep the 3 second hold; deletes, invoices and money still ask first. Wave 2 records
  it as D-77 (`wave-2-plan.md` section 3.6).
- **Q4, cards:** (a) no card has a border; tone lives in badges, icons and figures; no nested cards
  in operations.
- **Q5, specimen grids:** not asked; the workbench assumes (a), labelled "Specimen".

**Inputs.** Every file below was read in full. They are cited by tag.

| Tag | File |
|---|---|
| [inv] | `docs/research/2026-12-components/inventory.md`: what the system ships, item by item |
| [gv] | `docs/research/2026-12-components/consumers-globalvision.md`: GlobalVision and ECHELON |
| [oth] | `docs/research/2026-12-components/consumers-other.md`: Boutique, UDesign Pages, Shop Floor, status page, Parquet |
| [pri] | `docs/research/2026-12-components/primer-and-github-projects.md`: Primer and GitHub Projects |
| [trk] | `docs/research/2026-12-components/modern-trackers.md`: Linear, Plane, Attio, Notion, Geist |
| [fnd] | `docs/research/2026-12-components/foundations.md`: shadcn, primitive libraries, the web platform |
| [wb] | `docs/research/2026-12-components/workbench.md`: the showcase as a component workbench |
| [a] | `proposals/a-quiet-canvas/README.md` and `tokens.css`: the pick, as a token overlay ("issue n" is its "Needs a component change" list) |
| [b2] | `proposals/b2-ledger-quiet-cards/README.md`: the earlier pick (B. Clear Ledger with A's cards), as a token overlay; still a listed proposal |
| [syn] | `docs/research/2026-12-ops-reskin/synthesis.md`: the earlier token research |

External claims carry a numbered source, `[S1]` and so on, listed with its URL in section 8.
**Unverified** marks what no file could confirm. **Proposal** marks an idea of this roadmap that
nobody has tested yet.

Words used below:

- **Fine** means a mouse or trackpad on a screen 768px wide or more (`md`). **Touch** means a
  touch pointer, or any screen under 768px. A's 32px controls apply on fine only.
- **Accent** is the one accent-filled control a screen may spend (AGENTS.md rule 5).
- **Static twin** is the plain-CSS version of a component, for pages with no React.

---

## 1. How the system works today

### 1.1 What is in the box

- **Tokens.** The named values every screen reads: colours, sizes, corners, spacing and motion.
  There are two profiles, `presentation` (shown to clients) and `operations` (tools staff work
  in), each in light and dark.
- **Components.** 37 registry items: 23 base controls and surfaces, 13 patterns, and the `core`
  install set [inv].
- **Rules.** Six rules in AGENTS.md, the details and 33 numbered bans in DESIGN.md, and a checker,
  `udesign-check`, that finds 12 kinds of break in a product's code [inv].

### 1.2 Three ways it reaches a product

```text
                 udesign-design-system, released as a Git tag (today v3.9.0)
                                         |
        +--------------------------------+---------------------------------+
        |                                |                                 |
 (1) React components             (2) Tokens stylesheet             (3) Static twin
 source: registry/new-york/ui     dist/tokens.css                   ud-* CSS classes, appended
 built to public/r/*.json         colours, sizes, corners,          to dist/tokens.css, plus
 "shadcn add @udesign/card"       motion, both profiles,            dist/ud-gallery.js (the
 copies the code into the app     both themes                       photo carousel). No React,
        |                                |                          no build step.
        v                                v                                 v
 GlobalVision (pins v3.8.0)       linked once by every app          UDesign Pages (copy of v3.6.0)
 Boutique (pins v3.7.1)           and every static page             Shop Floor (pastes v3.9.0)
 After the copy, the code
 belongs to the app.
```

1. **React components, through shadcn.** Yes, it is still shadcn. shadcn is a tool that copies a
   component's source code into an app. UDesign publishes its own catalogue of 37 items under the
   name `@udesign`, pinned to a release tag. An app runs `npx shadcn add @udesign/<item>` and gets
   the file in its `components/ui/` folder. From then on the code belongs to the app: an update is
   a fresh copy and a merge by hand [inv]. "shadcn" here means the copy tool and its file format,
   not shadcn's look: the components are drawn with UDesign tokens. Their behaviour (focus,
   keyboard, open and close) comes from Radix, 8 packages [fnd].
2. **The tokens stylesheet.** `dist/tokens.css` holds every value. Every app links it once, pinned
   by tag, and sets the profile and theme on `<html>`. The React components read only these
   values, so tokens and components must come from the same tag [inv].
3. **The static twin, for UDesign Pages.** UDesign Pages is written by Python scripts into plain
   HTML files. There is no build step and no React, and clients open the pages on their phones. So
   its components are plain CSS classes (`ud-btn`, `ud-card`, `ud-table` and 11 more) that ship
   inside the same `dist/tokens.css`, plus one script: `dist/ud-gallery.js`, the photo carousel
   (Swiper 14.3.0, 7.3 KB gzipped [fnd]). The gallery is the one component whose React and static
   versions run the same behaviour code (`gallery-core.ts`), so they cannot drift apart. It is the
   model for every future static component (D-54). UDesign Pages copies the files byte for byte
   and checks the copy [inv].

A fourth path sits outside this roadmap: the Python print kit `udprint` for client PDFs (D-66).

### 1.3 The showcase, "the preview tool"

`npm run dev` serves it on port 3000. It is a Vite and React page that renders the registry source
directly, with switches for profile, theme, viewport, release and proposal overlay. Nothing ships
from it. It is where Kaleb approves a change before it is recorded. Today it is a sampler, not a
test bench: it shows 27 of 36 components, mostly once, and never shows hover, pressed and focus
side by side [wb].

### 1.4 Who uses what

| Product | What it is | Paths | Pin | Note |
|---|---|---|---|---|
| GlobalVision | Next.js CRM and ECHELON; React 19, Tailwind 4 | 1 and 2 | v3.8.0 | 56 files in `components/ui`: 15 from the registry (11 exact, 4 lightly changed), 12 hand-merged hybrids, 20 stock shadcn, 9 local [gv] |
| Boutique | group ordering; React 19, Tailwind 4 | 1 and 2 | v3.7.1 | 33 copies, identical to the registry; 0 checker findings [oth] |
| UDesign Pages | catalogues, admin console, Selection runner | 3 | copy of v3.6.0 | uses few `ud-` classes; 7,607 lines of local CSS [oth] |
| Shop Floor | one Claude artifact | 2 and 3, pasted in | v3.9.0 | extends `ud-` classes wherever the twin is missing [oth] |
| Status page | React 18, Tailwind 3.4 | 2 only | v1.3.1 | its own 964-line CSS, already token-based [oth] |
| Parquet workbench | offline HTML report | 2 only, embedded | v1.5.0 | not in git [oth] |

### 1.5 What is missing

The registry has no menu, popover, command palette, combobox, toast, date picker, navigation item,
segmented control, keyboard hint or side panel [inv] [trk]. Every product built its own, often
several times (section 2). That is where the drift is. Products are current on what the system
ships: from v3.6.0 to v3.9.0 the component layer barely moved [oth].

---

## 2. The gap

### 2.1 Target baseline

Every spec in 2.3 uses these values. Light / dark. Source: [a], with Kaleb's control size answer
applied, and `dist/tokens.css` where A keeps today's value. [trk] section 2 was written for B2;
where it differs, A wins.

| Role | Value |
|---|---|
| Canvas (the page) | #f4f1ea / #11100e (`--background`, today's value) |
| Work panel | #ffffff / #191714 (`--card`, `--shell-panel`). From 768px: inset 8px from the top, right and bottom (`--shell-inset`), 10px corners (`--shell-radius`), a 1px rim #e4ded0 / #2b2722 (`--shell-edge`), contents clipped. Under 768px: full bleed, no inset, no corners |
| Sidebar | on the canvas, #f4f1ea / #11100e, no edge (`--sidebar-border` transparent, width 0), 240 wide |
| Current nav item | a white tab cut from the panel: #ffffff / #191714 (`--sidebar-accent` is `--card`). Never the accent |
| On the canvas: sidebar, overlays, a card in the panel | hover #efe9dd / #211e1a, pressed #e4ded0 / #25211c (`--canvas-hover`, `--canvas-pressed`) |
| In the panel: toolbar and panes | hover #f4f1ea / #211e1a, pressed #e4ded0 / #25211c (`--panel-hover`, `--panel-pressed`) |
| Selected | #f3ead9 / #382f25 plus a 2px bar #9e7545 / #dec5a6 (`--interactive-selected`, `--interactive-selected-border`) |
| Card on the canvas | #ffffff / #191714, no border, no header band |
| Card in the panel | #f4f1ea / #11100e (`--panel-card`, the canvas tone), no border, no header band; fields inside turn #ffffff / #191714; the canvas ladder inside |
| Secondary fill | #e9e3d6 / #2b2722, one value on every surface |
| Muted fill and muted text | fill #f4f1ea / #211e1a; text #685f52 / #c4b9a8 |
| Inset well | #efe9dd / #12100e (`--surface-sunken`, today's value) |
| Overlays | menus, popovers and select lists on #ffffff / #191714 (`--popover`); dialogs and sheets on `--surface-raised`, #ffffff / #211e1a; the canvas ladder inside; 10px corners |
| Divider | #e4ded0 / #474036, 1px: under the column header row, at the foot of the toolbar, on the seam between a list and its peek. No card borders. Rows: see the next line |
| Row lines | **Answered (Q6): "Lists none, tables light" (D-70).** The options were: "Lists none, tables light": no line in lists such as the job queue; a 1px #e4ded0 / #474036 line under each row of a data table with many columns. "No lines anywhere" (A as built): no line in a pane (`--border-width: 0` inside panes, table rows transparent); only the column header keeps its line. "Light lines everywhere": B's 1px #e4ded0 / #474036 line under every row, on A's canvas and panel |
| Field line | `--input` #d6cdb9 / #786c5a; `--border-strong` #8a8172 / #786c5a on hover, focus and emphasis |
| Corners | 4 (`--radius-sm`: checkbox, keyboard hint), 6 (`--radius`: controls, nav items, chips, tooltips), 10 (`--radius-lg`: the panel, cards, alerts, menus, dialogs). Badges and counters stay pills. Controls at 4 is open (7.3, item 17) |
| Controls | one height: 32 on a mouse from 768px, toolbars and the compact size included; 44 on touch and under 768px; 40 in the floor density (52 on touch). Inline padding 12 (10 compact) |
| Rows | 44 (`--row-height`); column header rows 36 (A sets 36 for every pointer); a group heading in the body stays a 44 row; floor 56 (60 on touch) |
| Density | **Answered (Q7): 44 default, 36 compact, as an app-wide Appearance setting (D-70, lead's reading).** The options were: "44 default, 36 toggle on big tables": every screen opens at 44; a large table offers each person a Compact switch to 36 (fine only); floor 56. "One height, 44" (A as built): `data-density` compact and comfortable pinned to 44; floor 56. "Set per screen by us": each screen fixed at 36, 44 or 48 when it is built, no switch; floor 56 |
| Nav items | 32 on a mouse, 44 on touch, 40 floor (52 on touch) |
| Toolbar | 44, hairline included (56 in the floor density); a 44 view bar under it while a filter is set |
| Padding | 16 in cards, dialogs and sheets (`--surface-padding`; 20 in the floor density); table cells 12 inline and 8 block (12 block in the floor density); a pane's content column at most 64rem |
| Type | body 14/20, secondary 13/18, labels 12/16 (the floor); h3 14, h2 16, h1 20, display 24 at -0.02em; every title 600; Geist with tabular figures (`--font-numeric` is Geist); mono (`--font-data`) for codes such as J-2418 only. Floor density: body 16, secondary 14/20, h1 24 |
| Focus | 2px ring at a 1px offset (`--focus-ring-width`, `--focus-ring-offset`) |
| Elevation | none on the page; overlays only, on `--shadow-3`: a 1px ring (ink at 7% / #2b2722) plus soft layers |
| Peek width | `min(50%, max(22rem, 100% - 44rem))` |
| Motion | the existing roles: instant 70, fast 150, standard 250, emphasis 280, slow 350 (ceiling) |

Binding on every row of the tables below: one accent-filled control per screen and none in chrome,
navigation or a repeated block (the current nav item and the selection are tone, never the accent);
a pressed state on everything interactive; `Button pending` on anything awaited; motion roles only;
tokens only; `Pressable` for a clickable row or card, a row that holds pickers opening through its
title (Q2), and no press on a `TableRow`; one control height per pointer; no card border and no
card inside a card in operations (Q4).

**Where A's values meet** (read from the values, not yet seen in a browser; the Card page in 4.2
settles each):

- In dark, the muted fill, the canvas hover and the panel hover are one value, #211e1a. A control
  drawn on the muted fill (filter chip, segmented track, a filled group band) has no hover step; in
  light the panel hover equals the muted fill (#f4f1ea). Such a control needs its own ladder, or the
  secondary fill (#e9e3d6 / #2b2722) as its rest.
- In dark, a card in the panel (#11100e) is the inset well's tone (#12100e), so a well or a ring
  track inside it disappears. [b2] saw this when it tried A's dark card (its option 1).
- In dark, dialogs and sheets draw on #211e1a, which is also the hover A gives overlays: a hover
  inside a dark dialog shows no step.
- On a light card in the panel the selected fill is 1.06:1 against the card [a]: the 2px bar
  carries the selection there.

### 2.2 Ranked list

**How it is ranked:** first by how many screens and products rebuild it today (counts from [gv]
and [oth]), then by how central it is to Linear and GitHub style tracking, then by whether later
items depend on it. The rank says what matters most. The wave (section 5) says when it can ship,
which also depends on foundations.

Target specs are in 2.3, under the same number.

| # | Component | Do | Today in the system | What products built instead | Best reference | Static twin for Pages | Wave |
|---|---|---|---|---|---|---|---|
| 1 | Card | Change | 1px border, `--shadow-2`, `--radius-lg` shared with Dialog; no card tokens, so A's overlay reaches it through `[data-slot="card"]` rules [a] (the B2 draft remapped 6 tokens the same way [inv]) | GlobalVision: 149 `<Card>` in 65 files (71 override it) plus about 103 hand-built bordered boxes in about 60 files [gv]. Boutique: 6 files. Pages: `card` family, 68 rules. Shop Floor `.panel.ud-card`, `.ud-card.list`. Status `.admin-card` [oth] | A's card and Linear's tone separation [syn]; not Primer's bordered card [pri] | Yes. `ud-card` exists; it must read the same card tokens | 1 |
| 2 | Button | Change | 6 variants; sizes `compact`, `default`, `icon`; `pending` sets native `disabled`, so focus leaves [inv] [fnd] | GlobalVision hybrid: 203 importers, 6 sizes, `sm` at 172 call sites, pending keeps focus [gv]. Shop Floor `.destr`, `.lnk`, `.step`, `ud-btn[aria-busy]`. Status `.sp-btn-*`. Pages: 47 `btn` rules; 3 generators redefine `ud-btn` in pixels [oth] | Primer Button [S3] | Yes. Add sizes, destructive, link, pending | 1 |
| 3 | Table, then DataTable | Change, then add | Native table in a scroll region; selected row is a fill only; no sort, group, sticky header or selection column [inv] | GlobalVision: 6 implementations (leads, TanStack, 877 lines in 4 files; relation 643, hand-written; parcels 411; ECHELON project table 252; XKEYSCORE 315) and 21 more plain users; `aria-sort` 0 times [gv]. Showcase `SortHead`, `GroupToggle` (`OpsTable.tsx`) [inv]. Boutique `People`, `KitGrid`, `PagedList`. Parquet sticky, sortable tables. Status `.log-table` [oth] | Primer DataTable for read tables [S6]; GitHub Projects table for grouping and views [S11] | Yes. `ud-table` exists; add sticky header, sort header, selected row, pagination | 1 (Table), 3 (DataTable) |
| 4 | Popover and Menu (dropdown, context) | Add | None [inv] | GlobalVision: stock shadcn `dropdown-menu.tsx` (266 lines), 24 menus in 22 files, a "More" trigger in 10 files, `popover` in 14 files; ECHELON 7 menus, re-declaring `data-scenario="task"` on portalled roots 7 times [gv]. Showcase hand-built `Menu` (`task-tool/parts.tsx`) [inv]. Status `.force-sel` [oth] | Primer ActionMenu for keys and rules [S4]; Linear for density [S62] | Later. A `popover` element plus a small script | 2 |
| 5 | Combobox and value pickers | Add | None. `Select` cannot filter [inv] | GlobalVision: 9 hand-built Popover plus Command comboboxes (only 5 set `role="combobox"`) and local `suggest-combobox.tsx` (228 lines, 7 importers) [gv]. Selection runner needs multi-choice; `ChoiceGroup rows` is single-choice [oth] | Primer SelectPanel [S5]; Linear's one-key pickers [S17] | No, for now. Single choice uses a static `NativeSelect` | 2 |
| 6 | Toast with undo | Add | None [inv] | GlobalVision: `sonner` in 42 files, 180 calls; ECHELON `undo-toast.tsx` (149 lines) with a timer and a copy inside modals [gv]. Shop Floor `.toast` (3s undo). Status `.admin-toast`. Boutique `Say`, inline [oth]. Showcase `UndoToast` [inv] | Linear for undo [S21]; Geist for rules [S25]; Plane's Propel for anatomy [S30] | Yes. CSS plus a small script | 2 |
| 7 | List row family (ListRow, selection, bulk bar) | Add | `Pressable` is one button, so a row cannot hold pickers; no selected state; J and K keys are page code [inv] [trk] | ECHELON rebuilt the showcase task row family, about 970 lines (`rows/task-row.tsx` 253, `task-tick.tsx` 120, `marks.tsx` 74, question cards twice) [gv]. Shop Floor `.mrow`, `.row`, `.grp`, `.jcard`. Runner `.candidate-row`. Status `.svc-row`, `.admin-bulk-bar` [oth] | Linear [S17] | Yes, a CSS row pattern; no selection model | 3 |
| 8 | Navigation (NavItem, groups, rail) | Add, as `AppShell` parts | `AppShellSidebar` is an empty slot [inv] | GlobalVision: stock shadcn `sidebar.tsx`, 748 lines; ECHELON second rail, 357 lines in 6 files [gv]. Showcase nav built 3 times [inv]. Pages admin `.sidebar`, `.nav-item`. Parquet `.rail`. Status `.admin-shell` [oth] | Primer NavList, without its accent bar [S9] | Yes, `ud-nav-item`, CSS only | 1 |
| 9 | Peek (side panel) | Add, as an `AppShell` part | None; `--peek-width` is published and read by nothing; `Sheet` only [inv] | GlobalVision: 9 record containers in 4 models; ECHELON `panel/detail-panel.tsx` (632 lines plus 115) is the only Linear-style one; parcel dialog 1,521 lines [gv]. Showcase `JobPeek`. Shop Floor `.split`, `.panel`. Parquet `.drawer` [oth] | Attio for stepping [S24]; Linear for Space [S18]; GitHub for the deep link [S11] | Later. A list-and-detail layout in CSS | 4 |
| 10 | Badge, status label, counter | Change | Pill and weight are literals; static `ud-badge` has the neutral tone only and reads different tokens [inv] | Showcase: the same hand-made dot twice (`JobStatus`, `StatusChip`) [inv]. Pages `.tag-badge`, `.badge-*`, `.outcome-pill`, `.tone-*`. Shop Floor `ud-badge[data-tone]`. Status `.sp-pill`. Parquet `.status` dot [oth] | Primer Label, StateLabel, CounterLabel [S9] | Yes, tones in CSS | 1 |
| 11 | Dialog, Sheet, confirm, bottom drawer | Change and add | Radix Dialog and Sheet, no enter or exit motion, no confirm form, `--radius-lg` shared with cards [inv] | GlobalVision: local `confirm-dialog` (21 importers), stock `alert-dialog` (6) [gv]. Boutique `Confirm`, `HeldDialog`, its own dialog motion CSS. Pages `.modal-*`, font and filter dialogs, lightboxes. Parquet `.drawer` [oth] | Primer Dialog sizes [S59]; Geist's destructive dialog rules [S28] | Yes. `ud-dialog`, `ud-sheet` on native `<dialog>` | 2 |
| 12 | Filter bar, chips, display options, saved views, view tabs | Add, and change Tabs | `Tabs` has one look, a filled segmented bar [inv] | GlobalVision: 8 filter bars that remember filters 4 ways (cookies, URL, session, component state), none with removable chips [gv]. Pages catalogue: facets, active-filter tags, sort, density toggle. Parquet: 8 native selects in a rail. Shop Floor `.tabbar` [oth] | Linear filters [S20]; GitHub saved views [S13]; Primer UnderlineNav without its coral bar [S7] | Yes. Chips and link tabs in CSS; the page owns the logic | 3 |
| 13 | Property list, record page, inline edit | Change and add | `DescriptionList` is shaped for presentation (72 characters, 12px row gaps) and not installed in GlobalVision [gv] | GlobalVision: 13 hand-made `<dl>` in 9 layouts; inline edit in 6 models, `committed-input` in 14 files [gv]. Shop Floor `.op-facts`. Parquet `.detail-meta` [oth] | GitHub issue sidebar [S12]; Plane's meta row [trk] | Yes. A dense `ud-description-list` | 4 |
| 14 | Command menu, Kbd, tooltip shortcut | Add, and change Tooltip | None [inv] | GlobalVision `intelligent-search-dialog.tsx`, 519 lines; 6 hand-styled `<kbd>` [gv]. Showcase `ShortcutHint` [inv] | Linear's size [S62]; Plane's context chip [S31]; Geist's rules and Kbd [S27] [S26] | Kbd only, in CSS | 2 (Kbd, tooltip), 3 (menu) |
| 15 | Fields: Input, Textarea, Select, NativeSelect, Field, search | Change | Literal `py-2`; no icon slots; ids wired by hand; disabled label by opacity [inv] | GlobalVision `field.tsx` with 10 exports, stock `input-group` [gv]. Pages `.preview-search`, `.select-input`. Shop Floor `.find`, `.fld`. Parquet and status: native selects [oth] | Primer FormControl and TextInput [S9] | Yes. `ud-search`, `ud-native-select` | 0 (fixes), 1 (sizes) |
| 16 | Checkbox | Fix | Box in `--border` (1.58:1, under 3:1); indeterminate looks checked [inv] | Pages: 6 native checkboxes and `role="checkbox"` divs. Shop Floor `.tick`, `.vcheck`. Status `.admin-cb` [oth] | Primer Checkbox [S9] | Needs a ruling: ban 9 forbids a native checkbox outside `components/ui` | 0 |
| 17 | Segmented control, toggle group | Add | `ChoiceGroup` has no segmented look; no multi-toggle [inv] | GlobalVision `ToggleGroup` in 10 files [gv]. Showcase `ScopeSwitch`, `ViewControls` [inv]. Pages `.toggle-group`, `.unit-switch`. Shop Floor `.seg`. Status `.lang-switch`. Parquet `.tape` [oth] | Primer SegmentedControl, its look only [S8] | Yes. CSS; one-choice behaviour needs the static ChoiceGroup script | 3 |
| 18 | Date picker, due status, relative time | Add | None [inv] | GlobalVision: 2 date pickers that store dates differently, a time picker, 1 native date input [gv]. Showcase: 3 due-date marks that disagree [inv] | Geist Calendar [S29]; Linear due colours [trk] | No | 4 |
| 19 | Activity timeline | Add | None | GlobalVision: 7 implementations [gv]. Showcase `ActivityThread` [inv] | Primer Timeline [S9] | No | 4 |
| 20 | Operations page header and breadcrumbs | Add | `PageHeader` is the presentation header (D-52) [trk] | GlobalVision: stock `breadcrumb`, 7 local in-page toolbars [gv]. Runner and font admin `.topbar` [oth] | Primer PageHeader [S63] | Later | 4 |
| 21 | Alert and banner | Change | No action or dismiss slot; no static twin [inv] | Every static product built one: Pages `.error-box`, `.status-banner`; Shop Floor `.risk`, `.warn`, `.op-alert`; status `.sp-banner`; Parquet `.notice` [oth] | Primer Banner [S9] | Yes, CSS only | 1 (static), 2 (React) |
| 22 | Small patterns: empty state, skeleton, spinner, progress, stepper, pagination, disclosure | Change and add | Empty state has a dashed outline; no static skeleton or spinner; no progress bar, stepper or disclosure [inv] | Shop Floor `.skel`, `.steps`, `.done > summary`. Status skeleton and spinner. Runner `.progress-bar`. Parquet `.pagination` [oth]. GlobalVision `progress`, `accordion`, `collapsible` [gv] | Primer Blankslate and Pagination [S9] | Yes, CSS only | 1 (static), 3 and 4 (React) |
| 23 | Static ChoiceGroup and product tile | Add (static) | React only (`ChoiceGroup variant="swatch"`, `Pressable` plus `Card`) [oth] | Pages: `swatch` 165 rules and `product` 166 rules, the two biggest local families; Shop Floor `.cg` [oth] | UDesign's own D-49 and D-59 | This is the static twin | 2 |
| 24 | Board | Add | None | GlobalVision: 3 boards sharing nothing, no drag and drop [gv]. Shop Floor job list [oth] | Linear board [S22]; GitHub column limits and sums [S16] | No | 5 |
| 25 | Avatar, presence | Fix, then add | `Avatar` takes no ref; sizes 32 and 40 only [inv] | GlobalVision `avatar.tsx` is a different component under the same name (3 users) [gv] | Attio and Notion presence [trk] | Exists (`ud-avatar`) | 0 (fix), 5 (presence) |
| 26 | Edit grid | Add | None; `TableRow` has no press by rule | GlobalVision `committed-input` moves to the next field on Enter, in 14 finance files [gv] | GitHub Projects table [S11] [S14] | No | 5 |

### 2.3 Target specs

Each spec uses the baseline in 2.1. Sizes are fine / touch.

**1. Card** (change, wave 1)

- One rule, A's: a card is one tone step off what it sits on. On the canvas it is white (#ffffff /
  #191714); in the work panel it takes the canvas tone (#f4f1ea / #11100e), its fields turn white,
  and the canvas ladder comes back inside it (hover #efe9dd / #211e1a, pressed #e4ded0 / #25211c)
  [a].
- Reads its own tokens: `--card-border` (transparent in operations) and a card-on-panel surface
  role with its own hover and field tokens (A's `--panel-card`; [a] "Becomes a token at
  release"). The static `ud-card` reads the same ones, so no overlay rule is needed.
- 10px corners (`--radius-lg`, which A shares with the panel, alerts, menus and dialogs, so no
  separate overlay radius is needed). 16px padding (`--surface-padding`). No shadow (ban 21). No
  header band.
- `CardHeader` gains an action slot: the title at left, one secondary or ghost action at right
  (never the accent: a card is a repeated block).
- Under 768px the panel goes full bleed and cards stay inset 16px with 10px corners, as A builds
  them. B's `bleed` option (edge to edge, square corners, [b2] issue 13) is a call for the 375px
  check.
- A clickable card is `Pressable` plus `Card`: hover and pressed from the ladder of the surface it
  sits on, the subtle press scale, the focus ring from the focus tokens, selected as fill plus a
  2px bar (the bar carries it on a light card in the panel, 2.1).
- Q4 answered (a): no card has a border, tone lives in badges, icons and figures, no card inside a
  card. Open for the Card page: the dark well that matches a dark card (2.1, "Where A's values
  meet"), and a card inside a dialog, which is white on white in light (the card rule only knows
  the canvas and the panel). A board column is not a card, so
  white cards on a stone column follow the same rule (spec 24).

**2. Button** (change, wave 1)

- One height, no size ladder (Kaleb, "32 everywhere on a mouse"): 32 on fine, 44 on touch and
  under 768px, 40 in the floor density (52 on touch). Icon buttons are square at the same height.
  Inline padding 12 (A's `--control-padding-x`), 10 for `compact`; icon gap 8; label 14px at
  weight 500. `compact` keeps its name and only narrows the padding; nothing renders 28. The
  `large` step is the floor density, not a prop. GlobalVision's 172 `sm` call sites map to
  `compact` or the default; none keeps a smaller height.
- Slots: leading icon, trailing icon, trailing action (a menu chevron).
- States: rest; hover (in at once, out on `fast`, fine pointers only); pressed
  (`--interactive-pressed` and the press scale, `instant`); focus (2px ring at a 1px offset,
  reading `--focus-ring-width` and `--focus-ring-offset`, as A's overlay already does); disabled
  (the disabled roles, never opacity alone); **pending** (label turns transparent, spinner after
  `--motion-delay-indicator`, width kept, `aria-busy`, and **focus stays on the button** through
  `aria-disabled`, as GlobalVision already does [gv] and as Base UI's `focusableWhenDisabled` does
  [S58]); selected, for a toggle with `aria-pressed`
  (today it changes nothing [wb]).
- Secondary gets its own `--secondary-hover` and `--secondary-pressed`. Under A one hover serves
  rows and secondary buttons, so in light a secondary button lightens on hover and darkens on press
  (#e9e3d6, #f4f1ea in the panel [a], #e4ded0), while in dark it darkens on hover and comes back a
  little on press (#2b2722, #211e1a, #25211c). Two tokens of its own make it move the same way in
  both themes ([b2] issue 5 found the same problem on B2's cards).
- Keyboard: native button, Enter and Space.

**3. Table, then DataTable** (wave 1 changes `Table`, wave 3 adds `DataTable`)

Wave 1, the read table:

- Rows from `--row-height`: 44, floor 56; whether a table also offers 36, or is fixed per screen,
  is Q7 (2.1). Column header row 36, no fill, muted text at 500, one 1px divider under it [a]. A
  sets 36 for every pointer; on touch the sort button in it still needs a 44 hit area, a check
  for the 375px pass. Cells 14/20 (not Primer's 12px [pri]), padding 12 inline and 8 block (A's
  `--cell-padding-x`, `--cell-padding-y`), figures tabular in Geist and right-aligned. Row lines
  follow Q6, through A's wanted `--row-divider` and `--row-divider-width` ([a] issue 1), so a
  table's line never rides on `--border-width`.
- Selected row: the selected fill **and** a 2px bar in `--interactive-selected-border` at the
  leading edge, plus the checked box (DESIGN.md "Interaction states" asks for more than colour).
- Sort header: a button inside the `<th>`, `aria-sort` on the `<th>`, the sorted column's label in
  ink, the icon showing direction. Sticky header; optional sticky first column.
- `data-slot` on the scroll container, footer and caption.
- No press on a `TableRow`. A row opens through its title link.

Wave 3, `DataTable` (TanStack Table 9, spec 3 continued):

- Selection column 32 wide, with select-all showing the indeterminate state.
- When rows are selected the header row turns into "3 sélectionnées" plus ghost actions, announced,
  with focus recovered when it closes (Primer's pattern [S6]).
- Group rows, sticky under the header: chevron, status icon and word, name, count, sums, a group
  menu. Height 44, as A builds a group heading in the body (and GitHub [S11]), or 36 (Linear
  [trk]): a workbench call (7.3, item 14).
- Skeleton rows exactly `--row-height` tall. Empty rows named by cause: no results (with "Effacer
  les filtres"), nothing yet, error with "Réessayer".
- Row actions in the last column: one ghost action visible, the rest in a "•••" menu [S6].
- Pagination buttons 32 / 44, or "Afficher 100 de plus" as Boutique does. Past about 1,000 rows,
  TanStack Virtual [fnd].
- On a phone: a card list. `ResponsiveCollection` mounts only one tree, by media query, as
  Boutique's `useDesktopLayout` does; today it renders both [oth].
- Keyboard: a native table. Only the controls inside are Tab stops. Arrow-key cell focus belongs
  to the edit grid (spec 26).

**4. Popover and Menu** (add, wave 2)

- Surface: `--popover` (#ffffff / #191714), a 1px ring plus `--shadow-3`, 10px corners
  (`--radius-lg`), 6px inner padding, 4px from its trigger, flips before it clips. Menus 200 to 400
  wide.
- Items: 32 / 44 high, 16px icon column, 8px gap, an optional second line (the item grows to 48),
  a trailing Kbd, check or submenu chevron. Section headings 12/16 muted (A's label size). A search
  field on top past 10 items. Destructive items last, after a divider, in
  `--tone-danger-foreground`.
- States: active (pointer or arrows) on `--interactive-hover`; pressed on `--interactive-pressed`
  (an overlay keeps the canvas ladder, #efe9dd / #211e1a and #e4ded0 / #25211c [a]); checked shows
  a check; disabled stays focusable with `aria-disabled` and says why.
- Keyboard (Primer ActionMenu [S4]): Enter, Space or Down on the trigger opens on the first item;
  Up and Down wrap; Home and End; typeahead; Right opens a submenu, Left closes it; Enter runs and
  closes; Esc closes and returns focus to the trigger; Tab closes and moves on. A context menu also
  opens with Shift+F10, the menu key and a long press, and acts on the selection when the row is
  selected [trk].
- Rules from Primer [S4]: no inputs inside a menu; a list that needs filtering is a picker (spec 5).
- Motion: opens on `fast` with the enter easing (opacity, 4px), closes on `fast`.
- Under 768px menus open as a bottom drawer, height in `svh` (ban 8).
- An overlay copies the nearest `data-scenario` and `data-density` onto its portal root, so
  ECHELON stops re-declaring them 7 times [gv].
- No accent anywhere.

**5. Combobox and value pickers** (add, wave 2)

- Trigger: in a row, an icon chip 32 high on fine (the one control height) with a 44 hit area on
  touch; in a property
  sidebar, a full-width ghost button 32 / 44; as a form field, it looks like `Input`, always with
  `role="combobox"`.
- Panel: 240 to 320 wide, search field 32 on top, options 32 / 44 with a leading icon, avatar or
  dot, the label and a trailing check. Groups ("À faire", "En cours", "Terminé"). A "Créer
  « … »" row when nothing matches. Chosen items listed first on open, never reordered after a
  choice [S5].
- One choice closes on pick and applies at once. Several choices stay open, each applies at once,
  Esc closes. A mixed selection shows the indeterminate mark. The trigger shows a count ("3
  sélectionnées") [trk].
- Keyboard (Primer SelectPanel [S5]): focus starts in the search field; Up and Down move the
  active option (wrapping); Home and End; Enter picks; Esc applies and closes; Space types a space.
  From a list, S, A, P and L open the status, assignee, priority and label pickers on the
  highlighted or selected rows (wave 3).
- Loading keeps the current choices visible; a spinner shows only after
  `--motion-delay-indicator`. Empty: "Aucun résultat pour « … »".
- Optimistic: the change shows at once and reverts visibly, with an error toast, if refused.
- Under 768px: a bottom drawer with the search on top.

**6. Toast with undo** (add, wave 2)

- Place: bottom end, 16px from the edges plus the safe area, 340 wide (at most the screen minus
  32), up to 3 visible. A polite live region; assertive only for an error that stops the work.
- A toast: on `--popover` with `--shadow-3` and 10px corners; status icon 16 with its word, title
  14/20 at 500, an optional 13/18 muted line, at most one ghost action 32 / 44 ("Annuler", with
  the hint "Ctrl Z" so it cannot read as "close"), and a ghost close button.
- Time: success and info 5s, undo 8s, an error that needs action stays until closed; the timer
  pauses on hover and focus (proposal: [trk] could not confirm what Base UI does).
- Undo outlives the toast: Ctrl or Cmd+Z keeps working after it leaves (Linear [S21]). Q3
  answered (b).
- Inside a modal, the same message shows inline, since the toaster sits behind the modal (as
  ECHELON does [gv]).
- Rules (Geist [S25]): a toast acknowledges; a failure that needs fixing also stays on the page;
  completion copy is noun plus past participle ("Commande archivée"). Never the accent.
- Motion: enters on `standard` with the enter easing, leaves on `fast`.

**7. List row family** (add, wave 3)

- `ListRow`: `--row-height`, 16px edge padding, 12px between slots. Slots from the start: a 32-wide
  checkbox slot (shown on hover, on the highlight, or once anything is selected; in select mode
  on touch), status icon 16, ID in mono 13/18 muted, title 14/20 on one line, property chips at
  the end (dropped right to left before the title goes under 240px, which also lets A's peek reach
  half the panel at 1280 ([a] issue 8)), then a relative time and one ghost "•••" on hover.
- **The title is a `Pressable` whose hit area is stretched over the whole row**; the checkbox and
  pickers sit above it. Buttons inside a button are invalid HTML, so a row with pickers cannot be
  one `Pressable` [trk]. Q2 answered (a).
- Row lines follow Q6; in "Lists none, tables light" a list row has none. A's inset hover pill (6px
  corners, inset from the panel edge) needs a row inset and a `--row-radius` ([a] issue 6): a
  workbench call.
- States: hover (fine only; #f4f1ea / #211e1a in the panel); keyboard highlight (the hover tone
  plus a 2px ring inside, so the clipped panel does not cut it); pressed
  on the title; selected (selected fill, 2px bar, checked box); dragging (a lifted copy on
  `--popover` with `--shadow-3`).
- Highlight and selection are two states. Actions apply to the selected rows if any, otherwise to
  the highlighted one (Linear [S17]).
- Keyboard: the list is one Tab stop. Up and Down or J and K move the highlight. X toggles;
  Shift+X or Shift+click selects a range; Shift+Up and Shift+Down extend; Ctrl or Cmd+A selects
  all; Esc clears. Enter or O opens; Space opens the peek. T folds the group. Single-letter keys
  never fire while typing and have an off switch (WCAG 2.1.4 [S55]).
- Group header: sticky, a 44 row as A builds a group heading (or 36, the call in spec 3), with
  chevron, name, count and a menu.
- Bulk bar: floats at the bottom centre of the list pane, 16px above the edge plus the safe area,
  44 / 48 high, on `--popover` with `--shadow-3` and 10px corners. "3 sélectionnées" (polite), a
  ghost close, ghost actions with icon and word, "•••" with destructive items last. Each picker
  applies at once. No accent.
- The D-65 task row becomes a `ListRow` with `TaskCheck` in the checkbox slot.

**8. Navigation** (add, wave 1)

- `NavItem`: 32 / 44 (40 in the floor density), 6px corners, inline padding 8, icon 16, label
  14/20, a trailing counter that renders nothing at zero. Hover on the canvas ladder (#efe9dd /
  #211e1a). Current item: A's white tab, a piece of the panel (#ffffff / #191714 on the canvas,
  `--sidebar-accent`), plus a semibold label [pri] so it does not rest on a 1.13:1 tone step alone
  (1.06 in dark) [a]; `aria-current="page"`; never the accent (D-09). No bar: in A the tab is the
  mark.
- Groups with a 12/16 muted heading, foldable as a disclosure (`aria-expanded`).
- The sidebar is 240 wide, on the canvas with no edge [a]. It folds to an icon rail with a tooltip
  on each item (64 wide, B's value [syn]); A's issue 9 points to Linear, which collapses at 880px
  or less and resizes from 192 to 330 [a]. Under 768px the same nav opens in a `Sheet` (D-36).
- ECHELON's second-level rail becomes a nested group, or view tabs above the list (spec 12).
- Keyboard: links in Tab order; Enter follows. Ctrl or Cmd+\ folds the sidebar (proposal [trk]).
- `AppShell` draws A's work panel itself: from 768px the 8px inset, the 10px corners, the 1px
  `--shell-edge` rim and the clipping, which the overlay now adds through `data-slot` rules ([a]
  issue 12); under 768px the panel goes full bleed. The sidebar's lockup row lines up with the
  toolbar title ([a] issue 10). The panel's own ladder (`--panel-hover`, `--panel-pressed`) is set
  by `AppShellToolbar` and `AppShellPanes` [a].
- `AppShell` also sets the body text size, which it does not today ([a] issue 7). Its toolbar
  keeps giving children `--control-height-compact`, now 32 on a mouse like every control, so B2's
  `--toolbar-control-height` is not needed; on touch the toolbar keeps the 44 floor.

**9. Peek** (add, wave 4)

- From 1024px it docks beside the list on a 1px seam, with no shadow, and is not modal (no focus
  trap). From 768 to 1024px it is a right `Sheet` over the list with `--shadow-3`. Under 768px it
  is a full-screen page.
- Width `min(50%, max(22rem, 100% - 44rem))` (A's formula [a] [trk]), resizable from 360 to 720 by
  its left edge, remembered per person. This replaces the unused 20rem `--peek-width`.
- Header 44, the toolbar's height: the position ("3 sur 41 · Commandes ouvertes") with up and down
  ghost buttons, then expand, copy link, "•••" and close. Body: ID and title (h2, 16 at 600), a row
  of hot properties as pickers, the description, then activity. Summary blocks are quiet cards, in
  the canvas tone since the peek sits in the panel.
- The open item lives in the address (`?item=`), so a peek is shareable and survives a reload
  (GitHub [S11]).
- Keyboard: Space toggles it from the list and leaves focus in the list, so J and K keep stepping;
  a click moves focus to the panel title; Enter opens the full page; Esc closes and returns focus
  to the row; the phone's Back closes it.
- Motion: enters on `standard` (16px in, plus opacity). Stepping swaps the content with no motion.
- A side panel has its own accent budget and usually spends none.

**10. Badge, status label, counter** (change, wave 1)

- `Badge`: stays a pill (A as built keeps pills, [a] issue 5; 7.3, item 7), 20 small and 24
  default, 12/16 at weight 500
  (`--badge-weight`), 7 tones in subtle, solid and outline. React and static read the same tokens
  (`--radius-pill`, `--badge-weight`).
- `StatusBadge`: icon or 8px dot plus the word, always (ban 11). It uses the registry `Spinner`
  when busy. Solid fill only for the one lifecycle state of a record, as Primer's StateLabel
  [S9].
- `Counter`: about 18 high, 12px semibold, tabular, renders nothing when empty.
- Not interactive: no press. Filter chips are controls (spec 12) and take 6px corners.

**11. Dialog, Sheet, confirm, bottom drawer** (change and add, wave 2)

- Dialog: 10px corners (`--radius-lg`, as A's panel and menus), on `--surface-raised` (#ffffff /
  #211e1a) with `--shadow-3` and its ring, widths 320, 480 and 640 (Primer's [S59]), the mobile
  inline-size role on phones. Dialog and Sheet get a `data-slot` ([a] issue 11), and in dark a
  hover step of their own, since the canvas hover A gives overlays is the dark dialog's own tone
  (2.1). Body padding 16; footer buttons at the
  end, 8 apart. The footer's top line shows only when the body scrolls [pri]. The close button
  32 / 44, its title room recomputed for 32px controls (D-41).
- Motion: enters on `standard` (opacity and a slight scale), leaves on `fast`. Not Primer's
  scale from 0.5 [pri].
- Confirm (`ConfirmDialog`), by tier [trk]: undo first; a plain dialog when the thing goes to a
  trash; a destructive dialog when it cannot be undone. The title is a statement; the confirm
  label repeats it ("Supprimer 3 commandes"), never "OK". The confirm is `destructive` with
  `pending`, never the accent; Cancel is outline; the close holds while it runs (D-40). NocoDB
  deletes are always the last tier.
- Bottom drawer for phones: swipe to close, snap points, keeps a focused field above the keyboard
  (Base UI Drawer [S41]). Heights in `svh`.
- Keyboard: focus trapped; the first field or the close button takes focus; Esc closes unless held;
  focus returns to the trigger.

**12. Filter bar, chips, display options, saved views, view tabs** (wave 3)

- Filter row: A's 44 view bar under the 44 toolbar, shown only while a filter is set [a] [syn].
  Each chip is one control in segments: property, operator, value ("Jules, Kaleb" or "2
  statuts"), remove. 32 high on fine (the one control height) with a 44 hit area on touch, 6px
  corners, 8px segment padding, 1px dividers between segments, on a stone fill with a ladder of its
  own: in A the panel hover equals the muted fill in light, and every hover equals it in dark
  (2.1), so the chip rests on the secondary fill or gets its own steps. Then "+ Filtre" (ghost,
  key F) and "Effacer" (ghost) [trk].
- State in the address: filter, grouping, sort and the open item; density too if Q7 gives tables
  a switch. The bar writes only its own parameters [trk].
- Later, for power users: a typed filter field (`status:`, `-label:`, `@me`, `due:<@today`) as
  GitHub's [S15].
- Display options: a 320-wide popover (Shift+V): layout as `ChoiceGroup`, and density beside it
  only if Q7's answer is "44 default, 36 toggle on big tables" (Compact hidden on touch); group,
  sub-group and sort as selects, switches, visible properties as toggle
  chips, and "Réinitialiser" (ghost) and "Définir par défaut" (secondary) at the foot [trk].
- Saved views: a tab per view; a 6px dot after the name while it has unsaved changes, with hidden
  text "modifications non enregistrées"; "Enregistrer pour tous", "Enregistrer comme nouvelle
  vue", "Annuler les modifications" [S13] [trk].
- `Tabs` gains an underline variant: bar 44 (the toolbar's height), items 32 / 44, 14/20 at 500,
  the current tab marked
  by a 2px bar in the selected-border role and a semibold label, which reserves its bold width so
  nothing shifts. Never the accent: Primer's coral underline is not copied [pri]. Left and Right
  move and activate. Link tabs use `aria-current="page"`. Disabled tabs use the disabled roles,
  not opacity.
- Under 768px: "Filtres (3)" opens a bottom drawer.

**13. Property list, record page, inline edit** (wave 4)

- Record page: a main column and a property sidebar of 296 (280 to 320), sticky while the main
  column scrolls, met on a 1px rule (GitHub [S12]). The title is h1, 20 at 600 (A's scale),
  editable in place. Under it, a row of hot properties as picker chips. Activity in tabs.
- Property sidebar: foldable sections; each property a 12/16 muted label over its value, the value
  a full-width ghost picker trigger 32 / 44. An empty value names the action ("Ajouter une
  échéance"), never a dash. Read-only values show no hover and a lock with the reason. A search
  field on top past 12 properties. Created and updated at the foot, relative with the absolute
  date on hover [trk].
- Under 768px the sidebar becomes a foldable "Détails" section under the title.
- `DescriptionList` gets a dense operations variant: labels 12/16 muted, values 14/20, 8px row gap,
  no 72-character cap. The presentation look (D-57) stays.
- One edit model: pickers apply on pick; text applies on Enter or on leaving the field (as
  `committed-input` does, Enter moving to the next field) [gv]. Pending shows on the field only if
  the change is awaited. A refused change reverts visibly with an error toast.

**14. Command menu, Kbd, tooltip shortcut** (Kbd and tooltip wave 2, command menu wave 3)

Built on Base UI Autocomplete inside the registry `Dialog` (wave-3-plan 3.9); cmdk 1.1.1 is the fallback.

- Command menu: a modal in the top third, `min(720px, 100vw - 32px)` wide, at most
  `min(480px, 70svh)` tall, full screen on a phone. A context chip names the open record
  (Plane [S31]). Input 48. Groups: Récents, Actions pour CMD-1042, Aller à, Créer. Rows 40 / 44
  with icon, label, muted second text, and the Kbd at the end. The active row is a cursor
  (`aria-activedescendant` on the hover tone), not a selection. Ctrl or Cmd+K toggles it
  everywhere and is never reused for an in-page filter (Geist [S27]). Opens on `standard`, closes
  on `fast`. Built on cmdk inside the registry `Dialog` [fnd].
- `Kbd`: 20 high, at least 20 wide, inline padding 4, 12/16 at 500 with tabular figures, 4px
  corners (`--radius-sm`), on the muted fill. Its keycap border reads its own token: A's
  `--border-width: 0` inside panes removes it today ([a] issue 1). Mac shows ⌘ ⌥ ⇧; Windows
  shows words, in French "Ctrl", "Alt", "Maj". Hidden from screen readers; `aria-keyshortcuts`
  goes on the control (Geist and Propel [S26] [trk]).
- `Tooltip`: a slot for the label plus a Kbd group; 6px corners; opens on hover after a delay and
  at once on keyboard focus; no delay for 300ms when moving between neighbours; never on touch;
  never holds anything interactive. The delay needs a new motion token, such as
  `--motion-delay-tooltip`, which needs Kaleb's approval (rule 4). `IconButton` shows its name in
  a tooltip, as Primer's does [S3].

**15. Fields** (fixes wave 0, height wave 1)

- `Input`, `Textarea`, `SelectTrigger`, `NativeSelect`: one height, 32 on fine, 44 on touch and
  under 768px, 40 in the floor density (no small or large step); 16px text under 768px so iOS
  does not zoom (as `NativeSelect` already does, D-43); block padding from `--field-padding-y`, so
  a 32px field never clips its value ([a] issue 3); 6px corners as A builds them (4 if controls get
  their own radius, 7.3, item 17); line in `--input`; focus ring from the focus tokens (2px, 1px
  offset); invalid border in `--tone-danger-foreground` with a `FieldError` (D-44). In a card in
  the panel the field is white, #ffffff / #191714 [a].
- Slots: leading icon, trailing icon, trailing action (clear). A `SearchField` and an `InputGroup`
  come from these.
- `Field` wires its ids itself and adds `FieldSet`, `FieldGroup` and `FieldLegend`, which
  GlobalVision already uses [gv]. `FieldLabel` and `SelectItem` show disabled with the disabled
  roles, not opacity.

**16. Checkbox** (fix, wave 0)

- Box border in `--border-strong` (3:1). Indeterminate draws a dash, not the check, so a select-all
  header can show a partial choice. 4px corners (`--radius-sm`). `data-slot`. Focus offset from
  the token. The hit area stays 44 on touch, and the row in a list.
- Open (see 7.1): a checked box fills with `--primary`. In a selection column that puts the accent
  colour on every selected row. DESIGN.md counts only `Button` as accent-filled inside the registry,
  so it passes the rule's letter. The workbench should show an ink fill beside it.

**17. Segmented control and toggle group** (add, wave 3)

- `ChoiceGroup variant="segmented"`: a track on the muted fill, 6px corners, 1px border; segments
  32 / 44 (40 in the floor density), inline padding 12; the chosen segment is a knob inset 4px with
  its own fill and border. A segment's hover on the track needs the stone ladder of spec 12
  (2.1). The knob slides on `fast`, and not at all under reduced motion.
- Keyboard stays `ChoiceGroup`'s: one Tab stop, the arrow keys move and choose, Home and End
  (D-49). Primer's model, where every segment is a Tab stop and the arrows do nothing [S8], is not
  copied [pri].
- `ToggleGroup` for several choices (visible properties, quick filters): `aria-pressed` buttons,
  chosen as the selected fill plus a check.

**18. Date picker, due status, relative time** (add, wave 4)

- Trigger: a chip in rows, a full-width ghost in the sidebar, showing "ven. 19 déc." or "Demain";
  empty, "Ajouter une échéance".
- Popover 280 wide: a text field first ("Demain", "19 déc.", "+3j") with the parsed date on a live
  line under it; preset buttons (Aujourd'hui, Demain, Lundi prochain, Dans 1 semaine); a month grid
  with day cells 32 / 44, today ringed and bold, the chosen day in the selected role (never the
  accent), days outside the allowed range disabled; "Effacer" at the foot [S29] [trk].
- Weeks start on Monday, the owner's GlobalVision decision Q3-12 [gv] (see 7.3, item 5).
- It stores either a plain day (`YYYY-MM-DD`) or an instant with a time zone, chosen by prop:
  GlobalVision's two pickers store these two shapes today [gv].
- Keyboard (Geist [S29]): arrows by day, Shift+arrows by week, Page Up and Page Down by month, Home
  and End to the week's ends, Enter picks, Esc closes.
- Due status, one component: neutral; "Bientôt" within 2 days; "Aujourd'hui" and "En retard". Icon
  and word always. Tone: warning, as D-65 fixed for overdue, until the owner says otherwise (7.3,
  item 4). Done items drop it.
- Relative time: `Intl.RelativeTimeFormat('fr-CA', { numeric: 'auto' })` up to 7 days, then the
  date; the full date and time on hover and focus; tabular figures [trk].
- Built on react-day-picker 10 [fnd].

**19. Activity timeline** (add, wave 4)

- An `<ol>`. Each event: a 2px muted line, a 32px badge (16 when condensed) with icon, tone and
  word, then who, what changed and `<time>` in 14/20, and an actions slot. Day headings. A break
  for "N événements masqués". A comment slot. In a narrow container the actions drop under the
  text (Primer Timeline [S9]).

**20. Operations page header and breadcrumbs** (add, wave 4)

- `AppShellHeader`, a name of its own: `PageHeader` stays the presentation header (D-52) [trk].
- One 44 row, the toolbar's height: the breadcrumb (ancestors as muted links, the current page in
  ink with `aria-current="page"`, separators hidden from screen readers; a crumb with siblings
  opens a menu), then copy link, "•••" and the page's one accent if it has one.
- Record pages add the title (h1, 20 at 600) with a status icon and a trailing badge, an optional
  description line, and optional view tabs that replace the bottom rule (Primer [S63]).
- Under 768px: a parent link "← Commandes" with a 44 hit area; actions fold into "•••".

**21. Alert and banner** (static wave 1, React wave 2)

- Icon, content, then actions and a dismiss. Tone surface and border (an alert is not a card, so
  Q4 does not take its border), 10px corners (it reads `--radius-lg` with cards [inv]), title 14
  at 600. Actions are secondary or ghost. A `flush` form for full width. A live region only when the
  alert itself is the news (D-48). Primer Banner's layout [S9].

**22. Small patterns** (static wave 1, React waves 3 and 4)

- Empty state: no dashed outline in operations (it becomes the last outlined box once cards lose
  theirs [inv]); variants by cause, one call to action at most.
- Static `ud-skeleton` and `ud-spinner` on the motion roles; `ud-progress` (`role="progressbar"`
  with the value in words), `ud-steps` (`aria-current="step"`), `ud-pagination` (the current page
  in ink and the selected role, not the accent fill Primer uses [pri]), `ud-disclosure` on
  `<details>` with the chevron turning on `fast` [oth].

**23. Static ChoiceGroup and product tile** (add, wave 2)

- The same markup as the React `ChoiceGroup` (button, swatch, rows, and segmented from wave 3).
  Its column layout already ships in `dist/tokens.css`. A small script gives the one Tab stop, the
  arrow keys, Home and End, and stops the arrow keys before a gallery sees them [oth].
- Behaviour in a shared `choice-group-core.ts`, as `gallery-core.ts` does for the gallery. A
  Python helper writes the markup for the generators, as `ud_gallery.py` does [oth].
- Product tile: `ud-pressable ud-card` with the photo ratio, title, meta line and selected state.

**24. Board** (add, wave 5)

- Columns 280 to 320 wide, each a muted well (#f4f1ea / #211e1a) with 10px corners and no border.
  Header 36, sticky:
  status icon and name, the count, a limit as "4 / 6" (over it: warning icon and "Plein"), an
  optional sum ("38 pièces"), then ghost "+" and "•••" (GitHub's limits and sums [S16]).
- Cards are white inside a stone column (`--board-column`, `--board-card` [trk]): A's own card
  rule, one step off what it sits on, so no exception is needed. Padding 12, 10px corners (a
  card's), 8px apart; title 14/20 at 500 on two lines at most, ID in mono 13, property chips, no
  description.
- A dragged card lifts with `--shadow-3`: it floats, so ban 21 does not apply. The drop target
  shows a 2px inset outline in the selected-border role.
- Keyboard: the list keys, plus arrows in two directions and S to move a card, which is the
  single-pointer way WCAG 2.5.7 asks for [S57] (Linear [S22]).

**25. Avatar and presence** (fix wave 0, presence wave 5)

- `Avatar` accepts a ref, gets a `data-slot` and a 24px size for rows (a 32px avatar leaves 2px in
  a 36px row [inv], which two of Q7's options keep).
- Presence (who else is on the page) shows avatars without names written beside them, which D-64
  forbids. Ship it only with a departure the owner approves, or as a line of names.

**26. Edit grid** (add, wave 5)

- For screens edited cell by cell, such as production costs: `role="grid"`, arrow keys move between
  cells, Enter edits or toggles, Esc cancels, Tab leaves the grid; column widths per column;
  a menu in each header (sort, group, hide) [S11] [S14]. Rows use `--row-height`, not GitHub's
  37px. It is a separate component from `Table`, so "a `TableRow` has no press" still holds.

---

## 3. Foundations

### 3.1 The pick

| Layer | Pick | Today | Why |
|---|---|---|---|
| Primitives (behaviour) | **Base UI** as the one base in the end, reached in steps (3.2) | Radix, 8 packages | shadcn's default since July 2026 [S34]. It has what Radix lacks: Combobox, Autocomplete, Drawer, Toast, Toolbar [fnd]. Radix has no combobox and closed the request without one [S37] |
| Copy tool and format | shadcn CLI 4 | CLI 3.5 | current CLI is 4.24.1 [S45] |
| Source conventions | React 19, Tailwind 4, `data-slot` on every part, state styles that accept both Radix's and Base UI's attributes | React 18, Tailwind 3.4, `data-slot` in 16 of 36 components | the products already run React 19 and Tailwind 4 [fnd]; the twin attributes let both bases live side by side during the move [fnd] |
| Command menu | cmdk, through shadcn's Command | GlobalVision only | dormant since March 2025 [S40]; replace with Base UI menu filtering when that leaves preview [fnd] |
| Toasts | sonner, wrapped once as a registry `Toaster` | GlobalVision only, 42 files | maintained, in every shadcn base [fnd]; Base UI Toast is the fallback |
| Dates | react-day-picker 10 | v9 in GlobalVision | what shadcn's Calendar wraps [S44] |
| Tables and long lists | TanStack Table 9 and TanStack Virtual 3 | Table 8 in 5 GlobalVision files | [S43]; virtualise past about 1,000 items [fnd] |
| Icons | lucide-react pinned to one minor in the registry | unpinned | products range from 0.542 to 1.61 [fnd] |
| Gallery | Swiper, unchanged | Swiper 14.3.0 | D-54 |
| Drawer | Base UI Drawer | none | vaul, shadcn's Radix drawer, says it is unmaintained [S39] |
| Static twin | the browser: `<dialog>`, the Popover API, anchor positioning, `<details>`; plus small TS modules built to `dist/`, each sharing a `*-core.ts` with its React twin where they behave the same | CSS classes and `ud-gallery.js` | anchor positioning reached every major browser on 2026-12-08 [S46]; popover is baseline [S49] |

### 3.2 How the move is staged

1. **Wave 0:** move the toolchain (React 19, Tailwind 4, shadcn CLI 4) and the conventions, with
   no change in behaviour. Run one spike in the workbench: a Base UI menu and a Base UI combobox
   opened inside today's Radix `Dialog` and `Sheet` (focus trap, outside click, scroll lock,
   Escape order). Unverified today.
2. **Wave 1:** the look ships on today's primitives. Card, Table and Badge use no primitive library,
   and Button uses only Radix's `Slot` [fnd], so the look does not need to wait.
3. **Wave 2:** new overlay and picker items are built on Base UI. If the spike failed, `Dialog`,
   `Sheet`, `Select` and `Tooltip` move to Base UI in the same wave, and that wave becomes the major
   release.
4. **Wave 5:** the remaining Radix items move. `asChild` becomes `render` (a break), in one major
   release.

The foundations file recommends doing it all in v4.0.0 [fnd]. This roadmap keeps that end state
but lets the look ship first. Q1 answered (b): this staging.

### 3.3 Cost

| Where | Work | Size, from [fnd] and [gv] |
|---|---|---|
| This repository | toolchain move; 13 Radix-backed items rebuilt; about 17 new items; tests; D-43 and D-45 measured again | every changed item is a showcase page Kaleb approves; that review, not the code, is the limit [fnd] |
| GlobalVision | swap its copies for registry items; `asChild` in 110 files becomes `render`; 185 `data-[state=...]` selectors; TanStack Table 8 to 9 (5 files); react-day-picker 10 (6 files); `Button sm` to `small` (172 sites) | the largest; can go one component per commit |
| Boutique | 8 Radix packages, about 59 TSX files | small |
| UDesign Pages | no React change; adopt the new static classes and scripts page by page | small per page; the generators need Python helpers |
| Bundle | six common widgets, minified and gzipped: Radix 44.5 KB, Ark 61.5, React Aria 66.7, Base UI 85.0 (measured [fnd]) | about 40 KB more than Radix |

### 3.4 Risks

| Risk | Detail | What to do |
|---|---|---|
| Weight on phones | +40 KB gzip for six widgets (measured [fnd]) | measure Boutique's participant pages on a phone before wave 2 ships to them |
| Two libraries at once | waves 2 to 5 ship Radix and Base UI together | the wave 0 spike; a workbench page that opens every new overlay inside every old one |
| A young library | Base UI 1.0 is one year old; 323 open issues; touch bugs still arrive, such as #6498 on 2026-12-09 [fnd] [S42] | a 375px touch pass in the workbench for every overlay |
| Radix touch bugs, if we stay | its dropdown opens when a scroll starts on the trigger (#4221) [S38] | part of Q1 |
| Thin dependencies | cmdk is dormant [S40]; sonner has one maintainer [fnd] | wrap both once, so a swap touches one file |
| TanStack Table 9 | a new API; the v8 shim is deprecated [S43] | start `DataTable` on v9; move GlobalVision's 5 files with it |
| iPhones and the static twin | `commandfor` needs Safari 26.2 [S48]; full anchor positioning Safari 27 [S46]; `closedby` is not in Safari [S47]; styleable `<select>` is not in Firefox [S50] | keep small script fallbacks; menus and pickers open as bottom sheets on phones, which also avoids anchoring |
| Decisions tied to Radix | D-43 (choose `NativeSelect` in dense grids) and D-45 (the scroll lock's property) describe Radix internals [fnd] | measure both again under Base UI (wave 5) |
| No pressed attribute | Base UI documents only `data-disabled` on Button [S58] | none needed: rule 2 already uses CSS `:active` |

### 3.5 Alternatives

- **Stay on Radix, add Base UI only for Combobox and Drawer**, as shadcn's own Radix base does
  [S35]. The cheapest and the lightest. It keeps the gaps, keeps the mix of two libraries inside
  dialogs, and puts UDesign on the base shadcn no longer builds first.
- **React Aria.** The strongest for dates and keyboard handling. A third API shape for every
  product, and its Toast is still unstable [fnd].
- **Ark.** The widest set, but not a shadcn base, so it would mean leaving the registry format the
  whole system ships through [fnd].

### 3.6 One skin for React and static (proposal)

Two research files point the same way. shadcn now puts each component's look in named classes,
defined once per style, with the behaviour library underneath [S36]. Primer styles every component
through `data-size` and `data-variant` attributes inside `:where()`, so a product's own class always
wins [pri]. UDesign already has named classes: the `ud-*` static twin.

Proposal: from wave 1, write each component's look once in `css/components.css` (`ud-*` classes plus
`data-*` attributes, in a low cascade layer), and have the React component render those classes.
The React and static versions would then share one look, and an overlay would not need
`[data-slot]` rules. It would end drifts such as today's badge, where the static and React versions
read different tokens [inv]. Spike it on `Badge` and `Button` in wave 1. Untested.

---

## 4. The workbench

The owner calls the showcase the preview tool. Today it cannot judge a component: Button shows 3 of
its 6 variants and none of its sizes, hover and pressed are never shown in place, the showcase's own
`ud-card` and `ud-badge` copies override the shipped ones on every page, 48 screenshots are taken
and never compared, and the test pages load no fonts [wb].

### 4.1 First step: before any component work, about three days

Steps 0 to 2 of [wb]:

1. **Step 0 (under a day).** Rename the showcase-only `ud-card`, `ud-badge` and `ud-button` classes
   so the shipped classes render as they ship. Load Geist, Montserrat and JetBrains Mono from local
   files in all four showcase documents, so tests measure in Geist.
2. **Step 1 (one to three days).** A Button page:
   - a forced-state engine, ported from Storybook's pseudo-states addon (MIT): it copies every
     `:hover`, `:active` and `:focus-visible` rule onto an attribute, so many cells can show a
     state at once [S52];
   - the full matrix: 6 variants by 3 sizes by 6 states (rest, hover, pressed, focus, disabled,
     pending), with "n/a" and a reason where a state does not apply. With one control height,
     the three sizes are the three heights a control takes: 32 on a mouse, 44 on touch, 40 in the
     floor density;
   - the four profile and theme combinations side by side on one page (every token rule has a
     subtree twin [wb]);
   - a density control, a measure mode that prints each cell's height, and the static `ud-btn` row
     under the React row.
3. **Step 2 (under a day).** Tests: the forced state matches the real one (DevTools'
   `forcePseudoState` [S53]); axe in each quadrant; every cell named; 44px touch targets at 375px;
   screenshot baselines with Playwright [S54].

**Added by this roadmap (proposal): a Surface axis.** Under A every control sits on one of two
ladders: the canvas ladder (the canvas, the sidebar, overlays, a card in the panel) and the panel's
[a], and a secondary button's hover goes a different way in each theme (spec 2). The matrix needs a
Surface switch: canvas, panel, card in the panel, overlay (menu and dialog), muted (chips, group
headers), sunken. Without it the owner judges half the look, and the dark collisions listed in 2.1
stay hidden.

### 4.2 Then, in this order

1. **A Card page** (the pick's key component): a card on the canvas and a card in the panel;
   every control inside each; Q4's answer (a) built: a metric card with its tone in the badge, the
   icon and the figure; the dark well inside a dark card, and a card inside a dialog (2.1).
2. **Step 3 [wb]:** a page for every component, with a test that fails when a registry item has
   none.
3. **Step 4 [wb]:** matrices for every interactive component, and tone grids for Badge,
   StatusBadge and Alert.
4. **Before wave 2: overlays.** [wb] step 9 shows open overlays in frames, one per state. Proposal:
   first try rendering the open content inside the grid cell through the portal's `container`
   prop, which both Radix and Base UI portals offer (not tried in this repository: unverified).
   The base spike page from 3.2 lives here too.
5. **Before floor density reaches Shop Floor's tablets:** a spike on emulating a touch pointer at
   tablet width ([wb] Q5, unverified).
6. Steps 5 to 8 [wb] as time allows: token inspector, playground with live code, do and don't
   panels, compare one component across proposals. Step 10 (component source per release) is
   optional.

### 4.3 Definition of done, for every component in every wave

- A workbench page with its matrix (or frames, for overlays) in all four quadrants and on each
  surface, and the static row where a twin exists.
- Screenshot baselines and the accessibility checks pass.
- Kaleb approves it in the browser, in both themes and at 375px. Then the `D-nn` is recorded and
  the component is released.

### 4.4 Answers to the workbench file's other questions, by recommendation

No answer is needed unless the owner disagrees:

- **Tool ([wb] Q3):** stay in the Vite showcase. Storybook 11 would be a second dev server for one
  consumer of the tool [wb].
- **The imitation pages ([wb] Q2):** rename the classes now (step 0); rebuild Login, Dashboard and
  Analytics from the registry during wave 1. Cut from wave 1 (Δ-91); done in wave 2 (W2-35, Δ-117).
- **Release compare ([wb] Q4):** tokens only for now.

The specimen question ([wb] Q1) is owner question Q5.

---

## 5. Sequencing

Each wave is a release that ships on its own and leaves every product working. Static-twin work
rides in the same wave as its React twin, so both are approved together.

| Wave | Release | Contents | Unblocks | Decisions it adds or amends |
|---|---|---|---|---|
| 0. Ground | v3.10.0 | Workbench steps 0 to 3 and the Card page. Fixes to shipped rule breaks: Checkbox border and indeterminate (16), `TableRow` selected bar (3), disabled without opacity in Tabs, SelectItem, FieldLabel (15), `Avatar` ref (25), `StatusBadge` uses `Spinner` (10). `data-slot` on the 20 components without one; the 7 unread hooks wired; focus offset and field padding from tokens. Toolchain to React 19, Tailwind 4, shadcn CLI 4. The base spike. Browser tests for the ops, task and print pages. README and DESIGN.md item lists completed. **Built 2026-12-11 and 12 on `feat/v4-waves`, unreleased and untagged:** slices 1 to 5 of `wave-0-plan.md`, except the toolchain move (W0-29 to W0-31 wait for v4.0.0 with the React 18 and Tailwind 3 promise, Δ-58; v3.x took only the source fixes that hold under both, Δ-52 and Δ-53) and three items held for a decision (W0-09 `StatusBadge` on `Spinner`, W0-11 the Button's own text size, W0-04's wrapped badge). The spike passed under four conditions, with a tap on a combobox in WebKit on a phone still open (`base-ui-spike.md`, Δ-56). **Approved by Kaleb 2026-12-13** ("Approuve all", scope "Waves 0, 1 and 2"), as built: D-67, D-68 and Δ-30 to Δ-58 are `APPROVED` in `docs/v2/DECISIONS.md` round 26. Release pending: v3.10.0 waits for his go | The owner can judge every component in the browser. Products get the fixes on their next copy | **D-67** (proposed in wave 0, `docs/v2/DECISIONS.md` round 26, approved 2026-12-13): the contrast colours and the two pressed tokens (W0-Q1), amends D-37. The other fixes meet existing text (DESIGN.md "Contrast and accessibility", "Interaction states", "Registry components"); record them as derived entries. Visual fixes still shown to Kaleb. Q5 recorded as **D-68** (round 26, approved 2026-12-13), so wave 1's two decisions move up one, to D-69 and D-70 (renumbered below) |
| 1. The look | v4.0.0 (a visual break) | A's tokens, with the answers to Q6 and Q7. Card (1), Button height and pending (2), Table rows, header row, row lines, sort header, sticky header (3), NavItem, `AppShell`'s work panel (inset, corners, rim, clipping, the panel's ladder), the sidebar on the canvas and its rail, body size (8), Badge and Counter (10), field height and padding (15). The tokens A lists under "Becomes a token at release" [a], among them `--canvas-hover`, `--panel-hover`, `--panel-card`, `--shell-edge`, `--row-divider` and `--card-border`. Static batch 1, CSS only: the `ud-app-shell` work panel, `ud-card` tokens, `ud-btn` height, destructive, link and pending, `ud-badge` tones, `ud-alert`, `ud-nav-item`, `ud-search`, `ud-native-select`, `ud-skeleton`, `ud-spinner`, `ud-progress`, `ud-steps`, `ud-pagination`, `ud-disclosure`, `ud-table` additions. **Built 2026-12-12 on `feat/v4-waves`, unreleased and untagged:** slices 1 to 5 of `wave-1-plan.md` on top of the toolchain move (React 19, Tailwind 4, shadcn CLI 4, Δ-59), all of the above but two cuts at the plan's cut lines: the sidebar rail (W1-12) moves to wave 4, and the rebuild of the Login, Dashboard and Analytics imitation pages from registry parts (W1-26) moves to wave 2 (Δ-91). **Approved by Kaleb 2026-12-13** ("Approuve all", scope "Waves 0, 1 and 2"), as built: D-69 to D-75, Δ-59 to Δ-107, Δ-142 to Δ-146 and D-11's amendment (he chose to amend D-11, not supersede it) are `APPROVED` in `docs/v2/DECISIONS.md` round 27; the list is `wave-1-approval.md`. Release pending: v3.10.0 first, then v4.0.0, each on his go | Every operations screen, through the tokens on a tag bump: GlobalVision, Boutique organizer and staff, the Pages admin pages. Shop Floor can drop most of its local extensions [oth] | **D-69** the operations archetype, from A's own list [a]: supersedes D-11 (needs Kaleb's own words), D-19 items 2 and 4, D-27 items 1 and 2 (including "Rejected: 16px"; A's display stays 1.71x its body, 24 on 14, inside the 1.8x contract test), D-28; amends D-20 (inset work panel, sidebar without an edge, panes no longer butting on the viewport), D-33 and ban 20 (one height of 32 on fine, toolbars and compact included; 44 on touch and under 768px; 40 on the floor), D-22 ("control height stays 44px" goes), D-41 and Δ-25 (close-button room for 32px), D-65 departures 1, 5 and 11 into the base (6px on what you touch, Geist counts, 44px rows), the "card" entry in DESIGN.md "Components". Keeps D-02, D-07, D-08, D-09, D-21, D-23 with bans 7 and 10, D-35, D-36, D-42, D-50, bans 12 and 24, Δ-22, Δ-23 and every motion role. **D-70** row lines and density, from the answers to Q6 and Q7 (a Compact switch, if chosen, extends D-22). Button pending keeping focus amends AGENTS.md rule 3's wording and DESIGN.md "Feedback primitives" ("disables it"); D-39 stays. Q4's answer becomes a new D |
| 2. Overlays | v4.1.0 (v5.0.0 if the spike fails) | Popover, Menu, ContextMenu (4); Combobox and pickers (5); Toaster with undo (6); ConfirmDialog, bottom Drawer, Dialog and Sheet motion (11); Kbd and tooltip shortcut (14); Alert actions (21). Overlays carry the region's scenario and density. Static batch 2, native elements plus small scripts: `ud-dialog`, `ud-sheet`, `ud-toast`, the static ChoiceGroup and swatch picker and the product tile (23), copy button, Python helpers for the generators. **Built 2026-12-13 on `feat/v4-waves`, unreleased and untagged** (`wave-2-plan.md`, five slices, W2-01 to W2-38, on top of v4.0.0). Slice 1: Base UI, `use-overlay`, the overlay tokens, Popover, the nesting checks in three engines. Slice 2: Kbd, Menu, ContextMenu, Combobox, Picker, the phone form, the ops lists' pickers. Slice 3: the Toaster with undo, ConfirmDialog, the Drawer, Dialog and Sheet motion, sizes and open-edge corners, the Tooltip's delay and shortcut, the ops actions. Slice 4: `dist/ud-static.js`, the Python helpers, `ud-dialog`, `ud-sheet`, `ud-toast`, the static ChoiceGroup and swatch picker, `ud-product-tile`, `ud-copy`, `ud-checkbox`, the static catalog. Slice 5: Alert's icon, actions, dismiss and flush with their twins (Δ-115), IconButton's default tooltip (D-82), Login, Dashboard, Analytics and the System page from registry parts and the Print link (Δ-117, closes Δ-91), forced colours (Δ-118), the test hardening (Δ-119) and the approval page, `wave-2-approval.md`. **Cut:** `showcase/static-product.html`, the plain-HTML copy of a product page (W2-34, Δ-116), the brief's first cut line in slice 5. **Approved by Kaleb 2026-12-13** ("Approuve all", scope "Waves 0, 1 and 2"), as built: D-76 to D-85 and the derived entries Δ-108 to Δ-141 are `APPROVED` in round 28, except Δ-116 (`showcase/static-product.html`), which he moved to wave 4 (question 132, "Build it in wave 4 (Recommended)"). Release pending: v4.1.0 waits for his go. Open: a tap on a combobox or picker option in WebKit at 375 does not select (`base-ui-spike.md` section 13); a real iPhone decides | ECHELON's 7 menus; GlobalVision's 22 menu files, 10 comboboxes, 42 toast files and 21 confirm dialogs; Shop Floor's toast; the swatch picker on every generated product page (144 of 147 counted [oth]) | Q1's answer as a new D (the base). Q3's answer as a new D; if the undo window becomes system-wide, it amends D-65 departure 8 (`--task-undo-window`). A new D for static script modules, a sibling of D-54's `ud-gallery.js`. A ruling on ban 9 for static pages (checkbox). `--motion-delay-tooltip`, a new token (rule 4). Phones get menus and pickers as bottom drawers (new D; D-36 keeps the nav in a Sheet). D-45 extended if Base UI's lock uses another property |
| 3. Lists and tables | v4.2.0 | ListRow, selection model and bulk bar (7); DataTable on TanStack 9 and Virtual (3); filter bar, chips, display options, saved views, underline Tabs (12); segmented and toggle group (17); command menu (14); empty, progress and pagination in React (22). Static: row pattern, chips, link tabs, segmented look | GlobalVision's 6 tables and 8 filter bars; ECHELON's lists; the leads command palette; Shop Floor rows and tabs; Parquet tables | Q2's answer amends AGENTS.md rule 2 and the DESIGN.md "Pressable" line (a stretched title target) and generalises D-65 departure 9 (a task row is two controls). The `segmented` variant amends D-49, as D-59 did. A new D for the keyboard map and the off switch for single keys. A new D for view state in the address. Planned 2026-12-13 in `wave-3-plan.md`: 5 slices, W3-01 to W3-39, round 29 from D-86 to D-95. Each static twin is built in the same slice as its React twin. Not started. |
| 4. Records | v4.3.0 | Peek (9); record page, property sidebar, dense property list, the edit model (13); date picker, due status, relative time (18); timeline (19); `AppShellHeader` and breadcrumbs (20); 24px avatar (25). Static: list-and-detail layout, dense `ud-description-list` | GlobalVision's 9 record containers, 13 property lists, 7 feeds and 2 date pickers; ECHELON's detail panel; Shop Floor's job panel | The peek amends D-20 again (the shell gains a peek pane) and D-40 (a panel that is not modal). The dense list amends D-57. `AppShellHeader` is a new D beside D-52. The due status takes D-65's overdue tone system-wide. The 24px size amends D-64. Planned 2026-12-14 in `wave-4-plan.md`: 5 slices (1 first, 3 in parallel, 1 last), W4-01 to W4-33. Not started. |
| 5. Consolidate | v5.0.0 | The remaining Radix items move to Base UI (`asChild` becomes `render`); Board (24); edit grid (26); presence (25), only if approved | GlobalVision's 3 boards; Shop Floor capacity per press; GlobalVision's cost grids | D-43 and D-45 measured again. Board: a new D; white cards in a stone column follow A's card rule, so no exception is needed. Edit grid: a new D. Presence: a departure from D-64. **Built 2026-12-15 and 16 on `feat/v4-waves`, unreleased and untagged** (`wave-5-plan.md`, five slices, W5-01 to W5-32; round 31, D-109 to D-114, Δ-219 to Δ-245, all proposed): every registry part on Base UI, `asChild` removed (Kaleb: "Remove it; the codemod converts (Recommended)") with `scripts/codemod-v5.mjs`; `core` with Base UI and sonner and no Radix (D-109); D-43 and D-45 measured again (D-110, a question for Kaleb); the Board (D-111) and `ud-board`; the edit grid (D-112) and redo; the approval tool's rule (D-114). Presence: Kaleb, 2026-12-15, "Build it in v5.1.0" (D-113), not built. Cut to v5.1.0: "More (n)" for saved views, virtual ListRows, `static-admin.html` and the Python helpers (Δ-242 to Δ-244). |
| 5b. After the move | v5.1.0 | Presence (25): a dot or a stack of who is viewing a record (Kaleb, 2026-12-15: "Build it in v5.1.0"). Wave 5's held items: "More (n)" for saved views, ListRows' virtual mode (W3-15), `static-admin.html` and the Python helpers. The Radix devDependencies and the frozen v4 compare copies leave once Kaleb has approved wave 5 | GlobalVision's record pages (who else is looking); UDesign Pages' admin pages | D-113 amends D-64 for the presence stack (avatars without their names beside them); its terms are written with the v5.1.0 plan |

Products move in the order [syn] set: GlobalVision shell and `components/ui` first, then ECHELON,
then Boutique, then GlobalVision's heavy screens, then Shop Floor. The status page moves off v1.3.1
first; the Parquet report goes into Git first [syn] [oth].

---

## 6. Questions only the owner can answer

Q1 to Q4, Q6 and Q7 are answered (header); their options stay here for the record. Q5 was not
asked. Kaleb saw Q6's and Q7's options as overlays in the showcase before choosing; since wave 1
those overlays are retired (`proposals/README.md`).

**Q1. Which library carries the components' behaviour?** Answered 2026-12-11: (b). Kaleb: "Look
first, then Base UI (Recommended)". Wave 0's spike passed with conditions (`base-ui-spike.md`
section 4: the wrappers portal into the open dialog, position `fixed`, guard Escape, and
`DialogContent` drops its translate). Cost measured there: +73.7 KB gzip for wave 2's set, which
adds three widgets today's set lacks. Wave 2 builds it: D-76 (proposed, round 28),
`wave-2-plan.md` section 2.

- (a) Base UI for everything, all at once, in v4.0.0 with the look. One break for the products and
  one review per component, but the look waits for it.
- (b) The look first, on today's Radix, in v4.0.0. New menus, pickers and drawers on Base UI from
  v4.1.0. The rest moves in v5.0.0.
- (c) Stay on Radix, and use Base UI only for the combobox and the drawer, as shadcn's own Radix
  base does.

**Recommendation: (b).** The look barely touches the library, so it should not wait. The parts
Radix lacks come from the library that has them. GlobalVision's big migration (110 files) happens
once, after the new parts have proven themselves. Cost: about 40 KB more on six widgets, measured.
Condition: the wave 0 spike shows Base UI menus work inside today's dialogs.

**Q2. A row that holds pickers (status, assignee, due date): how does it work?** Answered
2026-12-11: (a).

- (a) The title is the open target, stretched over the whole row; the checkbox and pickers sit on
  top. The list is one Tab stop with a highlight (J and K) and a separate ticked selection, as in
  Linear. This amends rule 2.
- (b) Keep D-65's task row as it is: the tick is the Tab stop, the title opens with the mouse, and
  rows hold no pickers. Edits happen in the peek.
- (c) No controls in rows: each row is one `Pressable`; every edit goes through the peek or a
  menu.

**Recommendation: (a).** ECHELON, Shop Floor and GlobalVision rows already carry pickers. (b) and
(c) add an open before every edit.

**Q3. How do people take back a change?** Answered 2026-12-11: (b), with the 3 second hold kept
for ticks in task lists. Kaleb: "Apply now, 8s Annuler toast (Recommended)". Wave 2 builds it: D-77
(proposed, round 28) adds `--undo-window` (8s) and keeps `--task-undo-window` (3s) for ticks only,
which narrows D-65 departure 8; deletes, invoices, money and anything sent outside the app confirm
through `ConfirmDialog` (D-81) and never go on the undo stack. `wave-2-plan.md` sections 3.6 and
3.7.

- (a) Hold, then send, everywhere: D-65's 3 second window, in which undo sends nothing.
- (b) Apply at once. A toast offers "Annuler" for 8 seconds, and Ctrl+Z still works after the toast
  is gone, as in Linear.
- (c) Ask first, with a dialog, for anything done in bulk.

**Recommendation: (b) as the default, and keep (a) for ticks in task lists.** Dialogs only for
things that go to a trash or cannot be undone. NocoDB deletes, invoices and money always ask.

**Q4. What may a quiet card carry?** Answered 2026-12-11: (a).

Both picks took borders off every card, including the tone cards (metric cards and the tone
samples), which nobody had decided ([b2] issues 2 and 3; A's overlay does the same [a]).

- (a) No card has a border. Tone lives in a badge, an icon and the figure: a metric card becomes a
  quiet card with its change shown in the metric tone plus a sign or arrow. Cards do not nest in
  operations.
- (b) A `tone` variant keeps a tone fill and a tone border. Nested cards step one tone further.
- (c) Tone cards keep the tone fill, with no border (what the overlay does today).

**Recommendation: (a).** It matches the pick. DESIGN.md already asks for a cue beyond colour on
every metric. Nesting has a simpler answer than a new token family: a list or a rule inside the
card.

**Q5. In the preview tool, may a labelled specimen grid show the accent button many times?** Not
asked; the workbench assumes (a).

- (a) Yes. A grid labelled "Specimen" is outside rule 5's count. Built examples and do and don't
  panels still obey it.
- (b) No. The accent variant gets its own frame.

**Recommendation: (a).** The Button matrix shows the accent fill in every state and size, 108 cells
per quadrant [wb]. Its states cannot be judged side by side otherwise.

**Q6. Row lines: where does a row get a line?** Answered 2026-12-11: Lists none, tables light.
Kaleb: "Lists none, tables light (Recommended)". Built in wave 1 (D-70, `wave-1-plan.md` 3.4).

- "Lists none, tables light" (`a-opt-lines-tables`): lists such as the job queue have no lines;
  data tables with many columns keep a light 1px divider, #e4ded0 / #474036.
- "No lines anywhere" (`a-opt-lines-none`): A as built. Rows separate by space and the hover; only
  the column header keeps its line.
- "Light lines everywhere" (`a-opt-lines-all`): B's ledger lines, 1px #e4ded0 / #474036 under
  every row, on A's canvas and panel.

The options are overlays in `proposals/`, each an `@import` of A plus its own rules; A's README,
"Open questions, shown as options", gives the compare links.

**Recommendation: "Lists none, tables light".** A list is read one item at a time, and Linear cut
its separators for calm (`docs/research/2026-12-ops-reskin/linear.md`), while a wide table is read
across, which is why Primer's DataTable keeps a 1px line under every row [pri]. Any of the three
needs A's `--row-divider` token ([a] issue 1).

**Q7. Density: who sets the row height?** Answered 2026-12-11. Kaleb, verbatim: "44 default 36
toggle but this is a main GLOBALVISION setting for example or anywhere in a project settings not
per page appearance mode is now more than just like or dark mode we have more options". Lead's
reading, a default stated as such: an app-wide Appearance setting on the document root beside light
and dark: 44 default, 36 compact, the floor 56; chosen in a product's settings; no per-table or
per-page switch. Built in wave 1 (D-70, `wave-1-plan.md` 3.2 and 3.3).

- "44 default, 36 toggle on big tables" (`a-opt-density-toggle`): every screen opens at 44px
  rows; large tables get a Compact switch to 36px for that person; the floor stays 56.
- "One height, 44" (`a-opt-density-one`): A as built. `data-density` compact and comfortable are
  pinned to 44; the floor stays 56.
- "Set per screen by us" (`a-opt-density-per-screen`): we fix 36, 44 or 48 per screen when we
  build it; nobody toggles; the floor stays 56.

**Recommendation: "44 default, 36 toggle on big tables".** The tools studied open comfortable and
offer compact as an opt-in (`docs/research/2026-12-ops-reskin/admin-apps.md`, section 2, item 9;
GitHub Projects' row heights [pri]), and a switch only on big tables avoids A's dead Compact
control, which its own critique names [a].

---

## 7. Completeness check

### 7.1 What the research did not cover

- **Nothing was run for this round.** No component was opened in a browser and no test suite ran.
  The only command run in a product was the checker in GlobalVision [gv]. Contrast values come
  from A's README (93 pairs, the test's formula, 0 failures) [a]; B2's card pairs [b2] no longer
  apply. The collisions listed under 2.1 are read from the values and were not seen in a browser.
- **Speed per component.** No render time or input delay was measured for any component; the app
  budgets in the earlier research are app-wide [syn].
- **Forms at scale:** validation, multi-step forms, `react-hook-form` with `Field`.
- **Drag and drop:** no library was compared, for the board or for manual ordering.
- **Charts and rich text:** left to the apps (DESIGN.md "Known limits"). GlobalVision imports
  recharts directly and leaves `chart.tsx` unused [gv].
- **Screen reader testing** of any proposed pattern.
- **French details:** parsing typed dates in fr-CA; where `/` and `?` sit on Canadian French
  keyboards; label lengths beyond the workbench's text presets [trk].
- **The checked checkbox and the accent.** A checked box fills with `--primary`, so a selection
  column puts the accent colour on every selected row. No file weighed this against rule 5's "never
  in any repeated block".
- **Shop Floor's operator screen:** a full-screen kiosk shell with no system equivalent, and its
  profile (presentation by the owner's call, operations by the profile question) [oth]. A floor
  scenario is a token and scenario question, outside this roadmap.
- **Presentation catalogue browsing** (facets, tiles, swatches on UDesign Pages): consumer evidence
  only, no external research.
- **Not audited:** XKEYSCORE's interface, Gatts, the Invoice Ninja portal.
- **Partly read:** Shop Floor lines 2,958 to 3,287; the 1,448-page HPG catalogue, sampled from one
  page [oth]; GlobalVision's 20 stock shadcn files, not compared with upstream; the origin of
  `bubble`, `attachment` and `minimal-tiptap-editor` [gv].
- **Which iOS versions clients run**, which decides how much fallback script the static twin needs
  [fnd].
- **Time.** No component was sized in days; only the workbench steps were. [fnd]: the limit is the
  owner's review, not the code.

### 7.2 Claims that rest on one source, or could not be checked

| Claim | Rests on | Status |
|---|---|---|
| Linear's sizes: 44px rows, 36px group headers, 32px menu items, 400px menu width, 720px command menu | one read of Linear's app code, recorded in `docs/research/2026-12-ops-reskin/linear.md` [S62] | no public URL |
| Linear's Shift+D for due date | a search result quoting a page that now returns 404 [trk] | unverified |
| Linear's L for labels and ? for the shortcut list | product knowledge [trk] | unverified |
| Geist's tooltip delay | docs say about 150ms, shipped CSS 400ms [trk] | the two disagree |
| Base UI toasts pause on hover | not in its docs [trk] | unverified |
| GitHub Projects row heights other than 37px; whether the peek resizes | logged-out view only [pri] | unverified |
| fr-CA weeks start on Sunday | a runtime `Intl` reading, no URL [trk] | contradicts the owner's decision (7.3) |
| Storybook 11 dropped its old test runner | a secondary site [wb] | unverified |
| Histoire's React support | a secondary site [wb] | unverified |
| Touch-pointer emulation in Playwright | no primary source [wb] | unverified |
| The registry compiles under Tailwind 3.4 (status page) | not checked [oth] | unverified |
| What "partial" anchor positioning lacks in Safari 26 | caniuse gives no note [fnd] | unverified |
| Bundle sizes | one machine, one method (esbuild, gzip level 9) [fnd] | reproducible, not cross-checked |
| GlobalVision counts | single-line searches, which miss JSX over several lines [gv] | floors, not totals |
| This roadmap's proposals: one skin for React and static (3.6); the base spike (3.2); rendering open overlays in grid cells through the portal `container` (4.2); the Surface axis (4.1) | this file | untested |

### 7.3 Contradictions between the files, and how this roadmap reads them

1. **GlobalVision's `components/ui` holds 56 files [gv], or 55 [inv] [fnd]**; 28 or 27 names match
   no registry item. The difference is `committed-input-state`. This roadmap uses 56.
2. **Import counts in GlobalVision differ:** popover 14 [gv] against 17 [fnd]; dialog 39 against
   40; command 10 against 11; scroll-area 16 against 17; tooltip 8 against 9; sheet and
   alert-dialog 6 against 7. The counting rules differ. No rank changes.
3. **Hardcoded sizes in GlobalVision:** about 1,900 [syn] against about 560 [gv]. [gv] shows the
   larger count included values written as tokens. This roadmap uses 560.
4. **The overdue tone:** D-65 and the showcase queue use warning ("Overdue"); the showcase table
   uses danger ("Late") [inv]; [trk] proposes danger for "En retard". This roadmap follows D-65
   until the owner says otherwise.
5. **The week's first day:** Sunday for fr-CA [trk], against Monday by the owner's GlobalVision
   decision Q3-12 [gv]. This roadmap follows the owner.
6. **How long undo lasts:** 3 seconds held before sending (D-65, Shop Floor), 5 seconds (Base UI's
   default), 5 to 10 (Geist), 8 proposed [trk]. Q3 answered (b): 8 seconds, ticks in task lists
   keep the 3 second hold.
7. **Chip shape:** A's brief puts chips at 6px [syn], but its overlay cannot reach them, so they
   stay pills as built ([a] issue 5); [trk] wants 6px filter chips; [b2] kept pills. This roadmap
   keeps labels (Badge, Counter) as pills and gives interactive filter chips the 6px of a control.
8. **React Aria "the heaviest"** ([fnd] sections 2.5 and 6) against [fnd]'s own measurements, where
   Base UI's six-widget total (85.0 KB) is above React Aria's (66.7 KB). React Aria is heavier only
   for Dialog, Select and Combobox. The measurement wins.
9. **Peek width:** `--peek-width` is 20rem and read by nothing [inv]; A sets
   `min(50%, max(22rem, 100% - 44rem))` [a]; [trk] calls 20rem too narrow; [b2] had dropped A's
   width. Spec 9 takes A's formula.
10. **Selects in dense grids:** DESIGN.md "Choosing a select" (D-43) sends them to `NativeSelect`;
    Boutique keeps the Radix `Select` there on purpose (its ruling R69) [oth]. Measure again under
    the new base in wave 5, and name the case in the rule.
11. **Button pending:** the registry sets native `disabled`, so focus leaves [fnd]; GlobalVision
    keeps focus and [gv] calls that better; AGENTS.md rule 3 says pending "disables it". This
    roadmap keeps focus (wave 1) and amends the wording.
12. **The status page's CSS:** the earlier consumer map said drop its 964 lines; [oth] shows they
    are token-based and can stay.
13. **Toasts:** Primer advises against toasts for accessibility [S32]; every tracker and GlobalVision
    use them. This roadmap uses toasts to acknowledge only, and keeps failures on the page too.
14. **Group header height:** 36 (Linear [trk], and A's brief in [syn] 3.1) or 44 and sticky
    (GitHub [pri]). A's overlay builds a group heading in the body as a 44 row and only the column
    header at 36 [a]. A workbench call.
15. **`data-slot` coverage:** 16 of 36 components [inv], 12 of 37 files [fnd], 29 distinct slot names
    [wb]. Three measures, one conclusion: most parts cannot be reached.
16. **A 13px text size:** [gv] asks for one (ECHELON wrote 13px 39 times); [b2] kept B's 12/18 and
    dropped A's 13px. Resolved by the move to A: its secondary text is 13/18 [a], so those call
    sites map to `--text-sm` when GlobalVision migrates.
17. **Control corners, inside A:** A's README gives 4 / 6 / 10 for `--radius-sm`, `--radius` and
    `--radius-lg`, lists "controls are 6px, not 4" as a departure from its brief, and then asks for a
    `--control-radius` of 4px for Button, Input, Textarea and the selects ([a] issue 2). Its
    `tokens.css` comment says "6 controls and nav items". [syn] 3.1 puts controls at 4. This
    roadmap writes 6, as built, and leaves 4 to the workbench: it needs the `--control-radius`
    split before it can be shown.
18. **[trk] section 2 and its "B2 mapping" paragraphs** map every spec onto B2: a white page, a
    line under every row, a muted table header, 12px overlays, 28px chips, the in-card ladder.
    Where they differ from A, this roadmap follows A.

**Re-derived from A, 2026-12-11.** What changed, B2 value first, then A's:

- Page: white #ffffff / #191714 → stone canvas #f4f1ea / #11100e, with one white work panel
  (#ffffff / #191714) inset 8px, 10px corners, a 1px rim #e4ded0 / #2b2722.
- Sidebar: white with a divider, 256 wide → on the canvas, no edge, 240 wide.
- Current nav item: selected fill plus a 2px bar → a white tab cut from the panel, plus a semibold
  label, no bar.
- Hover and pressed on the page: #f8f6f1 / #221f1b and #f0ebe1 / #302b25 → in the panel #f4f1ea /
  #211e1a and #e4ded0 / #25211c; on the canvas, sidebar and overlays #efe9dd / #211e1a and
  #e4ded0 / #25211c.
- Card: #f4f1ea / #211e1a everywhere with seven `--card-*` tokens → white on the canvas, #f4f1ea /
  #11100e in the panel with the canvas ladder; `--card-border` plus a card-on-panel role.
- Fields in a card: page colour → white, #ffffff / #191714.
- Selected inside a card: #ecdfc8 → #f3ead9 (1.06:1 on a light card in the panel; the bar carries
  it).
- Secondary fill: #e9e3d6 / #302b25 in a card, #f4f1ea / #2b2722 on the page → #e9e3d6 / #2b2722
  everywhere.
- Row lines: 1px under every row → answered, Q6: lists none, tables light (D-70).
- Table header: 36 on fine and 44 on touch, on the muted fill → 36 on every pointer, no fill, one
  line under it.
- Table cell padding: 12 inner, 16 first and last → 12 inline everywhere, 8 block.
- Density: per view, 36 / 44 / 48 / 56 → answered, Q7: 44 default and 36 compact app-wide, floor 56 (D-70).
- Group heading: `--row-height-head` → a 44 row as A builds it (36 still a workbench call).
- Corners: 3 / 6 / 12 → 4 / 6 / 10.
- Card corners: 6 → 10 (`--radius-lg`); `--radius-overlay` dropped.
- Overlay corners (menus, dialogs, toasts, bulk bar): 12 → 10.
- Alert corners: 6 → 10.
- Checkbox and Kbd corners: 3 → 4.
- Board columns and cards: 6 → 10; white cards in a stone column: an exception → A's own rule.
- Controls: small 28, medium 32, large 40 on fine → one height, 32 on fine (toolbars and compact
  included), 40 only in the floor density.
- Row picker chips, filter chips, toast action: 28 → 32 on fine.
- Toolbar: 48 → 44 (56 floor); peek header, underline tab bar and page header row: 48 → 44.
- `--toolbar-control-height`: needed → not needed (compact is 32 on a mouse).
- Body: 14/21 → 14/20.
- Secondary text: 12/18 → 13/18; IDs in mono 12 → 13.
- Labels and small headings (menu sections, nav groups, property labels): 12/18 → 12/16.
- Headings: h3 16, h2 20, h1 24 → h3 14, h2 16, h1 20, display 24; record and page titles 24 → 20;
  peek title 20 → 16.
- Focus: 2px drawn inside with a page-colour band → 2px at a 1px offset.
- Peek width: unset → A's formula.
- Surface axis: page, card, muted, sunken → canvas, panel, card in the panel, overlay, muted,
  sunken.
- Wave 1 decisions: D-20 kept → amended; the D-27 display ratio broken (2.29x) → kept (1.71x);
  Δ-22 checked again → kept; D-70 density per view → row lines and density from Q6 and Q7; D-65
  departures 1, 5 and 11 move into D-69.
- 7.3 item 16 (13px text): open → resolved.

---

## 8. Sources

External sources, read by the research agents on 2026-12-11.

1. Primer Primitives 11.10.1, size: https://unpkg.com/@primer/primitives@11.10.1/dist/css/functional/size/size.css
2. Primer Primitives 11.10.1, coarse-pointer size: https://unpkg.com/@primer/primitives@11.10.1/dist/css/functional/size/size-coarse.css
3. Primer React 38.49.0, Button: https://github.com/primer/react/blob/%40primer/react%4038.49.0/packages/react/src/Button/ButtonBase.module.css
4. Primer ActionMenu guidelines: https://github.com/primer/design/blob/main/content/components/action-menu.mdx
5. Primer SelectPanel guidelines: https://github.com/primer/design/blob/main/content/components/selectpanel.mdx
6. Primer DataTable guidelines: https://github.com/primer/design/blob/main/content/components/data-table.mdx
7. Primer UnderlineNav guidelines: https://github.com/primer/design/blob/main/content/components/underline-nav.mdx
8. Primer SegmentedControl guidelines: https://github.com/primer/design/blob/main/content/components/segmented-control.mdx
9. Primer React 38.49.0 source (NavList, Label, StateLabel, CounterLabel, Timeline, Banner, Blankslate, Pagination, FormControl, TextInput, Checkbox): https://github.com/primer/react/tree/%40primer/react%4038.49.0/packages/react/src
10. Primer Behaviors, focus zone: https://github.com/primer/behaviors/blob/main/docs/focus-zone.md
11. GitHub public roadmap project, table view (measured 2026-12-11): https://github.com/orgs/github/projects/4247?layout=table
12. GitHub issue page (measured 2026-12-11): https://github.com/github/roadmap/issues/1025
13. GitHub Docs, managing views: https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/managing-your-views
14. GitHub Docs, keyboard shortcuts: https://docs.github.com/en/get-started/accessibility/keyboard-shortcuts
15. GitHub Docs, filtering projects: https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/filtering-projects
16. GitHub Docs, board layout: https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-board-layout
17. Linear docs, selecting and editing issues: https://linear.app/docs/creating-issues
18. Linear docs, custom views and peek: https://linear.app/docs/custom-views
19. Linear docs, display options: https://linear.app/docs/display-options
20. Linear docs, filters: https://linear.app/docs/filters
21. Linear changelog, undo: https://linear.app/changelog/undo-actions
22. Linear docs, board layout: https://linear.app/docs/board-layout
23. Linear, contextual menus: https://linear.app/now/invisible-details
24. Attio, records and preview: https://attio.com/help/reference/managing-your-data/records/create-and-view-records
25. Geist, toast: https://vercel.com/geist/toast
26. Geist, keyboard input: https://vercel.com/geist/keyboard-input
27. Geist, command menu: https://vercel.com/geist/command-menu
28. Geist, destructive action modal: https://vercel.com/geist/destructive-action-modal
29. Geist, calendar: https://vercel.com/geist/calendar
30. Plane Propel 0.9.14, toast: https://unpkg.com/@makeplane/propel@0.9.14/dist/components/toast/toast.js
31. Plane, Power K: https://docs.plane.so/core-concepts/power-k
32. Primer, toasts and accessibility: https://primer.style/accessibility/toasts/
33. Base UI, toast: https://base-ui.com/react/components/toast
34. shadcn, Base UI becomes the default: https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default
35. shadcn, component bases: https://github.com/shadcn-ui/ui/tree/main/apps/v4/registry/bases
36. shadcn, a style's named classes: https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/styles/style-vega.css
37. Radix, combobox request: https://github.com/radix-ui/primitives/issues/1342
38. Radix, dropdown opens on touch scroll: https://github.com/radix-ui/primitives/issues/4221
39. vaul README: https://github.com/emilkowalski/vaul
40. cmdk: https://github.com/dip/cmdk
41. Base UI, drawer: https://base-ui.com/react/components/drawer
42. Base UI, releases: https://base-ui.com/react/overview/releases
43. TanStack Table, migrating to v9: https://tanstack.com/table/latest/docs/framework/react/guide/migrating
44. react-day-picker, upgrading: https://daypicker.dev/upgrading
45. npm registry, versions and dates: https://registry.npmjs.org/
46. Anchor positioning, browser support: https://web-platform-dx.github.io/web-features-explorer/features/anchor-positioning/
47. `<dialog closedby>`, browser support: https://caniuse.com/wf-dialog-closedby
48. Invoker commands, browser support: https://caniuse.com/wf-invoker-commands
49. Popover API, browser support: https://web-platform-dx.github.io/web-features-explorer/features/popover/
50. Customizable select, browser support: https://caniuse.com/wf-customizable-select
51. MDN, `<dialog>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
52. Storybook pseudo-states addon: https://storybook.js.org/addons/storybook-addon-pseudo-states
53. Chrome DevTools protocol, CSS domain: https://github.com/ChromeDevTools/devtools-protocol/blob/master/pdl/domains/CSS.pdl
54. Playwright, visual comparisons: https://playwright.dev/docs/test-snapshots
55. WCAG 2.1.4, character key shortcuts: https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html
56. WCAG 2.2.1, timing adjustable: https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html
57. WCAG 2.5.7, dragging movements: https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html
58. Base UI, button (`focusableWhenDisabled`): https://base-ui.com/react/components/button
59. Primer Dialog guidelines: https://github.com/primer/design/blob/main/content/components/dialog.mdx
60. Radix Menu 2.2.4 (submenu grace area): https://unpkg.com/@radix-ui/react-menu@2.2.4/dist/index.mjs
61. Linear, 2026 interface refresh: https://linear.app/changelog/2026-03-12-ui-refresh
62. Linear's measured sizes: no public URL. Read from Linear's app code and recorded, with its other sources, in `docs/research/2026-12-ops-reskin/linear.md`.
63. Primer PageHeader: https://primer.style/product/components/page-header/
