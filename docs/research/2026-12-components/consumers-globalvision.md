# GlobalVision: how it uses components (2026-12-11)

Research for ECH-527, components track. Read only: nothing in GlobalVision was edited or run except
the design checker.

- GlobalVision at commit `80571863` (release 4.7.0, 2026-12-11), operations profile, pinned to
  `udesign-design-system#v3.8.0` (`package.json:124`; `components.json` points `@udesign` at the
  v3.8.0 raw `public/r/{name}.json`).
- The registry did not change between v3.8.0 and v3.9.0
  (`git diff --stat v3.8.0 v3.9.0 -- registry/ public/r/` is empty). Drift against v3.8.0 is drift
  against the latest release.
- The checker is clean: `npx --no-install udesign-check app components lib hooks` printed
  `0 finding(s) in 908 file(s)`. Everything below is what the checker does not see.

Method:

- Registry source: `git show v3.8.0:public/r/<name>.json`, file contents extracted, imports rewritten
  from `@/registry/new-york/ui/` to `@/components/ui/`, compared with `diff -w`. `history/v3.8.0`
  holds only tokens, so it was not used.
- "Importers" counts files under `app/`, `components/`, `lib/`, `hooks/` that import
  `@/components/ui/<name>`, outside `components/ui` (two are in `lib/`: a test and
  `lib/parcels/stages.ts`).
- Pattern and literal counts are ripgrep over `app/` and `components/` (`.tsx`). A regex misses JSX
  split over several lines, so read every count as "at least".

## The five findings that matter most

1. **11 of the 56 files in `components/ui` are the system's code as shipped.** 4 more are the
   registry with a line or two changed. 12 are hand-made hybrids: shadcn's structure with the
   registry's classes merged in. `shadcn add @udesign/<name>` would overwrite them and break call
   sites: `Button size="sm"` (172 uses) is `size="compact"` in the registry. 20 files are stock shadcn
   with no registry item, 9 are local. `@udesign/avatar` (an initial in a circle, D-64) and
   GlobalVision's `avatar.tsx` (a Radix image avatar) share a file name and nothing else.
2. **The system ships primitives. GlobalVision built every pattern itself, several times.**
   Combobox: 10 implementations. Opening a record: 9 containers in 4 models. Tables: 6
   implementations and 0 `aria-sort` in the whole app. Label and value lists: 13 hand-made `<dl>`
   while `@udesign/description-list` sits uninstalled. Activity feeds: 7. Filter bars: 8, with 4
   ways of remembering the filter.
3. **ECHELON, the most Linear-like surface, was copied by eye from showcase-only code.** Its files
   say so: "Visual reference: the design system's showcase task tool (`DetailPanel`, `.tt-panel`),
   never imported" (`components/echelon/panel/detail-panel.tsx:20`, same in `rows/task-row.tsx:12`).
   The registry gives it one part, `TaskCheck`. It invented about 30 components in about 5,100 lines
   (the table in section 3, store included) and re-declares `data-scenario="task"` 7 times on portalled overlays, because a portal leaves the
   region.
4. **Drift is in sizes, not colour.** Raw palette utilities: 0. Colour literals: 6 lines, each with a
   `design-ok`. But there are 210 `text-[9px]`, `text-[10px]` and `text-[11px]`, 39
   `text-[0.8125rem]` (13px) across 19 ECHELON files (a text role the system lacks), and 560 literal
   arbitrary sizes. The "hardcoded sizes" column in `../2026-12-ops-reskin/consumers.md` also counts
   `[var(--token)]` values, so it overstates drift; its small-text column still holds.
5. **Choosing A's cards touches more than `Card`.** There are 149 `<Card>` in 65 files (71 with a
   className override) and about 103 hand-built bordered boxes (`rounded` + `border` + a surface fill,
   single-line classNames only) in about 60 files. A borderless card one tone step off its surface
   reaches the first group through `card.tsx` and the tokens; the second group needs edits file by
   file.

## 1. `components/ui`, file by file

Origin key:

- **UD**: installed from `@udesign` v3.8.0, identical (`diff -w` empty).
- **UD+**: from `@udesign`, with a small local change.
- **Hybrid**: shadcn new-york structure (function components, `data-slot`, often no `forwardRef`)
  with the registry's token classes merged by hand. Header comments say "Reconciled with
  udesign-design-system v3.6.0" or "Merged from udesign-design-system v3.1.2".
- **shadcn**: stock shadcn new-york with no registry item. Most were retokened in GlobalVision
  (press states, motion roles, fill-as-text fixes). Not diffed against upstream shadcn.
- **Local**: written in GlobalVision.
- **Aceternity**: none. `@aceternity` is declared in `components.json:22`, but no file comes from it.
  `motion/react`, the animation library, is imported directly by 4 feature files:
  `intelligent-search/intelligent-search-dialog.tsx:31`, `leads/dashboard/daily-briefing.tsx:7`,
  `leads/lead-detail-sections.tsx:12`, `leads/lead-detail-view.tsx:18`.

