# Component roadmap (ECH-527)

Written 2026-12-11 on branch `feat/ops-reskin-proposals`, one commit past release v3.9.0. This is a
plan, not a decision. Nothing here is approved or released. Every change below starts as a
showcase page and needs Kaleb's approval in a browser, in both themes and at 375px, before it is
recorded as `APPROVED D-nn` and released (AGENTS.md, "Changing this repository").

**The look it plans for:** written for **B. Clear Ledger with A. Quiet Canvas's cards** ([b2]): a
white page, light dividers, Geist with tabular figures, 6px corners, 32px controls on a mouse and
44px on touch, a row density per view (compact 36, default 44, comfortable 48, floor 56), and cards
with no border and no header band, one tone step off what they sit on.

**Owner answers, 2026-12-11 (Kaleb, in this session; not yet `APPROVED D-nn`, which still needs
the built pages approved in the browser):**

- **The pick moved to A. Quiet Canvas** (`proposals/a-quiet-canvas/`): "the more im looking at it
  the more im liking the A So swithc to that". Where section 2.1's B2 values differ from A's
  overlay (page and panel, row lines, density, control sizes), A's README is now the target and
  2.1 must be re-derived from it before wave 1.
- **Q1, library:** (b) the look first on today's Radix, new overlays and pickers on Base UI from
  v4.1.0, the rest in v5.0.0.
- **Q2, rows that hold pickers:** (a) the title is the open target stretched over the row, the
  checkbox and pickers sit on top; a highlight (J and K) separate from the ticked selection.
- **Q3, undo:** (b) apply at once, an 8 second "Annuler" toast, Ctrl+Z still works after it; ticks
  in task lists keep the 3 second hold; deletes, invoices and money still ask first.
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
| [b2] | `proposals/b2-ledger-quiet-cards/README.md`: the pick, as a token overlay |
| [syn] | `docs/research/2026-12-ops-reskin/synthesis.md`: the earlier token research |

External claims carry a numbered source, `[S1]` and so on, listed with its URL in section 8.
**Unverified** marks what no file could confirm. **Proposal** marks an idea of this roadmap that
nobody has tested yet.

Words used below:

- **Fine** means a mouse or trackpad on a screen 768px wide or more (`md`). **Touch** means a
  touch pointer, or any screen under 768px. B's small sizes apply on fine only.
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

Every spec in 2.3 uses these values. Light / dark. Source: [b2], and [trk] section 2.

| Role | Value |
|---|---|
| Page | #ffffff / #191714 |
| Card (no border, no header band) | #f4f1ea / #211e1a: the table-header tone |
| Inside a card | secondary #e9e3d6 / #302b25, hover #efe9dd / #2b2722, pressed #e4ded0 / #35302a, selected #ecdfc8 / #382f25, muted text #685f52 / #c4b9a8 |
| On the page | hover #f8f6f1 / #221f1b, pressed #f0ebe1 / #302b25, selected #f3ead9 / #382f25 plus a 2px bar |
| Divider | #e4ded0 / #474036, 1px |
| Corners | 3 (checkbox, keyboard hint), 6 (controls, rows, cards, chips), 12 (overlays: menus, dialogs, toasts) |
| Controls | small 28, medium 32 (default), large 40 on fine; 44 on touch |
| Rows | compact 36 (fine only), default 44, comfortable 48, floor 56; table header 36 on fine |
| Toolbar | 48 |
| Padding | 16 in cards, dialogs and sheets |
| Type | body 14/21, secondary 12/18, h3 16, h2 20, h1 24, all titles 600; Geist with tabular figures; mono for codes and IDs only |
| Focus | 2px ring drawn inside, with a page-colour band |
| Elevation | none on the page; overlays only, on `--shadow-3` with a 1px ring |
| Motion | the existing roles: instant 70, fast 150, standard 250, emphasis 280, slow 350 (ceiling) |

Binding on every row of the tables below: one accent-filled control per screen and none in chrome,
navigation or a repeated block; a pressed state on everything interactive; `Button pending` on
anything awaited; motion roles only; tokens only; `Pressable` for a clickable row or card, and no
press on a `TableRow`.

### 2.2 Ranked list

**How it is ranked:** first by how many screens and products rebuild it today (counts from [gv]
and [oth]), then by how central it is to Linear and GitHub style tracking, then by whether later
items depend on it. The rank says what matters most. The wave (section 5) says when it can ship,
which also depends on foundations.