Totals: UD 11, UD+ 4, Hybrid 12, shadcn 20, Local 9. 296 files import at least one of them.

| File | Origin | Lines | Importers | In `ui` | Drift or note |
|---|---|---:|---:|---:|---|
| `button` | Hybrid | 113 | 203 | 9 | cva API kept; 6 sizes (`default`, `sm`, `lg`, `icon`, `icon-sm`, `icon-lg`) against the registry's 3 (`compact`, `default`, `icon`); `lg` and `icon-lg` are literal `h-12` and `size-12`. `pending` sets `aria-disabled` and blocks the click instead of native `disabled`, so focus stays on the button (`button.tsx:87-91`). `buttonVariants` is exported for `alert-dialog` and `calendar`. |
| `badge` | UD+ | 79 | 94 | 2 | adds `data-slot="badge"` |
| `card` | UD+ | 90 | 65 | 1 | `data-slot` on every part; `CardDescription` is a `div`, not a `p` (`card.tsx:52`) |
| `label` | shadcn | 24 | 58 | 1 | untouched since 2025-09-13; the registry has `FieldLabel`, no `Label` |
| `input` | Hybrid | 19 | 58 | 4 | function component, `data-slot`, `file:` styles |
| `select` | Hybrid | 166 | 52 | 0 | shadcn's scroll buttons and `position="popper"` kept |
| `alert` | UD | 53 | 46 | 0 | |
| `dialog` | Hybrid | 172 | 39 | 1 | `closeDisabled`, `hideClose` and title room from the registry; "local modal motion and APIs stay" (`dialog.tsx:106`) |
| `textarea` | Hybrid | 18 | 32 | 1 | as `input`, plus `field-sizing-content` |
| `icon-button` | UD | 18 | 30 | 0 | |
| `switch` | Hybrid | 40 | 28 | 0 | a disabled checked switch takes the disabled roles (`switch.tsx:15`) |
| `skeleton` | UD | 33 | 27 | 1 | |
| `table` | Hybrid | 132 | 25 | 0 | `scrollLabel` region and `numeric` as the registry, plus `data-slot` |
| `empty-state` | UD | 24 | 24 | 0 | |
| `dropdown-menu` | shadcn | 266 | 22 | 0 | retokened |
| `confirm-dialog` | Local | 137 | 21 | 0 | "GV-13. The destructive confirm, fixed once": awaits the action before closing |
| `separator` | shadcn | 28 | 20 | 3 | untouched |
| `tabs` | Hybrid | 69 | 16 | 0 | `TabsList` scrolls sideways on phones (`overflow-x-auto scrollbar-hide md:w-fit`) |
| `scroll-area` | shadcn | 58 | 16 | 1 | |
| `collapsible` | shadcn | 37 | 16 | 0 | |
| `status-badge` | UD | 22 | 15 | 0 | |
| `pressable` | UD | 33 | 15 | 0 | |
| `checkbox` | Hybrid | 44 | 15 | 0 | 44px root, 20px inner box; the press scale lands on the inner box (`checkbox.tsx:16`) |
| `popover` | shadcn | 64 | 14 | 3 | |
| `committed-input` | Local | 84 | 14 | 0 | commits on Enter or blur, Enter moves to the next field; production cost only |
| `field` | Hybrid | 251 | 12 | 0 | shadcn's `Field` family, 10 exports (`FieldSet`, `FieldGroup`, `FieldLegend`...) against the registry's 4 |
| `spinner` | UD | 29 | 11 | 1 | |
| `toggle-group` | shadcn | 73 | 10 | 0 | |
| `command` | shadcn | 202 | 10 | 1 | cmdk |
| `tooltip` | Hybrid | 72 | 8 | 1 | each `Tooltip` wraps its own provider, `delayDuration` 0 |
| `suggest-combobox` | Local | 228 | 7 | 0 | Popover + Command combobox, optional create; 6 components and 1 test |
| `sheet` | Hybrid | 176 | 6 | 1 | as `dialog` |
| `responsive-collection` | UD | 20 | 6 | 0 | |
| `alert-dialog` | shadcn | 164 | 6 | 1 | |
| `task-check` | UD+ | 68 | 5 | 0 | adds one `design-ok` comment |
| `sidebar` | shadcn | 748 | 5 | 0 | the shell's navigation, inside `AppShellSidebar` (`app/[lang]/layout.tsx:105`) |
| `slider` | UD+ | 49 | 4 | 0 | thumb drops `outline-none`, which hides the focus outline under Tailwind 4 (`slider.tsx:8-11`) |
| `moment` | UD | 89 | 4 | 0 | gamification, `data-game="on"` |
| `date-picker` | Local | 49 | 4 | 0 | Popover + Calendar, formats in a time zone (`date-fns-tz`) |
| `progress` | shadcn | 27 | 3 | 0 | |
| `metric-card` | UD | 34 | 3 | 0 | |
| `avatar` | shadcn | 53 | 3 | 0 | name clash with `@udesign/avatar`; used by `app-sidebar.tsx`, `parcels/parcel-detail-dialog.tsx`, `parcels/parcel-table.tsx` |
| `time-picker` | Local | 128 | 2 | 0 | |
| `app-shell` | UD | 89 | 2 | 0 | |
| `toggle` | shadcn | 47 | 1 | 2 | |
| `sonner` | shadcn | 33 | 1 | 0 | the `Toaster`, mounted once (`app/[lang]/layout.tsx:127`) |
| `input-otp` | shadcn | 83 | 1 | 0 | |
| `input-group` | shadcn | 171 | 1 | 0 | |
| `calendar` | shadcn | 223 | 1 | 1 | week starts Monday (owner decision Q3-12) |
| `bubble` | Local | 132 | 1 | 0 | SMS message bubble; origin unverified |
| `breadcrumb` | shadcn | 112 | 1 | 0 | |
| `attachment` | Local | 115 | 1 | 0 | SMS attachment; origin unverified |
| `accordion` | shadcn | 71 | 1 | 0 | |
| `minimal-tiptap-editor` | Local | 177 | 1 | 0 | loaded on demand by `leads/notes-dialog.tsx:24`; origin unverified |
| `committed-input-state` | Local | 38 | 0 | 1 | the logic behind `committed-input` |
| `chart` | shadcn | 373 | 0 | 0 | unused: 4 feature files import `recharts` directly |

Registry items at v3.8.0 that GlobalVision does not have: `choice-group`, `description-list`,
`native-select`, `lockup`, `gallery`, `progress-ring`, `rolling-consistency-chip`, `page-canvas`
(presentation only, correctly absent), and `avatar` (the clash above).

What blocks a clean `shadcn add` of the next release:

- `Button`: `sm` against `compact` (172 call sites), 3 extra sizes, and a different `pending`
  (focus kept). The GlobalVision `pending` is the better behaviour; the system should consider it.
- `Field`: GlobalVision uses 6 exports the registry lacks.
- `Avatar`: two different components under one name.
- The other hybrids (`input`, `textarea`, `select`, `dialog`, `sheet`, `switch`, `checkbox`, `tabs`,
  `tooltip`, `table`) carry small, documented local fixes. Each was a hand merge; the next one will be
  too unless the registry takes the fixes.

## 2. Patterns GlobalVision built that the system should own

### 2.1 Data tables: 6 implementations

| Where | File, lines | Engine | Sort | Sticky | Other |
|---|---|---|---|---|---|
| Leads | `components/leads/data-table/` (`data-table.tsx` 238, `columns.tsx` 395, `data-table-toolbar.tsx` 114, `data-table-pagination.tsx` 130) | TanStack | header buttons with an arrows icon (`columns.tsx:97,228`) | header (`data-table.tsx:145`) | column visibility, pagination, search |
| XKEYSCORE competitors | `components/xkeyscore/analytics/competitor-intelligence/data-table.tsx` 315 | TanStack | 7 header buttons | first column (`:262,287`) | column visibility in a menu |
| Relation search | `components/relation/results-table.tsx` 643 | hand-written | `sortConfig` state (`:103-300`) | yes | results grouped by NocoDB table |
| Parcels | `components/parcels/parcel-table.tsx` 411 | raw `<table>` (`:131`) | none | no | checkboxes, `Pressable` cards on phones |
| ECHELON projects | `components/echelon/projects/project-table.tsx` 252 | raw `<table>` with `th scope="rowgroup"`, registry `TableCell`, `TableHead`, `TableRow` inside | none | no | shared with Dev's roadmap |
| Everything else | 21 more files import `ui/table` (SHOP clients, invoices, merges, exceptions; finance accounting; production cost dialogs; the 2,346-line `maintenance/notifications-manager/page-client.tsx`) | static `Table` | none | no | |

How they differ: three sort affordances, two table engines plus hand code, density set per table,
no shared empty or loading row. `aria-sort` appears 0 times. Good: `TableCell numeric` is used 57
times and `TableHead numeric` 36; no `TableRow` has an `onClick`.

### 2.2 Opening a record (lists with side panels or peeks): 9 containers, 4 models