Target specs are in 2.3, under the same number.

| # | Component | Do | Today in the system | What products built instead | Best reference | Static twin for Pages | Wave |
|---|---|---|---|---|---|---|---|
| 1 | Card | Change | 1px border, `--shadow-2`, `--radius-lg` shared with Dialog; no card tokens, so the B2 overlay remaps 6 tokens through `[data-slot="card"]` [inv] | GlobalVision: 149 `<Card>` in 65 files (71 override it) plus about 103 hand-built bordered boxes in about 60 files [gv]. Boutique: 6 files. Pages: `card` family, 68 rules. Shop Floor `.panel.ud-card`, `.ud-card.list`. Status `.admin-card` [oth] | A's card and Linear's tone separation [syn]; not Primer's bordered card [pri] | Yes. `ud-card` exists; it must read the same card tokens | 1 |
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

- Reads its own tokens: `--card-surface`, `--card-border` (transparent in operations) and the
  in-card ladder (`--card-secondary`, `--card-hover`, `--card-pressed`, `--card-selected`,
  `--card-sunken`, `--card-muted-foreground`) [b2]. The static `ud-card` reads the same ones, so
  no overlay rule is needed.
- 6px corners (`--radius`, no longer `--radius-lg`, which overlays leave for `--radius-overlay`).
  16px padding from a card token of its own, so a wider pane gutter does not widen every card
  ([b2] issue 12). No shadow (ban 21). No header band. Fields inside keep the page colour.
- `CardHeader` gains an action slot: the title at left, one secondary or ghost action at right
  (never the accent: a card is a repeated block).
- `bleed` under 544px runs it edge to edge with square corners ([b2] issue 13).
- A clickable card is `Pressable` plus `Card`: hover and pressed from the in-card ladder, the
  subtle press scale, the focus ring inside, selected as fill plus a 2px bar.
- Open: tone cards and nesting (owner question Q4). Boards are the one place a card turns white
  (spec 24).

**2. Button** (change, wave 1)