| Model | File, lines | Notes |
|---|---|---|
| Side panel (peek) | `components/echelon/panel/detail-panel.tsx` 632, `panel-context.tsx` 115 | beside the list from 1080px, an overlay sheet from 720px, full screen below; focus returns to the opener; the phone's Back closes it. The only Linear-style peek. |
| Split view | `app/[lang]/communications/sms/page.tsx` 822, `_components/conversation-list.tsx` 565, `_components/conversation-view.tsx` 1,051 | list and thread side by side, selection in page state |
| Sheet | `components/echelon/item-details.tsx` 39 (`sm:max-w-md`); `components/tools/metadata-cleaner/metadata-sheet.tsx` 236 (right, `sm:max-w-md`) | |
| Large modal dialog | `components/leads/lead-detail-view.tsx` 340 + `lead-detail-sections.tsx` 725 (900px, `motion/react`); `components/parcels/parcel-detail-dialog.tsx` 1,521 (`sm:max-w-6xl`); `components/relation/entry-detail-dialog.tsx` 580 (900px); `components/relation/edit-record-sheet.tsx` 700 (named a sheet, drawn as a `Dialog`, `sm:max-w-5xl`); `components/ss-activewear/ss-detail-dialog.tsx` 480 | 5 widths, 5 header shapes |

SHOP projects and clients open as full pages, which is fine for a record that is the whole job.

### 2.3 Property panels (labels and values): 13 hand-made `<dl>`

Each in its own file, with 9 different layouts:

- `echelon/panel/detail-panel.tsx:444`: `grid-cols-[max-content_minmax(0,1fr)]`, `text-[0.8125rem]`
- `echelon/item-details.tsx:25`: stacked, `space-y-4 text-sm`
- `echelon/adr-header.tsx:35` and `shop/projects/dates-panel.tsx:114`: `sm:grid-cols-2`, gaps 3 and 4
- `shop/projects/lead-section.tsx:324`: `sm:grid-cols-2 lg:grid-cols-4`
- `shop/research/requirements-panel.tsx:293`: `gap-x-4 gap-y-1 sm:grid-cols-2`
- `shop/clients/merge-plan-view.tsx:80`: `grid-cols-2 sm:grid-cols-4`
- `shop/calculator/stored-version-view.tsx:70`: `sm:grid-cols-[minmax(0,1fr)_auto]`
- `production-cost/dtf/dtf-results.tsx:56`: `space-y-1`
- also `echelon/activity-feed.tsx`, `echelon/decision-log.tsx`, `echelon/systems-list.tsx`,
  `shop/clients/invoices-table.tsx`

Plus `ConfigRow` (`maintenance/notifications-manager/page-client.tsx:2337`) and `FieldRow`
(`tools/metadata-cleaner/metadata-sheet.tsx:58`). `@udesign/description-list` (D-57) is not
installed, and it is shaped for presentation (72 characters, `--space-3` rows). A Linear or GitHub
style property panel needs a dense variant whose values can be edited in place.

### 2.4 Filter bars and view controls: 8, with 4 ways to remember

| Where | Controls | Remembers in |
|---|---|---|
| Leads (`leads/data-table/data-table-toolbar.tsx`, `communications/leads/page-client.tsx`) | search `Input`; vendor, deadline mode, page size | cookies (`page-client.tsx:143-158`, moved from localStorage) |
| SHOP projects (`shop/projects/projects-filters.tsx`) | 5 `Select`, 2 `Input`, a `Dialog` | the URL (`router.push`, `:78`) |
| ECHELON | scope `ToggleGroup` (`today/today-header.tsx`), sort `Select` in a `Dialog` (`lists/bin-sort.tsx`), `?by=horizon` (`projects/projects-view.tsx`) | the URL and session memory |
| SMS (`sms/_components/conversation-list.tsx`) | `InputGroup` search, `Select` | component state |
| Parcels (`parcels/parcel-dashboard.tsx`) | `Tabs`, `Input` | component state |
| XKEYSCORE competitors | `Input`, column menu | component state |
| S&S (`ss-activewear/ss-search.tsx`) | `Popover` + `Command` + `Sheet` | component state |
| Notifications manager | 6 `Select`, 15 `Input` in one file | component state |

None shows the applied filters as removable chips, and none shares a "clear" control.

### 2.5 Toolbars

- The shell toolbar works and is owned by a component: `components/app-toolbar.tsx` renders the
  registry `AppShellToolbar`; routes portal their actions through `components/topbar.tsx`, phones
  through `mobile-toolbar-setter.tsx` (7 routes).
- In-page toolbars are local, 7 of them: the leads table toolbar, `parcels/parcel-dashboard.tsx`,
  `ss-activewear/ss-dashboard.tsx`, `finance/production-cost-calculator/status-bar.tsx`,
  `echelon/today/today-header.tsx`, the Dev tab strip (`echelon/dev/dev-view.tsx`), and the
  Projects view toggle (`echelon/projects/projects-view.tsx`).

### 2.6 Menus

- `dropdown-menu.tsx` is stock shadcn (266 lines) and not in the registry: 24 instances in 22 files.
- "More" triggers (horizontal or vertical dots): 10 files.
- ECHELON alone: `shell/records-menu.tsx`, `horizon-menu.tsx`, `projects/horizon-cell.tsx`,
  `projects/status-cell.tsx`, `item-controls.tsx`, the More of `today/ask-card.tsx`, and the panel's
  More with 3 submenus, each re-declaring `data-scenario="task"` (`detail-panel.tsx:495,505,513`).
- Context menus: 0. The showcase has its own task-tool `Menu`
  (`showcase/src/pages/task-tool/parts.tsx:128`); ECHELON used shadcn's instead.

### 2.7 Command palette and comboboxes

- Palette: `intelligent-search/intelligent-search-dialog.tsx`, 519 lines, `CommandDialog` plus
  `motion/react`, opened by Ctrl or Cmd+K (`intelligent-search.tsx:44`). ECHELON adds its own
  shortcuts: `C` opens capture (`echelon/capture-launcher.tsx`), Ctrl or Cmd+Z undoes
  (`echelon/undo-command.ts`).
- Comboboxes hand-built from `Popover` + `Command`, 9:
  `finance/production-cost-calculator/components/job-management-card.tsx`,
  `finance/accounting/personal-costs/components/user-selector.tsx`,
  `leads/categorized-selector.tsx`, `leads/address-autocomplete-input.tsx`, `leads/map-search.tsx`,
  `leads/searchable-entity-input.tsx`, `parcels/add-parcel-dialog.tsx`,
  `production-cost/apparel-section.tsx`, `ss-activewear/ss-search.tsx`. Plus the local
  `ui/suggest-combobox.tsx` (6 users). 5 of the 9 set `role="combobox"` on the trigger, 4 do not.
  `docs/platform/design.md:78-79` already says the registry has no combobox.
- Keyboard hints: 6 `<kbd>`, each styled locally.

### 2.8 Kanban and board views: 3, none shared

- SHOP board (`shop/board/board-view.tsx`, 155): a column per stage, `xl:grid-cols-4`, cards.
- ECHELON Projects (`projects/projects-view.tsx` 131, `project-group.tsx` 67, `project-table.tsx`
  252): collapsible groups per project, or Now, Next and Later tables; reused by Dev's roadmap.
- SHOP exceptions (`shop/exceptions/exceptions-board.tsx`, 191): named a board, drawn as a table.
- Drag and drop: none, no library, no `draggable`. Group headers, counts and empty columns differ in
  each.

### 2.9 Timelines and activity feeds: 7

| File | Lines | Shape |
|---|---:|---|
| `components/shop/projects/activity-list.tsx` | 66 | `<ol>`, newest first, server component |
| `components/echelon/activity-feed.tsx` | 201 | sessions by day, a stats `<dl>`, tabs |
| `components/echelon/activity-stream.tsx` | 72 | history rows with `<time>` and a `Badge` |
| `components/echelon/decision-log.tsx` | 152 | grouped by state, with counts |
| `components/parcels/parcel-timeline.tsx` | 124 | carrier scan events, time zones |
| `components/shop/clients/merge-history.tsx` | 233 | `Card` + `Table`, undo per record |
| `app/[lang]/changelog/page.tsx` | 172 | release list |

### 2.10 Inline editing: 6 models

- Commit on Enter or blur: `ui/committed-input.tsx`, 14 finance and production-cost files.
- Held one-click change with a 3s undo: ECHELON `projects/status-cell.tsx` (95) and
  `projects/horizon-cell.tsx` (62), a menu inside a table cell.
- Edit mode with its own pending: ECHELON panel Edit (title and next step), `echelon/item-header.tsx`.
- One server round trip per change: `shop/projects/tags-priority.tsx` (201), chips plus `Input`
  plus `Select`.
- Row edit by id: `finance/accounting/production-costs/components/production-task-manager.tsx`.
- Edit-mode toggle on cards: `dashboard/quick-actions-card.tsx`, `dashboard/quick-links-card.tsx`,
  `app/[lang]/page-client.tsx`. Rich text: `notes/database-block.tsx` (457, BlockNote block).

### 2.11 Date and time pickers: 2 date pickers that store dates differently

- `ui/date-picker.tsx` (49): formats in a time zone. Users: `echelon/project-card.tsx`,
  `echelon/question-card.tsx`, `echelon/queue-row.tsx`, `leads/lead-form.tsx`.
- `shop/shared/shop-date-field.tsx` (86): a `YYYY-MM-DD` day at local noon, optional weekdays only.
  5 users in `components/shop`.
- `ui/time-picker.tsx` (128): `leads/lead-form.tsx`, `shop/projects/lead-section.tsx`.
- Native `<input type="date">`: 1, `app/[lang]/finance/accounting/company-costs/page.tsx:460`, which
  `shop-date-field.tsx` reads as against GlobalVision's rule 2.
- ECHELON snooze offers preset times in a menu, no picker.

### 2.12 Toasts and notices