- `size`: `small` 28, `medium` 32 (default), `large` 40 on fine; 44 on touch. Icon buttons are
  square at the same steps. Inline padding 8, 12, 16; icon gap 4, 8, 8; label 14px at weight 500
  (Primer's sizes [S3]). Keep `compact` and `default` as aliases for one major release;
  GlobalVision changes its 172 `sm` call sites to `small`.
- Slots: leading icon, trailing icon, trailing action (a menu chevron).
- States: rest; hover (in at once, out on `fast`, fine pointers only); pressed
  (`--interactive-pressed` and the press scale, `instant`); focus (2px ring inside, reading
  `--focus-ring-offset`); disabled (the disabled roles, never opacity alone); **pending** (label
  turns transparent, spinner after `--motion-delay-indicator`, width kept, `aria-busy`, and
  **focus stays on the button** through `aria-disabled`, as GlobalVision already does [gv] and as
  Base UI's `focusableWhenDisabled` does [S58]); selected, for a toggle with `aria-pressed`
  (today it changes nothing [wb]).
- Secondary gets its own `--secondary-hover` and `--secondary-pressed`, so its hover goes the same
  way on the page and on a card ([b2] issue 5).
- Keyboard: native button, Enter and Space.

**3. Table, then DataTable** (wave 1 changes `Table`, wave 3 adds `DataTable`)

Wave 1, the read table:

- Rows from `--row-height`: 36 (fine only), 44, 48 or 56, set by `data-density` on the view.
  Header 36 on fine and 44 on touch, on the muted fill (clear inside a card). Cells 14/21 (not
  Primer's 12px [pri]), inner padding 12, first and last 16, 1px dividers, figures tabular and
  right-aligned.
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
  menu. Height 36 on fine (Linear [trk]) or 44 (GitHub [S11]): a workbench call.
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

- Surface: `--popover`, a 1px ring plus `--shadow-3`, 12px corners, 6px inner padding, 4px from its
  trigger, flips before it clips. Menus 200 to 400 wide.
- Items: 32 / 44 high, 16px icon column, 8px gap, an optional second line (the item grows to 48),
  a trailing Kbd, check or submenu chevron. Section headings 12/18 muted. A search field on top
  past 10 items. Destructive items last, after a divider, in `--tone-danger-foreground`.
- States: active (pointer or arrows) on `--interactive-hover`; pressed on `--interactive-pressed`;
  checked shows a check; disabled stays focusable with `aria-disabled` and says why.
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

- Trigger: in a row, an icon chip 28 high on fine with a 44 hit area on touch; in a property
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
- A toast: status icon 16 with its word, title 14/21 at 500, an optional 12/18 muted line, at most
  one ghost action 28 / 44 ("Annuler", with the hint "Ctrl Z" so it cannot read as "close"), and
  a ghost close button.
- Time: success and info 5s, undo 8s, an error that needs action stays until closed; the timer
  pauses on hover and focus (proposal: [trk] could not confirm what Base UI does).
- Undo outlives the toast: Ctrl or Cmd+Z keeps working after it leaves (Linear [S21]). Owner
  question Q3.
- Inside a modal, the same message shows inline, since the toaster sits behind the modal (as
  ECHELON does [gv]).
- Rules (Geist [S25]): a toast acknowledges; a failure that needs fixing also stays on the page;
  completion copy is noun plus past participle ("Commande archivée"). Never the accent.
- Motion: enters on `standard` with the enter easing, leaves on `fast`.

**7. List row family** (add, wave 3)

- `ListRow`: `--row-height`, 16px edge padding, 12px between slots. Slots from the start: a 32-wide
  checkbox slot (shown on hover, on the highlight, or once anything is selected; in select mode
  on touch), status icon 16, ID in mono 12/18 muted, title 14/21 on one line, property chips at
  the end (dropped right to left before the title goes under 240px), then a relative time and one
  ghost "•••" on hover.
- **The title is a `Pressable` whose hit area is stretched over the whole row**; the checkbox and
  pickers sit above it. Buttons inside a button are invalid HTML, so a row with pickers cannot be
  one `Pressable` [trk]. Owner question Q2.
- States: hover (fine only); keyboard highlight (the hover tone plus a 2px ring inside); pressed
  on the title; selected (selected fill, 2px bar, checked box); dragging (a lifted copy on
  `--popover` with `--shadow-3`).
- Highlight and selection are two states. Actions apply to the selected rows if any, otherwise to
  the highlighted one (Linear [S17]).
- Keyboard: the list is one Tab stop. Up and Down or J and K move the highlight. X toggles;
  Shift+X or Shift+click selects a range; Shift+Up and Shift+Down extend; Ctrl or Cmd+A selects
  all; Esc clears. Enter or O opens; Space opens the peek. T folds the group. Single-letter keys
  never fire while typing and have an off switch (WCAG 2.1.4 [S55]).
- Group header: `--row-height-head`, sticky, with chevron, name, count and a menu.
- Bulk bar: floats at the bottom centre of the list pane, 16px above the edge plus the safe area,
  44 / 48 high, on `--popover` with `--shadow-3` and 12px corners. "3 sélectionnées" (polite), a
  ghost close, ghost actions with icon and word, "•••" with destructive items last. Each picker
  applies at once. No accent.
- The D-65 task row becomes a `ListRow` with `TaskCheck` in the checkbox slot.

**8. Navigation** (add, wave 1)

- `NavItem`: 32 / 44, 6px corners, inline padding 8, icon 16, label 14/21, a trailing counter that
  renders nothing at zero. Current item: the selected fill, a semibold label and a 2px bar in
  `--interactive-selected-border`, never the accent (D-09) [pri].
- Groups with a 12/18 muted heading, foldable as a disclosure (`aria-expanded`).
- The sidebar is 256 wide and folds to a 64 icon rail with a tooltip on each item (B's values
  [syn]). Under 768px the same nav opens in a `Sheet` (D-36).
- ECHELON's second-level rail becomes a nested group, or view tabs above the list (spec 12).
- Keyboard: links in Tab order; Enter follows. Ctrl or Cmd+\ folds the sidebar (proposal [trk]).
- `AppShell` also sets the body text size, which it does not today ([b2] issue 17), and gives
  toolbar children `--toolbar-control-height` ([b2] issue 11).

**9. Peek** (add, wave 4)

- From 1024px it docks beside the list on a 1px seam, with no shadow, and is not modal (no focus
  trap). From 768 to 1024px it is a right `Sheet` over the list with `--shadow-3`. Under 768px it
  is a full-screen page.
- Width `min(50%, max(22rem, 100% - 44rem))` (A's formula [trk]), resizable from 360 to 720 by its
  left edge, remembered per person. This replaces the unused 20rem `--peek-width`.
- Header 48: the position ("3 sur 41 · Commandes ouvertes") with up and down ghost buttons, then
  expand, copy link, "•••" and close. Body: ID and title (h2, 20), a row of hot properties as
  pickers, the description, then activity. Summary blocks are quiet cards.
- The open item lives in the address (`?item=`), so a peek is shareable and survives a reload
  (GitHub [S11]).
- Keyboard: Space toggles it from the list and leaves focus in the list, so J and K keep stepping;
  a click moves focus to the panel title; Enter opens the full page; Esc closes and returns focus
  to the row; the phone's Back closes it.
- Motion: enters on `standard` (16px in, plus opacity). Stepping swaps the content with no motion.
- A side panel has its own accent budget and usually spends none.

**10. Badge, status label, counter** (change, wave 1)

- `Badge`: stays a pill (B keeps pills [b2]), 20 small and 24 default, 12/16 at weight 500
  (`--badge-weight`), 7 tones in subtle, solid and outline. React and static read the same tokens
  (`--radius-pill`, `--badge-weight`).
- `StatusBadge`: icon or 8px dot plus the word, always (ban 11). It uses the registry `Spinner`
  when busy. Solid fill only for the one lifecycle state of a record, as Primer's StateLabel
  [S9].
- `Counter`: about 18 high, 12px semibold, tabular, renders nothing when empty.
- Not interactive: no press. Filter chips are controls (spec 12) and take 6px corners.

**11. Dialog, Sheet, confirm, bottom drawer** (change and add, wave 2)

- Dialog: 12px corners (`--radius-overlay`), `--shadow-3` with a ring, widths 320, 480 and 640
  (Primer's [S59]), the mobile inline-size role on phones. Body padding 16; footer buttons at the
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

- Filter row: 44 high under the 48 toolbar, shown only while a filter is set. Each chip is one
  control in segments: property, operator, value ("Jules, Kaleb" or "2 statuts"), remove. 28 high
  on fine with a 44 hit area on touch, 6px corners, 8px segment padding, 1px dividers between
  segments, on the muted fill with the matching ladder. Then "+ Filtre" (ghost, key F) and
  "Effacer" (ghost) [trk].
- State in the address: filter, grouping, sort, density and the open item. The bar writes only its
  own parameters [trk].
- Later, for power users: a typed filter field (`status:`, `-label:`, `@me`, `due:<@today`) as
  GitHub's [S15].
- Display options: a 320-wide popover (Shift+V): layout and density as `ChoiceGroup` (compact
  hidden on touch), group, sub-group and sort as selects, switches, visible properties as toggle
  chips, and "Réinitialiser" (ghost) and "Définir par défaut" (secondary) at the foot [trk].
- Saved views: a tab per view; a 6px dot after the name while it has unsaved changes, with hidden
  text "modifications non enregistrées"; "Enregistrer pour tous", "Enregistrer comme nouvelle
  vue", "Annuler les modifications" [S13] [trk].
- `Tabs` gains an underline variant: bar 48, items 32 / 44, 14/21 at 500, the current tab marked
  by a 2px bar in the selected-border role and a semibold label, which reserves its bold width so
  nothing shifts. Never the accent: Primer's coral underline is not copied [pri]. Left and Right
  move and activate. Link tabs use `aria-current="page"`. Disabled tabs use the disabled roles,
  not opacity.
- Under 768px: "Filtres (3)" opens a bottom drawer.

**13. Property list, record page, inline edit** (wave 4)

- Record page: a main column and a property sidebar of 296 (280 to 320), sticky while the main
  column scrolls, met on a 1px rule (GitHub [S12]). The title is h1, 24 at 600, editable in place.
  Under it, a row of hot properties as picker chips. Activity in tabs.
- Property sidebar: foldable sections; each property a 12/18 muted label over its value, the value
  a full-width ghost picker trigger 32 / 44. An empty value names the action ("Ajouter une
  échéance"), never a dash. Read-only values show no hover and a lock with the reason. A search
  field on top past 12 properties. Created and updated at the foot, relative with the absolute
  date on hover [trk].
- Under 768px the sidebar becomes a foldable "Détails" section under the title.
- `DescriptionList` gets a dense operations variant: labels 12/18 muted, values 14/21, 8px row gap,
  no 72-character cap. The presentation look (D-57) stays.
- One edit model: pickers apply on pick; text applies on Enter or on leaving the field (as
  `committed-input` does, Enter moving to the next field) [gv]. Pending shows on the field only if
  the change is awaited. A refused change reverts visibly with an error toast.

**14. Command menu, Kbd, tooltip shortcut** (Kbd and tooltip wave 2, command menu wave 3)

- Command menu: a modal in the top third, `min(720px, 100vw - 32px)` wide, at most
  `min(480px, 70svh)` tall, full screen on a phone. A context chip names the open record
  (Plane [S31]). Input 48. Groups: Récents, Actions pour CMD-1042, Aller à, Créer. Rows 40 / 44
  with icon, label, muted second text, and the Kbd at the end. The active row is a cursor
  (`aria-activedescendant` on the hover tone), not a selection. Ctrl or Cmd+K toggles it
  everywhere and is never reused for an in-page filter (Geist [S27]). Opens on `standard`, closes
  on `fast`. Built on cmdk inside the registry `Dialog` [fnd].
- `Kbd`: 20 high, at least 20 wide, inline padding 4, 12/16 at 500 with tabular figures, 3px
  corners, on the muted fill. Mac shows ⌘ ⌥ ⇧; Windows shows words, in French "Ctrl", "Alt",
  "Maj". Hidden from screen readers; `aria-keyshortcuts` goes on the control (Geist and Propel
  [S26] [trk]).
- `Tooltip`: a slot for the label plus a Kbd group; 6px corners; opens on hover after a delay and
  at once on keyboard focus; no delay for 300ms when moving between neighbours; never on touch;
  never holds anything interactive. The delay needs a new motion token, such as
  `--motion-delay-tooltip`, which needs Kaleb's approval (rule 4). `IconButton` shows its name in
  a tooltip, as Primer's does [S3].

**15. Fields** (fixes wave 0, sizes wave 1)

- `Input`, `Textarea`, `SelectTrigger`, `NativeSelect`: 32 on fine (28 small, 40 large), 44 on
  touch; 16px text under 768px so iOS does not zoom (as `NativeSelect` already does, D-43); block
  padding from `--field-padding-y`, so a 32px field never clips its value ([b2] issue 10); 6px
  corners; focus ring inside the border; invalid border in `--tone-danger-foreground` with a
  `FieldError` (D-44).
- Slots: leading icon, trailing icon, trailing action (clear). A `SearchField` and an `InputGroup`
  come from these.
- `Field` wires its ids itself and adds `FieldSet`, `FieldGroup` and `FieldLegend`, which
  GlobalVision already uses [gv]. `FieldLabel` and `SelectItem` show disabled with the disabled
  roles, not opacity.

**16. Checkbox** (fix, wave 0)

- Box border in `--border-strong` (3:1). Indeterminate draws a dash, not the check, so a select-all
  header can show a partial choice. 3px corners. `data-slot`. Focus offset from the token. The hit
  area stays 44 on touch, and the row in a list.
- Open (see 7.1): a checked box fills with `--primary`. In a selection column that puts the accent
  colour on every selected row. DESIGN.md counts only `Button` as accent-filled inside the registry,
  so it passes the rule's letter. The workbench should show an ink fill beside it.

**17. Segmented control and toggle group** (add, wave 3)

- `ChoiceGroup variant="segmented"`: a track on the muted fill, 6px corners, 1px border; segments
  32 / 44 (28 small), inline padding 12; the chosen segment is a knob inset 4px with its own fill
  and border. The knob slides on `fast`, and not at all under reduced motion.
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
  word, then who, what changed and `<time>` in 14/21, and an actions slot. Day headings. A break
  for "N événements masqués". A comment slot. In a narrow container the actions drop under the
  text (Primer Timeline [S9]).

**20. Operations page header and breadcrumbs** (add, wave 4)

- `AppShellHeader`, a name of its own: `PageHeader` stays the presentation header (D-52) [trk].
- One 48 row: the breadcrumb (ancestors as muted links, the current page in ink with
  `aria-current="page"`, separators hidden from screen readers; a crumb with siblings opens a
  menu), then copy link, "•••" and the page's one accent if it has one.
- Record pages add the title (h1, 24 at 600) with a status icon and a trailing badge, an optional
  description line, and optional view tabs that replace the bottom rule (Primer [S63]).
- Under 768px: a parent link "← Commandes" with a 44 hit area; actions fold into "•••".

**21. Alert and banner** (static wave 1, React wave 2)

- Icon, content, then actions and a dismiss. Tone surface and border, 6px corners, title 14 at
  600. Actions are secondary or ghost. A `flush` form for full width. A live region only when the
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

- Columns 280 to 320 wide, each a muted well with 6px corners and no border. Header 36, sticky:
  status icon and name, the count, a limit as "4 / 6" (over it: warning icon and "Plein"), an
  optional sum ("38 pièces"), then ghost "+" and "•••" (GitHub's limits and sums [S16]).
- Cards turn white inside a stone column (`--board-column`, `--board-card` [trk]): the one
  exception to B2's card rule. Padding 12, 6px corners, 8px apart; title 14/21 at 500 on two lines
  at most, ID in mono 12, property chips, no description.
- A dragged card lifts with `--shadow-3`: it floats, so ban 21 does not apply. The drop target
  shows a 2px inset outline in the selected-border role.
- Keyboard: the list keys, plus arrows in two directions and S to move a card, which is the
  single-pointer way WCAG 2.5.7 asks for [S57] (Linear [S22]).

**25. Avatar and presence** (fix wave 0, presence wave 5)

- `Avatar` accepts a ref, gets a `data-slot` and a 24px size for rows (a 32px avatar leaves 2px in
  a 36px row [inv]).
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
but lets the look ship first. Owner question Q1 decides.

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
     pending), with "n/a" and a reason where a state does not apply;
   - the four profile and theme combinations side by side on one page (every token rule has a
     subtree twin [wb]);
   - a density control, a measure mode that prints each cell's height, and the static `ud-btn` row
     under the React row.
3. **Step 2 (under a day).** Tests: the forced state matches the real one (DevTools'
   `forcePseudoState` [S53]); axe in each quadrant; every cell named; 44px touch targets at 375px;
   screenshot baselines with Playwright [S54].

**Added by this roadmap (proposal): a Surface axis.** Under B2 every control has two ladders, one
on the page and one inside a card, and a secondary button's hover goes a different way on each
([b2] issue 5). The matrix needs a Surface switch: page, card, muted (chips, group headers), sunken.
Without it the owner judges half the look.

### 4.2 Then, in this order

1. **A Card page** (the pick's key component): a card on the page; every control inside a card;
   the tone and nesting options of Q4 side by side.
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
  Analytics from the registry during wave 1.
- **Release compare ([wb] Q4):** tokens only for now.

The specimen question ([wb] Q1) is owner question Q5.

---

## 5. Sequencing

Each wave is a release that ships on its own and leaves every product working. Static-twin work
rides in the same wave as its React twin, so both are approved together.

| Wave | Release | Contents | Unblocks | Decisions it adds or amends |
|---|---|---|---|---|
| 0. Ground | v3.10.0 | Workbench steps 0 to 3 and the Card page. Fixes to shipped rule breaks: Checkbox border and indeterminate (16), `TableRow` selected bar (3), disabled without opacity in Tabs, SelectItem, FieldLabel (15), `Avatar` ref (25), `StatusBadge` uses `Spinner` (10). `data-slot` on the 20 components without one; the 7 unread hooks wired; focus offset and field padding from tokens. Toolchain to React 19, Tailwind 4, shadcn CLI 4. The base spike. Browser tests for the ops, task and print pages. README and DESIGN.md item lists completed | The owner can judge every component in the browser. Products get the fixes on their next copy | No D-nn amended. The fixes meet existing text (DESIGN.md "Contrast and accessibility", "Interaction states", "Registry components"); record them as derived entries. Visual fixes still shown to Kaleb. Q5 recorded as a new D |
| 1. The look | v4.0.0 (a visual break) | B2 tokens. Card (1), Button sizes and pending (2), Table density, sort header, sticky header (3), NavItem, sidebar rail, body size, toolbar control height (8), Badge and Counter (10), field sizes (15), overlays on `--radius-overlay`. Static batch 1, CSS only: `ud-card` tokens, `ud-btn` sizes, destructive, link and pending, `ud-badge` tones, `ud-alert`, `ud-nav-item`, `ud-search`, `ud-native-select`, `ud-skeleton`, `ud-spinner`, `ud-progress`, `ud-steps`, `ud-pagination`, `ud-disclosure`, `ud-table` additions | Every operations screen, through the tokens on a tag bump: GlobalVision, Boutique organizer and staff, the Pages admin pages. Shop Floor can drop most of its local extensions [oth] | **D-67** the operations archetype: supersedes D-11 (needs Kaleb's own words), D-19 items 2 and 4, D-27 items 1 and 2 (including "Rejected: 16px" and the 1.8x display ratio; B's display is 2.29x), D-28; amends D-33 and ban 20 (28 / 32 / 40 on fine), D-22 (density per view; "control height stays 44px" goes), D-41 (close-button room for 32px), the "card" entry in DESIGN.md "Components"; Δ-22 checked again. Keeps D-20, D-23, D-02, D-09. **D-68** density per view, amends D-65 departures 1, 5 and 11. Button pending keeping focus amends AGENTS.md rule 3's wording and DESIGN.md "Feedback primitives" ("disables it"); D-39 stays. Q4's answer becomes a new D |
| 2. Overlays | v4.1.0 (v5.0.0 if the spike fails) | Popover, Menu, ContextMenu (4); Combobox and pickers (5); Toaster with undo (6); ConfirmDialog, bottom Drawer, Dialog and Sheet motion (11); Kbd and tooltip shortcut (14); Alert actions (21). Overlays carry the region's scenario and density. Static batch 2, native elements plus small scripts: `ud-dialog`, `ud-sheet`, `ud-toast`, the static ChoiceGroup and swatch picker and the product tile (23), copy button, Python helpers for the generators | ECHELON's 7 menus; GlobalVision's 22 menu files, 10 comboboxes, 42 toast files and 21 confirm dialogs; Shop Floor's toast; the swatch picker on every generated product page (144 of 147 counted [oth]) | Q1's answer as a new D (the base). Q3's answer as a new D; if the undo window becomes system-wide, it amends D-65 departure 8 (`--task-undo-window`). A new D for static script modules, a sibling of D-54's `ud-gallery.js`. A ruling on ban 9 for static pages (checkbox). `--motion-delay-tooltip`, a new token (rule 4). Phones get menus and pickers as bottom drawers (new D; D-36 keeps the nav in a Sheet). D-45 extended if Base UI's lock uses another property |
| 3. Lists and tables | v4.2.0 | ListRow, selection model and bulk bar (7); DataTable on TanStack 9 and Virtual (3); filter bar, chips, display options, saved views, underline Tabs (12); segmented and toggle group (17); command menu (14); empty, progress and pagination in React (22). Static: row pattern, chips, link tabs, segmented look | GlobalVision's 6 tables and 8 filter bars; ECHELON's lists; the leads command palette; Shop Floor rows and tabs; Parquet tables | Q2's answer amends AGENTS.md rule 2 and the DESIGN.md "Pressable" line (a stretched title target) and generalises D-65 departure 9 (a task row is two controls). The `segmented` variant amends D-49, as D-59 did. A new D for the keyboard map and the off switch for single keys. A new D for view state in the address |
| 4. Records | v4.3.0 | Peek (9); record page, property sidebar, dense property list, the edit model (13); date picker, due status, relative time (18); timeline (19); `AppShellHeader` and breadcrumbs (20); 24px avatar (25). Static: list-and-detail layout, dense `ud-description-list` | GlobalVision's 9 record containers, 13 property lists, 7 feeds and 2 date pickers; ECHELON's detail panel; Shop Floor's job panel | The peek amends D-20 (the shell gains a peek pane) and D-40 (a panel that is not modal). The dense list amends D-57. `AppShellHeader` is a new D beside D-52. The due status takes D-65's overdue tone system-wide. The 24px size amends D-64 |
| 5. Consolidate | v5.0.0 | The remaining Radix items move to Base UI (`asChild` becomes `render`); Board (24); edit grid (26); presence (25), only if approved | GlobalVision's 3 boards; Shop Floor capacity per press; GlobalVision's cost grids | D-43 and D-45 measured again. Board: a new D, and an exception to Q4's card rule (white cards in a stone column). Edit grid: a new D. Presence: a departure from D-64 |

Products move in the order [syn] set: GlobalVision shell and `components/ui` first, then ECHELON,
then Boutique, then GlobalVision's heavy screens, then Shop Floor. The status page moves off v1.3.1
first; the Parquet report goes into Git first [syn] [oth].

---

## 6. Questions only the owner can answer

**Q1. Which library carries the components' behaviour?**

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

**Q2. A row that holds pickers (status, assignee, due date): how does it work?**

- (a) The title is the open target, stretched over the whole row; the checkbox and pickers sit on
  top. The list is one Tab stop with a highlight (J and K) and a separate ticked selection, as in
  Linear. This amends rule 2.
- (b) Keep D-65's task row as it is: the tick is the Tab stop, the title opens with the mouse, and
  rows hold no pickers. Edits happen in the peek.
- (c) No controls in rows: each row is one `Pressable`; every edit goes through the peek or a
  menu.

**Recommendation: (a).** ECHELON, Shop Floor and GlobalVision rows already carry pickers. (b) and
(c) add an open before every edit.

**Q3. How do people take back a change?**

- (a) Hold, then send, everywhere: D-65's 3 second window, in which undo sends nothing.
- (b) Apply at once. A toast offers "Annuler" for 8 seconds, and Ctrl+Z still works after the toast
  is gone, as in Linear.
- (c) Ask first, with a dialog, for anything done in bulk.

**Recommendation: (b) as the default, and keep (a) for ticks in task lists.** Dialogs only for
things that go to a trash or cannot be undone. NocoDB deletes, invoices and money always ask.

**Q4. What may a quiet card carry?**

The pick took borders off every card, including the tone cards (metric cards and the tone samples),
which nobody decided ([b2] issues 2 and 3).

- (a) No card has a border. Tone lives in a badge, an icon and the figure: a metric card becomes a
  quiet card with its change shown in the metric tone plus a sign or arrow. Cards do not nest in
  operations.
- (b) A `tone` variant keeps a tone fill and a tone border. Nested cards step one tone further.
- (c) Tone cards keep the tone fill, with no border (what the overlay does today).

**Recommendation: (a).** It matches the pick. DESIGN.md already asks for a cue beyond colour on
every metric. Nesting has a simpler answer than a new token family: a list or a rule inside the
card.

**Q5. In the preview tool, may a labelled specimen grid show the accent button many times?**

- (a) Yes. A grid labelled "Specimen" is outside rule 5's count. Built examples and do and don't
  panels still obey it.
- (b) No. The accent variant gets its own frame.

**Recommendation: (a).** The Button matrix shows the accent fill in every state and size, 108 cells
per quadrant [wb]. Its states cannot be judged side by side otherwise.

---

## 7. Completeness check

### 7.1 What the research did not cover

- **Nothing was run for this round.** No component was opened in a browser and no test suite ran.
  The only command run in a product was the checker in GlobalVision [gv]. Contrast values come
  from B's and B2's READMEs (B2's from a scratch script using the test's formula) [b2] [inv].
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
   default), 5 to 10 (Geist), 8 proposed [trk]. Owner question Q3.
7. **Chip shape:** [b2] keeps pills and drops A's chip radius; [trk] wants 6px filter chips. This
   roadmap keeps labels (Badge, Counter) as pills and gives interactive filter chips the 6px of a
   control.
8. **React Aria "the heaviest"** ([fnd] sections 2.5 and 6) against [fnd]'s own measurements, where
   Base UI's six-widget total (85.0 KB) is above React Aria's (66.7 KB). React Aria is heavier only
   for Dialog, Select and Combobox. The measurement wins.
9. **Peek width:** `--peek-width` is 20rem and read by nothing [inv]; [b2] dropped A's peek width;
   [trk] calls 20rem too narrow. Spec 9 replaces it.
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
14. **Group header height:** 36 (Linear [trk]) or 44 and sticky (GitHub [pri]). A workbench call.
15. **`data-slot` coverage:** 16 of 36 components [inv], 12 of 37 files [fnd], 29 distinct slot names
    [wb]. Three measures, one conclusion: most parts cannot be reached.
16. **A 13px text size:** [gv] asks for one (ECHELON wrote 13px 39 times); [b2] keeps B's 12/18 and
    dropped A's 13px. The pick stands; those call sites move to 12 or 14 when GlobalVision migrates.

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