- `sonner` is imported by 42 files: 180 calls (`toast.error` 100, `toast.success` 48,
  `toast.warning` 12, `toast.info` 9, `toast.dismiss` 4, `toast.loading` 1, `toast.custom` 1).
- The one custom toast is ECHELON's `undo-toast.tsx` (149): the held action, Undo, a timer bar over
  `--task-undo-window`, paused on hover or focus, and an inline twin inside a modal panel because the
  toaster is inert behind it (`:36-39`).
- Local inline notices: `shop/shared/failure-notice.tsx`, `shop/shared/unavailable-notice.tsx`,
  `echelon/echelon-notice.tsx`.
- The system has no toast; `ui/sonner.tsx` is stock shadcn.

## 3. ECHELON and the task tool

Scope: `app/[lang]/echelon` (12 pages) and `components/echelon` (65 files): 92 files, about 7,800 TSX
lines. The region opts in at `app/[lang]/echelon/layout.tsx:26`.

**Uses from `components/ui`** (files importing): `button` 33, `dropdown-menu` 9, `dialog` 8,
`textarea` 7, `select` 6, `toggle-group` 5, `task-check` 5, `input` 5, `collapsible` 5,
`suggest-combobox` 4, `date-picker` 3, `badge` 3, `tabs` 2, `switch` 2, `sheet` 2, `pressable` 2,
`checkbox` 2, `tooltip` 1, `table` 1 (cell parts only), `skeleton` 1, `icon-button` 1,
`confirm-dialog` 1. Never: `Card`, `EmptyState`, `StatusBadge`, `Alert`, `Spinner`, the `Table`
wrapper.

**From the registry for the scenario:** `TaskCheck` only (`@udesign/task-check`, D-65 rule 10).

**Invented.** Showcase originals are in `udesign-design-system/showcase/src/pages/task-tool/`; ECHELON
never imports them.

| ECHELON part | Files, lines | Showcase original |
|---|---|---|
| Task row | `rows/task-row.tsx` 253, `task-tick.tsx` 120 | `parts.tsx` `TaskRow` |
| Row marks | `rows/marks.tsx` 74 | `parts.tsx` `DueMark`, `PriorityMark`, `OwnerMark` |
| Row group | `rows/row-group.tsx` 36 | inline in the views |
| All clear | `rows/all-clear.tsx` 22 | `TodayView.tsx` `AllClear` |
| Capture line | `capture-line.tsx` 166 | `TodayView.tsx` `CaptureField` |
| Capture dialog | `capture-composer.tsx` 863, `capture-launcher.tsx` | none |
| Question card | `today/ask-card.tsx` 181, `question-card.tsx` 115 (two versions) | `parts.tsx` `QuestionCard` |
| Undo toast | `undo-toast.tsx` 149, `undo-command.ts` | `parts.tsx` `UndoToast` |
| Detail panel | `panel/detail-panel.tsx` 632, `panel/panel-context.tsx` 115 | `DetailPanel.tsx` |
| Origin line | `text-origin.tsx` 68 | `DetailPanel.tsx` `OriginLine` |
| Status cell, progress | `projects/status-cell.tsx` 95, `projects/progress-bar.tsx` 31 | `ProjectsView.tsx` `StatusCell`, `Progress` |
| Project groups and tables | `projects/project-group.tsx` 67, `projects/project-table.tsx` 252, `projects/horizon-cell.tsx` 62 | `ProjectsView.tsx` `ProjectGroup`, `HorizonGroup` |
| Scope switch | `today/today-header.tsx` 87 | `TodayView.tsx` `ScopeSwitch` |
| Second-level rail | `shell/echelon-rail.tsx` 99, `rail-parts.tsx` 52, `list-switcher.tsx` 60, `echelon-phone-bar.tsx` 44, `records-menu.tsx` 42, `echelon-shell.tsx` 60 | `TaskTool.tsx` |
| Dev rows | `dev/in-flight.tsx` 92, `dev/triage.tsx` 158, `dev/dev-parts.tsx` 93, `dev/shipped.tsx` 112 | `DevView.tsx` `DevRow` |
| Records look | `records/record-parts.tsx` 72 and the four Records pages | none: "There is no approved mock for these four pages" (`record-parts.tsx:3-4`) |
| Weekly review | `review-stepper.tsx` 283, `review-timer.tsx` 33, `queue-row.tsx` 75 | none |
| Store, undo queue | `echelon-store.tsx` 481 | `store.ts` |

Notes:

- **Portals leave the region.** `data-scenario="task"` is declared again on 7 portalled roots
  (`panel/detail-panel.tsx:170,486,495,505,513`, `undo-toast.tsx:96`,
  `shell/echelon-phone-bar.tsx:33`), and `echelon-store.tsx:246` queries the region root. A system
  answer: overlays that inherit the nearest scenario, or a portal container inside the region.
- **Literal radii**: 7, all here: `capture-line.tsx:156,157`, `today/ask-card.tsx:97`,
  `projects/status-cell.tsx:30,86`, `projects/progress-bar.tsx:24`, `lists/list-view.tsx:92`.
  `consumers.md` listed five; still true, plus two.
- **Text sizes**: 39 `text-[0.8125rem]`, 8 `text-[0.9375rem]`, 5 `text-[0.6875rem]`, 9 `size-[18px]`.
  ECHELON uses 0 sub-12px pixel sizes; it chose 13px instead. 15 `design-ok` comments, most of them
  D-65 departures.
- **Rows are right.** A task row is `TaskCheck` plus a title button (D-65 rule 9), not a
  `Pressable`; other clickable rows use `Pressable` (`question-card.tsx`, `queue-row.tsx`).

## 4. Raw literals that bypass tokens

Definitions (ripgrep, `.tsx`):

- **Tiny text**: `text-[9px]`, `text-[10px]`, `text-[11px]` (and `.5` steps).
- **Other arbitrary text**: any `text-[<n>px|rem]`, tiny text included.
- **Literal sizes**: any utility with an arbitrary numeric value in `px`, `rem`, `em` or `ch`, such
  as `h-[30px]`, `max-w-[62ch]`, `ring-[3px]`. Values written as `[var(--token)]` are not counted.
- **`text-xs`**: 12px from the Tailwind scale, not a token role.

| Area | Tiny text | Arbitrary text | Literal sizes | `text-xs` |
|---|---:|---:|---:|---:|
| `components/ui` | 7 | 9 | 36 | 18 |
| `components/echelon` | 0 | 52 | 109 | 57 |
| `components/leads` | 68 | 69 | 139 | 114 |
| `components/shop` | 0 | 0 | 0 | 96 |
| `components/production-cost` | 0 | 0 | 4 | 96 |
| `components/relation` | 8 | 9 | 15 | 33 |
| `components/parcels` | 0 | 0 | 15 | 50 |
| other `components/` | 61 | 62 | 105 | 80 |
| `app/` | 66 | 67 | 137 | 449 |
| **Total** | **210** | **268** | **560** | **993** |

Arbitrary text by value: `text-[10px]` 102, `text-[11px]` 87, `text-[0.8125rem]` 39,
`text-[9px]` 21, `text-[0.9375rem]` 8, `text-[0.6875rem]` 5, others 6.

Worst files, tiny text: `leads/lead-detail-sections.tsx` 17,
`app/[lang]/finance/accounting/production-costs/page.tsx` 16,
`app/[lang]/maintenance/notifications-manager/page-client.tsx` 11,
`chromafind/color-match-board.tsx` 10, `leads/lead-form.tsx` 8, `leads/dashboard/daily-briefing.tsx` 8,
`intelligent-search/intelligent-search-dialog.tsx` 8.

Worst files, literal sizes: `app/[lang]/finance/accounting/production-costs/page.tsx` 30,
`leads/settings/leads-settings-dialog.tsx` 23, `leads/lead-detail-sections.tsx` 19,
`echelon/panel/detail-panel.tsx` 18, `maintenance/notifications-manager/page-client.tsx` 16,
`intelligent-search/intelligent-search-dialog.tsx` 14.

Raw colour:

- Tailwind palette utilities (`bg-slate-*`, `text-red-500`): 0. The checker holds ban 2.
- Hex or `rgb()` literals: 6 lines in 4 files, each with a `design-ok`: `app/[lang]/layout.tsx:48,50`
  (theme colour for the browser), `parcels/parcel-map.tsx:117` (map fallback),
  `ss-activewear/ss-detail-dialog.tsx:260` (white photo stage), `chromafind/color-match-board.tsx:34,73`
  (computed swatch contrast). Plus one selector inside the unused `ui/chart.tsx:74`.
- `text-white` or `bg-white`: 3. `leads/discovery-map.tsx:628,630` (map marker icons) have no
  `design-ok`; `ss-activewear/ss-card.tsx:54` has one.

Against `../2026-12-ops-reskin/consumers.md` (same commit, same day):

| Area | Its "hardcoded sizes" | Same count today (any `[...]` on a size utility) | Of which literal |
|---|---:|---:|---:|
| `app/` | 479 | 495 | 137 |
| echelon | 478 | 500 | 109 |
| leads | 287 | 286 | 139 |
| shop | 241 | 245 | 0 |
| `ui` | 191 | 209 | 36 |
| production-cost | 97 | 101 | 4 |
| relation | 82 | 83 | 15 |
| parcels | 64 | 65 | 15 |

- Its "hardcoded sizes" counted `h-[var(--control-height)]` and the like. In SHOP, 296 of 300
  arbitrary values are tokens. So the number of sizes a token change will not reach is the last
  column, not the first: about 560 in all, not about 1,900.
- Its small-text column (`text-xs` plus sub-12px) still holds within 5: echelon 62, leads 182 (it
  said 177), shop 96, `ui` 25, production-cost 96, relation 41, parcels 50, `app/` 515 (it said 511).

## 5. The 15 components GlobalVision most needs from the system

Ranked by how many places rebuild it, how much code it costs, and how central it is to Linear and
GitHub style tracking.

| # | Component | Evidence | What the system should own |
|---:|---|---|---|
| 1 | **DataTable** | 6 implementations (2.1); 25 files import `ui/table`; leads table 877 lines in 4 files; relation 643; 0 `aria-sort` | sort header with `aria-sort`, sticky header and first column, density from the profile, selection, column visibility, empty and loading rows, row open without `onClick` on the row |
| 2 | **Peek / side panel** | 9 record containers in 4 models (2.2); ECHELON's panel 747 lines; parcel dialog 1,521 | the ECHELON behaviour as a shell part: column, sheet, full screen by width; focus return; Back closes on a phone |
| 3 | **Combobox** | 9 hand-built + `suggest-combobox` (228 lines, 6 users) (2.7); `docs/platform/design.md:78-79` | single and multi, creatable, async, the trigger ringed as a field, `role="combobox"` always |
| 4 | **Card, A style** | 149 `<Card>` in 65 files, 71 overridden (21 restate `border-border`, 7 dashed); about 103 hand-built bordered boxes in about 60 files | no border and no header band, one tone step off the surface; a quiet section variant to replace the hand-built boxes |
| 5 | **Menu (action menu)** | 24 `DropdownMenu` in 22 files from stock shadcn; 10 files with a More trigger; ECHELON's 7 menus and 3 portalled submenus (2.6) | the menu in the registry, a row More pattern, submenus, and overlays that keep the scenario |
| 6 | **Filter bar and view switch** | 8 bars, 4 persistence models (2.4); `ToggleGroup` in 10 files, `Tabs` in 16 | search, facet selects, applied-filter chips, clear, view switch, state in the URL by default |
| 7 | **Toast with undo** | 42 files, 180 `sonner` calls; ECHELON's `undo-toast.tsx` 149 lines with its own timer and modal twin (2.12) | a toast in the registry with tones, pending, Undo with a timer, and an inline fallback inside a modal |
| 8 | **List row family** | ECHELON rebuilt `TaskRow`, marks, `RowGroup`, `QuestionCard` (twice), `CaptureField`, `AllClear` from the showcase: about 970 lines (section 3) | promote the D-65 showcase parts to the registry, scoped to `data-scenario="task"` |
| 9 | **Property list** | 13 hand-made `<dl>`, 9 layouts (2.3); `@udesign/description-list` not installed | a dense operations variant of `DescriptionList` with editable values, at 13px |
| 10 | **Inline edit** | 6 models (2.10); `committed-input` in 14 files; ECHELON status and horizon cells | one commit model (Enter or blur, pending on the field, undo window), plus cell editors for select and status |
| 11 | **Date and time picker** | 2 date pickers storing different shapes, a time picker, 1 native date input (2.11) | one `DatePicker` that takes a plain day or a zoned instant, presets (today, next week, snooze), `TimePicker` |
| 12 | **Activity feed** | 7 implementations (2.9) | timeline item (who, what changed, when with `<time>`), day groups, inline comment slot |
| 13 | **Command palette** | `intelligent-search-dialog.tsx` 519 lines on `motion/react`; ECHELON's `C` and undo shortcuts; 6 hand-styled `<kbd>` (2.7) | Cmd+K palette over `command`, a shortcut registry, and a `Kbd` part |
| 14 | **Navigation rail** | stock shadcn `sidebar.tsx` 748 lines inside `AppShellSidebar`; ECHELON's second rail, phone bar and list switcher, 357 lines (section 3) | the sidebar and a second-level rail as registry parts of `AppShell` |
| 15 | **Board / grouped view** | 3 boards sharing nothing (2.8) | grouped lists and stage columns with headers and counts; drag later, if ever |

Also needed, not a component: a 13px text role. ECHELON wrote `text-[0.8125rem]` 39 times, and the
rest of the app wrote 210 sub-12px sizes; Clear Ledger's density will need a small-text role that is
not 12px `text-xs`.

## Not finished, or not verified

- The 20 shadcn files were classified by structure and history, not diffed against upstream shadcn.
  `bubble.tsx`, `attachment.tsx` and `minimal-tiptap-editor.tsx` may come from third-party
  registries; not verified.
- Counts are single-line regex counts; multi-line JSX is missed. The hand-built card count is the
  roughest of them.
- Not every feature file was read. Section 2 lists what the searches found; a pattern drawn without
  the words searched for (filter, sort, detail, timeline, edit) would be missed.
- Nothing was checked in a browser.
