# Wave 4 plan: v4.3.0, "Records"

Status: proposal, plan only. Written 2026-12-14 for ECH-527 by the planner, from `roadmap.md`
(sections 2.2, 2.3 specs 8, 9, 13, 18, 19, 20, 22 and 25, 3, 4.3, 5, 6 and 7), the research in this
folder (`consumers-globalvision.md`, `consumers-other.md`, `globalvision-migration-plan.md`,
`foundations.md`, `workbench.md`), the wave 1 to 3 plans and approval lists,
`owner-answers-2026-12-13.md`, `docs/v2/DECISIONS.md` rounds 27 to 29, and the code on
`feat/v4-waves` at `348d4ca` plus wave 3 slice 5, which was still being built in the working tree
(its parts are read from `wave-3-plan.md`, round 29 and the unfinished `wave-3-approval.md`).
GlobalVision (`components/ui/button.tsx`, `card.tsx`, `time-picker.tsx`) and Boutique
(`.worktrees/ds-v4`) were read, not changed. Nothing in it is approved. Nothing is released,
versioned, tagged, committed or pushed. Each visible change is shown to Kaleb in the browser, both
themes and 375px, before any `D-nn` becomes `APPROVED` (roadmap 4.3, AGENTS.md "Changing this
repository").

How the numbers were taken:

- Packages: `npm view` on 2026-12-14. `react-day-picker` 10.0.3 (2026-12-13; brings `date-fns`
  ^4.1.0 and `@date-fns/tz` ^1.5.0; peer React >=16.8). `@daypicker/react` 10.0.3 is only a wrapper
  that depends on it. GlobalVision has `react-day-picker` ^9.13.0 in 6 files.
- Bundle size: `foundations.md` section 3 measured react-day-picker 9.13 with date-fns at 19.8 KB
  gzip. Slice 1 measures 10.0.3 again with D-76's method.
- Pixel values: from the roadmap's specs and today's tokens, not measured. Builders measure with the
  workbench's `measure=1` and the page tests.
- Sizes: **S** under 30 minutes, **M** 30 to 90, **L** more than 90.
- "Kaleb" quotes his words. "Lead's reading" is the workflow lead's interpretation. "Planner's
  reading" is this plan's own; each is listed again in section 10.

---

## 0. The answers this wave builds

| Topic | Kaleb | What wave 4 builds |
|---|---|---|
| Labels | "E. Show less (Recommended)" | The peek is the home of what left the row: code, client, methods and quantity sit in its dense list. |
| Show less, GlobalVision Q6 | "Show less is not a requirement but an incentive so yes most of the time side panel. but no data is lost just as you said" | D-107: a strong default, not a hard rule; what leaves a row stays one press away (peek or record). |
| Rows (Q2) | "Title opens, controls work (Recommended)" | A row click opens the peek; J and K move it; the in-row pickers still work in place. |
| Undo (Q3) | "Apply now, 8s Annuler toast (Recommended)" | Every in-place edit and pick applies at once with `toast.undo`; deletes, invoices and money confirm first. |
| Cards, row lines | "No border ever, tone in content (Recommended)"; "Lists none, tables light (Recommended)" | The peek, the property sidebar and the timeline are not cards: a 1px seam, no box, no row lines. |
| Controls | "32 everywhere on a mouse (Recommended)" | Property values, date and time triggers, peek header buttons: 32 on a mouse from 768, 44 on touch and below. |
| Density, GlobalVision Q2 | App-wide Appearance setting; "Yes, ECHELON follows it" | D-108: task rows follow the density too (44, 36 compact), overturning the migration plan's pick (a) and D-65 rule 11. |
| Time field, GlobalVision Q7 | "Design system adds a time field (Recommended)" | `TimeField` beside `DatePicker`. |
| GlobalVision Q8 | "Yes, before the release (Recommended)" | Button icon sizing and `CardDescription` as a `<div>` in the registry. |
| Boutique Q8 | "Design system adds a wrapping size" | Button `wrap`: a label may take two lines. |
| GlobalVision Q9 | "per project bans need to be revised. The design system has more authority so yes for this" | D-106, part 1: a product rule that conflicts with an approved design system rule is revised to match. |
| GlobalVision Q3 | "This is deviation and is accepted because the design system cannot cover it all but it needs to be contained. and clearly show if we can find a way to implement it to the design system then good but each tool might have their own quirks" | D-106, part 2: a tool may keep a small, contained, clearly marked deviation; it moves into the design system when it can. |
| Static product page | "Build it in wave 4 (Recommended)" | `showcase/static-product.html`, from static parts only. |
| Shop Floor | "operations keep regular density but its for mobile so take that in context" | Its notes: `ud-list-detail`, dense facts, 44 touch sizes. Rebuilt later by Kaleb's main account. |
| Release | "v3.10.0 before v4.0.0 is fine. Releasing itself still waits for my go-ahead." | Nothing is released; v4.3.0 is a minor on top of the unreleased v4.2.0. |

Waves 0 to 2 were approved in the browser ("Approuve all", "Waves 0, 1 and 2"); their records still
read `PROPOSED` until the lead writes the approvals. Wave 3 waits for its own walk-through.

---

## 1. Scope

### 1.1 In wave 4 (roadmap section 5, row 4)

- Peek (spec 9). Record page, property sidebar, dense property list, the edit model (spec 13).
  DatePicker, due status, relative time (spec 18). Timeline (spec 19). `AppShellHeader` and
  Breadcrumbs (spec 20). The 24px avatar (spec 25).
- Static: the list-and-detail layout (`ud-list-detail`) and the dense `ud-description-list`.
- Records: the peek amends D-20 and D-40; the dense list amends D-57; `AppShellHeader` is a new D
  beside D-52; the due status takes D-65's overdue tone system-wide; the 24px size amends D-64.

### 1.2 Moved in

- The sidebar rail (W1-12, wave 1's cut line; `--sidebar-rail-width` has no reader).
- `Steps` and `Disclosure` in React (W3-37, Δ-155, under D-95).
- `showcase/static-product.html` (W2-34, Δ-116).
- `TimeField` (GlobalVision Q7). Button icon sizing and `CardDescription` (GlobalVision Q8). Button
  `wrap` (Boutique Q8). The owner rules of 2026-12-13 (GlobalVision Q2, Q3, Q6, Q9).
- Wave 2's "Later" list, none of it built in wave 3: the showcase body on `--font-display`; ListRow's
  Shift+F10 focusing the menu, not its first item (and marking the row while its menu is open); the
  "Responsive collection" and "Tooltip surface" gaps and the tinted client label on Dashboard and
  Analytics; toasts with Undo moving into an opened ConfirmDialog's slot.

### 1.3 Not in wave 4

- Presence, Board, the edit grid (wave 5). Redo keys (W3-36). `showcase/static-admin.html` and the
  W3-38 Python helpers. ListRows' virtual mode (W3-15) and the sticky group heading in a virtual
  table. "More (n)" for saved views. A typed filter field.
- A static twin for `AppShellHeader` (roadmap row 20: "Later"), DatePicker, TimeField and the edit
  model (they need script; static pages use a native `<input type="date">` or `type="time"` in
  `ud-input`, a MIRROR reason).
- The wave 2 open issues that need a real device (WebKit tap at 375, Firefox backdrop tap).
- Migrating GlobalVision, ECHELON, Boutique, Pages or Shop Floor: this wave writes their notes.

### 1.4 What every slice assumes

- Wave 3 is merged: `ListRows` (`highlight`, `onHighlightChange`, `onEscape`, J, K, O and Enter;
  "from the peek, only the highlight moves"), `use-selection`, `use-shortcut` (`singleKeys`, the
  key-owner guard that skips `[role=dialog]`), `view-state.ts` (`AddressAdapter`, `browserAddress`,
  `memoryAddress`), Search, underline Tabs, LinkTabs, EmptyState, Pagination, the command menu.
- Wave 2: Popover, Menu, ContextMenu, Picker (`chip`, `ghost`, `field` triggers and the phone form),
  Combobox, Drawer, ConfirmDialog, Toaster with `toast.undo`, Kbd, Tooltip shortcuts, CopyButton,
  `use-overlay` (popups carry the region's scenario and density), `dist/ud-static.js` (D-83).
- Numbering: round 30 takes D-96 to D-108 and Δ-179 to Δ-200 if round 29 still ends at D-95 and
  Δ-178 when slice 1 starts; otherwise shift every number and write the mapping as the round's
  first line.
- Words: each new part has `fr` and `en` tables, French by default, taken from the nearest `lang`
  as ListRow does. The showcase's ops pages are in English; the static product page is in fr-CA.

---

## 2. Foundations

### 2.1 Install and cost (W4-01)

`npm install -D react-day-picker@10.0.3` (devDependency, as TanStack is). The `date-picker` item
lists `react-day-picker@^10.0.3`, `date-fns@^4.1.0` (the `fr-CA` locale) and `@date-fns/tz@^1.5.0`
(zoned instants). Not `@daypicker/react`: GlobalVision already names `react-day-picker`, so one
package moves from 9 to 10 (planner's reading). Measure with D-76's method: a Vite library build of
an entry that renders `DayPicker` with `fr-CA` and `TZDate`, React external, gzip -9; write the
figure into D-100, Δ-179 and the "For GlobalVision" line. `scripts/test-registry.mjs`: core stays
free of `react-day-picker`, `date-fns` and `@date-fns/tz`.

### 2.2 Shared logic in plain modules

No React, no other item, each with its own vitest file; `scripts/test-registry.mjs` checks them as it
checks `choice-group-core.ts`.

- **`date-core.ts`** (core, slice 1). Plain days as `YYYY-MM-DD` strings, never `Date` at midnight.
  `parseDay(text, today, lang)`: fr "aujourd'hui", "demain", "après-demain", weekday names and
  abbreviations (the next one, today excluded), "lundi prochain", "19 déc.", "19 décembre", "19/12"
  (day first), ISO, "+3j", "+2s", "+1m", "dans 3 jours"; en "today", "tomorrow", "mon", "next
  monday", "Dec 19", "19 Dec", ISO, "+3d", "+2w", "in 3 days"; a date with no year takes the nearest
  occurrence (planner's reading). `formatDay` ("ven. 19 déc.", the year when it is not this year).
  Weeks start Monday (owner, GlobalVision Q3-12). `dueStatus(day, today, done)`: `none`, `soon`
  (in 1 or 2 days), `today`, `overdue`, `done`. `relativeWords(instant, now, lang)`:
  `Intl.RelativeTimeFormat(lang, { numeric: "auto" })` up to 7 days, then the date. `parseTime`,
  `formatTime` ("14 h 30", "2:30 p.m."), `timeSteps(step, min, max)`. Instants by zone with `Intl`
  only (`dayInZone`, `instantAt(day, time, zone)`), tested across the America/Toronto DST changes.
- **`peek-core.ts`** (with `peek`, slice 2). `clampPeekWidth(px, panes)`: 360 to 720, never leaving
  the list under 22rem. Width storage (`ud-peek-width` in `localStorage`, or none). `peekAddress
  (adapter, param)`: open pushes a history entry, a step replaces it, close goes back when the entry
  is the peek's own and replaces otherwise; subscribers see Back. Tested on `memoryAddress`.
- **`edit-core.ts`** (with `editable-text`, slice 4). The states (idle, editing, pending), the key
  map (`editKey(event, multiline)`: Enter, Ctrl or Cmd+Enter, Escape, Tab), `unchanged`, and what a
  refusal restores.

### 2.3 What earlier waves give wave 4

| Part | From | Wave 4 uses it for |
|---|---|---|
| `ListRows` highlight, `onEscape`, O and Enter | wave 3 | the peek follows the highlight; Escape order |
| `view-state.ts` adapters | wave 3 | `?item=` and Back |
| `use-shortcut` | wave 3 | Ctrl or Cmd+\ for the rail; the docked peek is not a dialog, so J and K pass |
| Search, underline Tabs | wave 3 | the property search past 12; the record's view tabs |
| Picker, Popover, Drawer, Combobox | wave 2 | hot properties, DatePicker's popup and phone form, the peek's phone form, TimeField |
| `toast.undo`, ConfirmDialog, Menu, CopyButton, Kbd, Tooltip | wave 2 | the edit model, the "•••" menus, copy link, key hints |
| AppShell work panel, NavItem, StatusBadge B, `--peek-width`, `--content-max`, `--sidebar-rail-width` | wave 1 | the peek column, the record column, the rail, due words |
| Avatar with a ref | wave 0 | the 24px size |
| `ud-dialog`, `ud-sheet`, toast, `ud-choice-group`, `ud-copy`, `ud-product-tile`, `ud-gallery.js`, `ud-steps`, `ud-disclosure` | waves 1 to 3 | the static product page |

---

## 3. Specs

### 3.1 Peek (spec 9, D-96, Δ-183 to Δ-187)

`registry/new-york/ui/peek.tsx` (`Peek`, `PeekTitle`, `PeekBody`, `PeekSection`, `usePeek`) and
`peek-core.ts`; not in core (its phone form is the Base UI Drawer). It renders as the last child of
`AppShellPanes`, which gives it an `auto` column and a containing block (slice 1, W4-04); the peek
sizes itself from `--peek-width` or the stored width.

| Width | Mode | Shape |
|---|---|---|
| from 1024 | docked | its own column, a 1px `--border` seam, no shadow, scrolls alone, header sticky, resizable |
| 768 to 1023 | floating | over the list's right side at the same width, `--surface-raised`, `--shadow-3`, `--overlay-border`; no backdrop; not modal |
| under 768 | drawer | the Drawer at full height (`size="full"`, Δ-186): the top safe area left free, the handle, swipe down closes; modal |

The middle mode departs from spec 9's right Sheet: a Sheet is modal, and J and K must keep moving
the list behind it (planner's reading, Δ-183).

- **Header, 44:** the position ("3 sur 41 · Commandes ouvertes"), Previous and Next (ghost
  IconButtons, tooltips K and J), Open the page, Copy link (CopyButton, icon), a `more` slot ("•••"),
  Close (tooltip Esc). **Body:** `PeekTitle` (the code in mono, then the title, h2 16/600), hot
  properties as ghost Pickers, the description, facts in a dense DescriptionList, activity (a
  condensed Timeline from slice 5). Its own accent budget, at most one.
- **Width:** the token's formula by default; drag the left edge from 360 to 720 (docked only, fine
  pointers); kept per person in `localStorage`, or `width` and `onWidthChange` for a product that
  stores it.
- **Open:** a click on a row, Enter or O on the highlighted row. Space keeps ticking (D-88). Enter on
  the row the peek already shows, or Open the page, opens the full record (Δ-185, planner's reading).
- **Focus:** a click moves the focus to the peek's title (`tabindex="-1"`); Enter or O leaves it on
  the row and says "Aperçu : <titre>" politely. Tab goes from the list into the peek (DOM order).
- **Keys:** J, K and the arrows, from the list or from inside the docked or floating peek (outside
  fields), move the highlight and the peek follows with no motion; the position updates in a polite
  live region. Escape: an open popup first, then the peek closes and the focus returns to the row's
  title, then the ticks clear (ListRows `onEscape`).
- **Address (Δ-184):** `?item=<id>`; a deep link opens it on load; Back closes it at every width. A
  row that leaves the list moves the peek with the highlight, or closes it when the list is empty.
- **Motion:** in on `standard` (16px and opacity), out on `fast`, a step swaps with none; reduced
  motion keeps opacity only.
- **ARIA:** docked and floating, `<aside aria-labelledby={titleId} data-slot="peek" data-mode>`,
  never `role="dialog"` (so `use-shortcut`'s key-owner guard lets J and K through); the drawer is
  Base UI's dialog, labelled by the title, its first focus the title, the focus back on the row when
  it closes. The resize handle: `role="separator"`, `aria-orientation="vertical"`,
  `aria-label="Largeur de l'aperçu"`, `aria-valuemin="360"`, `aria-valuemax="720"`, `aria-valuenow`;
  a Tab stop; ArrowLeft widens and ArrowRight narrows by 16 (Shift by 64), Home 360, End 720, Enter
  or a double click goes back to the default.
- **D-40:** a panel that is not modal always shows its Close.
- **Static twin:** `ud-list-detail` (3.12).

### 3.2 Record page and property list (spec 13, D-97, Δ-194)

- **`record-layout.tsx`** (core): `RecordLayout`, `RecordMain`, `RecordSidebar`. From 1024 a main
  column (at most `--content-max`) beside a sidebar of `--record-side-width` (new, 18.5rem = 296;
  280 to 320), sticky in the pane, met on a 1px `--border` rule, no card. Under 1024 the sidebar
  becomes a `Disclosure` "Détails" after the header: open from 768 to 1023, closed under 768
  (planner's reading). Hot properties sit as chips under the title; activity in underline tabs.
- **`property-list.tsx`** (core): `PropertyList`, `PropertyGroup` (a heading, foldable through
  `Disclosure`), `Property`, `PropertyFoot`. A `<dl>`: each label 12/16 muted over its value; the
  value is the child control, a full-width `ghost` trigger 32 (44 on touch and under 768), text
  14/20. An empty value names its action ("Ajouter une échéance"), never a dash. `readOnly="<reason>"`:
  plain text, no hover, a lock (a 24px ghost button, 44 hit on touch, `aria-label="Pourquoi
  verrouillé"`) whose Tooltip says the reason. Past 12 properties a Search field filters by label
  ("Aucune propriété ne correspond"). The foot: "Créée il y a 3 jours par Jules · Modifiée hier"
  (RelativeTime, focusable). A value's trigger is named by its label and value
  (`aria-labelledby="<dt> <trigger>"`).
- **Static twin:** `ud-record`, `ud-record-main`, `ud-record-side` (CSS only; under 1024 the side
  stacks after the main header, open, with no fold, planner's reading).

### 3.3 The edit model (spec 13, D-97)

- Pickers (status, owner, due) apply on pick and close; the page applies with `toast.undo(label,
  revert)`, 8s, Ctrl or Cmd+Z after the toast closed. Deletes, invoices and money confirm first.
- **`editable-text.tsx`** (not in core: it fires toasts): the value shows as a button drawn as its
  text (inside the `h1` for a title), the ghost hover tone. A click, Enter or F2 edits: an Input
  (Textarea when `multiline`) in the same type size, its text selected. Enter saves (multiline:
  Ctrl or Cmd+Enter; Enter is a new line) and the focus returns to the value; Tab saves on blur and
  moves on; Escape restores and returns the focus. An unchanged value saves nothing. An empty
  `required` value stays in edit with `aria-invalid` and the message under it; blur keeps the text.
- `onCommit(next, previous)` may return a promise: the new value shows at once with a Spinner and
  `aria-busy` until it settles (ban 15). A refusal restores the old value and calls `toast.error`
  with the reason; the focus goes to the value. With `undo={{ label }}` a success fires
  `toast.undo(label(next), () => onCommit(previous, next))`.
- **ARIA:** the value button is named by the property's label and the value; a hidden hint ("Entrée
  pour modifier") through `aria-describedby`; the input is labelled by the label.
- **Static twin:** none (MIRROR reason: editing needs script).

### 3.4 Dense DescriptionList (D-98, amends D-57)

`DescriptionList variant="dense"` (`data-variant="dense"`): labels 12/16 muted, values 14/20 in ink,
8px row gap, 12px column gap, no 72ch cap; in a container under 20rem the label stacks over its
value. The presentation list (D-57) is unchanged and stays the default. Static:
`ud-description-list ud-description-list-dense`.

### 3.5 DatePicker (spec 18, D-100, Δ-190)

`date-picker.tsx`, on react-day-picker 10, the wave 2 Popover and `date-core`; not in core.

- **Value:** `kind="day"` stores `YYYY-MM-DD` or null; `kind="instant"` stores an ISO instant and
  takes `timeZone` (IANA); a new instant takes `defaultTime` ("09:00") and a changed day keeps its
  time. `min`, `max`, `disabled(day)`, `required`.
- **Trigger:** `chip` (rows), `ghost` (the sidebar, full width), `field` (forms), from the Picker's
  classes (Picker exports them). It shows "ven. 19 déc." or "Demain"; with `due`, the DueDate words
  ("En retard · ven. 12 déc."); empty, "Ajouter une échéance".
- **Popup, 280 wide:** a text field first, its parsed date on a live line under it ("vendredi 19
  décembre 2026" or "Date non reconnue"); presets Aujourd'hui, Demain, Lundi prochain, Dans 1
  semaine; the month grid (Monday first, cells 32, 44 on touch; today ringed and bold; the chosen
  day in the selected role, never the accent; days out of range disabled); "Effacer" at the foot
  unless `required`.
- **Keys:** in the field, Enter takes the parsed date and closes (a bad one stays open), ArrowDown
  moves into the grid. In the grid: Left and Right by day, Up and Down by week (the grid's own,
  as the APG date picker; read as spec 18's "Shift+arrows by week"), Page Up and Page Down by month
  (Shift for a year), Home and End to the week's ends, Enter or Space picks and closes. Escape
  closes from anywhere; the focus returns to the trigger. Tab: field, presets, month buttons, the
  grid (one stop), Effacer.
- **Under 768:** the Picker's phone form, a bottom Drawer with the same parts and 44 cells; the
  focus goes to the grid's day, not the field, so the keyboard does not cover it (planner's reading).
- **ARIA:** the trigger `aria-haspopup="dialog"`, `aria-expanded`; the popup a dialog labelled
  "Choisir une échéance"; the field `aria-describedby` the live line; react-day-picker's grid roles,
  French labels from the words table.

### 3.6 TimeField (D-100, Δ-191)

`time-field.tsx`, on Base UI Autocomplete (as the wave 3 command menu: free text with suggestions);
not in core. A typed field that reads "14:30", "14h30", "14 h 30", "1430", "14", "2:30 pm", shown
as "14 h 30" (fr) or "2:30 p.m." (en). ArrowDown or a click opens a listbox of steps (`step`, 15
minutes by default, within `min` and `max`) scrolled to the nearest; Enter picks the highlighted
step or the typed time; Escape restores; blur commits a valid time, or keeps the text with
`aria-invalid` and "Heure non reconnue". Value `"HH:mm"` or null; `seconds` writes `"HH:mm:00"`
(GlobalVision's shape). Triggers `field` (default) and `ghost`. Under 768 the list opens as the
Autocomplete's popup, no drawer. GlobalVision's `time-picker.tsx` (two scroll columns) is replaced,
not copied (planner's reading).

### 3.7 DueDate and RelativeTime (spec 18, D-99)

- **`due-date.tsx`** (core): `<DueDate value="2026-12-19" done={false} form="row" | "full" />`, a
  `<time dateTime>`. Row form: neutral, the short date in muted ("ven. 19 déc."); `soon`, "Bientôt";
  `today`, "Aujourd'hui"; `overdue`, "En retard". Full form adds the date ("En retard · ven. 12
  déc."). Icon and word always (ban 11): calendar, clock for soon and today, Badge B's warning icon
  for overdue. Tone: overdue takes `warning` (D-65) system-wide; soon and today stay in ink
  (planner's reading). Done drops the status and keeps the date in muted. The accessible text always
  holds the full date ("Échéance : vendredi 12 décembre 2026, en retard").
- **`relative-time.tsx`** (core): `<time dateTime title>` with `relativeWords`, tabular figures, one
  shared minute tick while mounted. The full date and time sit in `title` and in the accessible
  text; `focusable` adds a Tab stop and a Tooltip, for places where the time is the only date shown
  (the record's foot), not in feeds (planner's reading).
- **Static:** the generator writes the words; the due mark is `ud-badge` with Badge B's icon (no new
  class); the time is a `<time>` with `title`.

### 3.8 Timeline (spec 19, D-101)

`timeline.tsx` (not in core): `Timeline`, `TimelineDay`, `TimelineItem`, `TimelineHidden`,
`TimelineComment`. Each day is an `<h3>` ("Aujourd'hui", "Vendredi 12 décembre") over an `<ol>`; an
event is an `<li>`: a 2px `--border` line behind a 32px round badge (16 when `condensed`) holding the
icon in its tone (`aria-hidden`), then who, what changed and RelativeTime at 14/20, then an actions
slot. The words carry the meaning (ban 11). `TimelineHidden`: "4 événements masqués", a button with
`aria-expanded` that shows them and moves the focus to the first. `TimelineComment`: the slot for a
comment box. In a container under 28rem the actions drop under the text. Static: `ud-timeline` (CSS
only; roadmap row 19 says none, planner's reading: the markup is a list with no behaviour).

### 3.9 AppShellHeader and Breadcrumbs (spec 20, D-102)

- **`breadcrumbs.tsx`** (core): `items: { label, href?, menu? }[]` and `renderLink` (the product's
  router link, ban 17). `<nav aria-label="Fil d'Ariane"><ol>`: ancestors as muted links, the current
  page as `<span aria-current="page">` in ink, separators drawn in CSS with empty alternative text
  (`content: "/" / ""`). A crumb with `menu` adds a chevron button (`aria-haspopup="menu"`,
  `aria-label="Autres vues : Commandes"`) that opens the product's Menu. Under 768 only the parent
  shows, as "← Commandes" with a 44 hit area. Static: `ud-breadcrumbs`, the same markup and the
  same phone rule, CSS only.
- **`AppShellHeader`** (in `app-shell.tsx`, core), a name of its own beside D-52's `PageHeader`: one
  44 row (the toolbar's height and rim) with `breadcrumbs`, then `actions` (copy link, "•••", the
  page's one accent). A record page adds `title` (h1 20/600, editable through EditableText), a
  `status` icon before it, a trailing `badge`, an optional `description`, and `tabs` (underline
  Tabs or LinkTabs) that replace the bottom rule. Under 768: the parent link, the title, and the
  actions folded into "•••" (the product lists them in its Menu under `md:hidden`); the accent moves
  under the title at full width (planner's reading).

### 3.10 The sidebar rail (spec 8, D-103)

`AppShell sidebar="full" | "rail" | "auto"` (`data-sidebar`); `full` stays the default, so no
consumer changes width. Rail: `--sidebar-rail-width` (4rem); NavItem labels visually hidden, each
item with a Tooltip on the right (label and count); counters hidden from sight, kept in the name;
NavGroup headings hidden, groups open, 8px apart; the logo shows its mark. `auto` folds at 880px or
less (Linear). A toggle (ghost IconButton "Réduire le menu" or "Agrandir le menu", `aria-expanded`,
`aria-controls` the sidebar) and Ctrl or Cmd+\ through `use-shortcut`; `useSidebarMode()` keeps the
choice per person (`ud-sidebar`). No motion on the fold. Under 768 nothing changes (the nav opens in
a Sheet, D-36). Static: `ud-app-shell[data-sidebar="rail"]`, labels hidden, each item's `title`
as its tooltip, no script.

### 3.11 Avatar, Button, Card

- **Avatar `size="sm"`** (D-104, amends D-64): 24px, 11/12 type, the rows' size; `ud-avatar-sm`.
- **Button `wrap`** (D-105, Boutique Q8): with any text size, the height becomes a minimum, the label
  may take two lines (`whitespace-normal`, `text-wrap: balance`, 6px block padding, centred).
  `data-wrap`; static `ud-btn-wrap`. Planner's reading: a prop, not a size, because Boutique wraps
  both `compact` and `default` labels. Icon buttons ignore it.
- **Button icons** (D-105, GlobalVision Q8): `shrink-0`, and `[&_svg]:pointer-events-none
  [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`, as GlobalVision's copy has; the static
  `ud-btn svg` gets the same 16px default.
- **`CardDescription`** is a `<div>` (`HTMLDivElement` ref), since products put blocks in it
  (GlobalVision has 40 files on its local `<div>`). Static `ud-card-description` on any element.

### 3.12 Steps and Disclosure in React (D-95, Δ-195)

`steps.tsx` and `disclosure.tsx` (core), the twins of `ud-steps` and `ud-disclosure` with the same
markup: Steps an `<ol>` with `aria-current="step"`, done and current marks with words; Disclosure a
native `<details>` and `<summary>` (no script, as the static twin), `open` and `onOpenChange` mapped
to the `toggle` event. They leave `STATIC_PATTERNS` and `STATIC_ONLY` for MIRROR and
`PAGES_BY_BUILDER`.

### 3.13 Static twins (within D-83, no new script module)

| Class | Pattern |
|---|---|
| `ud-list-detail` | `.ud-list-detail-list` beside `.ud-list-detail-panel` (an `<aside>`, sticky, `--peek-width`, 1px seam) from 1024; stacked under it. The open item comes from the server (`?item=`) or, on a plain file, from `:target`: each panel is an `<article id>`, the targeted one shows, else the first. The open row carries `aria-current="true"`. |
| `ud-description-list-dense` | 3.4 |
| `ud-avatar-sm` | 3.11 |
| `ud-btn-wrap` | 3.11 |
| `ud-breadcrumbs` | 3.9 |
| `ud-record` | 3.2 |
| `ud-timeline` | 3.8 |
| `ud-app-shell[data-sidebar="rail"]` | 3.10 |

Each goes into `tests/component-css.test.mjs` (MIRROR) and `examples/static-catalog.html`; a class
that draws a press joins `PRESSED_CLASSES`.

### 3.14 The static product page (Δ-193, closes Δ-116)

`showcase/static-product.html`, fr-CA, presentation profile, loading only `/dist/tokens.css`,
`/dist/ud-static.js` and `/dist/ud-gallery.js` as UDesign Pages would. A copy of a generated product
page (`generate_selection.py`'s structure) on shipped parts: `ud-page-header` with `ud-lockup`,
`ud-breadcrumbs`, the gallery, colour as a swatch `ud-choice-group`, size as a button
`ud-choice-group`, specifications in the presentation `ud-description-list` (D-57), the size table
in `ud-table`, related products as `ud-product-tile`s, a size guide in `ud-dialog`, filters for the
related products in a `ud-sheet` at 375, `ud-copy` for the link, an undo toast ("Retiré de la
sélection", Annuler), `ud-contact-footer`. No page script beyond `ud-static.js` and the gallery.
Test: `tests/e2e/static-product.spec.ts` (axe in both themes, fits at 375 with no sideways scroll,
the gallery and choice keys, the dialog and sheet focus, the toast's Annuler, Chromium, Firefox and
WebKit as `static-batch2.ts` does).

### 3.15 Owner rules (D-106 to D-108)

- **D-106, authority and contained deviations** (DESIGN.md new short section "Authority", AGENTS.md
  "Changing this repository"): where a product's own rule conflicts with an approved design system
  rule, the product's rule is revised to match (Kaleb, Q9). A tool may keep a small deviation for
  its own quirks when it is contained (one file or one class), marked at the spot with a
  `DS-GAP: <what> (<why>)` comment and listed in the product's docs; whenever the design system can
  cover it, it moves in (Kaleb, Q3). The mark is GlobalVision's existing `DS-GAP` (lead's reading).
- **D-107, show less is a strong default** (DESIGN.md "Visual conviction" and "Labels on a row",
  amends D-75): a row shows less most of the time; what leaves it stays one press away, in the peek
  or the record; no field is dropped (Kaleb, Q6).
- **D-108, task rows follow the density** (DESIGN.md task rule 11, amends D-65 and D-69's line):
  `--task-row-height` is 44, 36 under `data-density="compact"`; touch keeps 44 hit areas (ban 20).
  The plan's pick (a) is overturned (Kaleb, Q2).

---

## 4. Where each part shows

Workbench pages (`?component=<name>&quadrants=1`: variants, sizes, every state, both profiles, both
themes, the surfaces, the static row under each React row or a reason):

| New page | Slice | | Extended page | Slice |
|---|---|---|---|---|
| `due-date`, `relative-time` | 1 | | `button` (wrap, icon sizing), `card` (block description) | 1 |
| `peek` (docked, floating, drawer, resize, every header state) | 2 | | `drawer` (full), `description-list` (dense), `avatar` (sm), `context-menu` (Shift+F10) | 2 |
| `date-picker` (open, each trigger, min and max, instant), `time-field`, `breadcrumbs`, `app-shell-header` | 3 | | | |
| `editable-text` (idle, editing, pending, refused, invalid), `property-list` (empty, read-only, search, foot), `record-layout`, `timeline` | 4 | | `steps`, `disclosure` (React rows join the static ones) | 4 |
| | | | `app-shell`, `nav-item` (rail), `tooltip` (chart surface), `responsive-collection` | 5 |

Ops screens:

| Page | What shows | Slice |
|---|---|---|
| `ops-queue` | the registry Peek docked beside the rows (a row click opens it, J and K move it, Escape closes it, `?item=`, Back); floating at 1000; a full-height drawer at 375; DueDate on rows and in the peek; 24px avatars; code, client, methods and quantity in the peek's dense list; Shift+F10 on a row | 2 |
| `ops-record` | RecordLayout with the property sidebar; the title and next step edited in place with the Annuler toast; status and owner picked in place; a refused change; a read-only lock; the Timeline in Activity; created and updated; at 375 "Détails" folded | 4 |
| `ops-floor` | the job's steps as `Steps` | 4 |
| `ops-record`, `ops-queue` | `AppShellHeader` with breadcrumbs ("Production / Job queue / J-2431"); the DatePicker in the due property, open; TimeField for the pickup time; the condensed Timeline in the peek; the rail by its toggle and Ctrl+\; at 375 "← Job queue" | 5 |
| `task` | Density Compact gives 36px task rows | 1 |
| `static-product.html`, `examples/static-catalog.html` | the static parts | 3, each slice |

At 375 every screen fits with no sideways scroll: the peek is a full-height drawer, the property
list stacks in "Détails", the header shows the parent link, the date grid's cells are 44.

---

## 5. Items

Each item: size; files; the record; the test; where Kaleb sees it. Each new registry item adds its
`registry.json` entry, workbench spec, coverage entry (`PAGES_BY_BUILDER`, "wave 4 slice N"), MIRROR
line, and DESIGN.md and README.md lines; core membership as section 3 says, asserted in
`scripts/test-registry.mjs`.

### Slice 1 (first): dependency, records, dates core, shared fixes

- **W4-01 · Install react-day-picker 10.0.3; the cost.** S. 2.1. `package.json`,
  `package-lock.json`, `scripts/test-registry.mjs`. Record: Δ-179, D-100 (figure). Test:
  test-registry; `npm run test:registry-install`.
- **W4-02 · Records skeleton and anchors.** M. Section 6. `docs/v2/DECISIONS.md` (round 30: every D
  and Δ heading with its Kaleb quote, `PROPOSED`, its body "filled by slice N"), `CHANGELOG.md`
  (`## Unreleased: v4.3.0` above v4.2.0, the six headings, a `<!-- w4 slice N -->` marker under
  each). Anchor comments per slice in `css/components.css`, `tests/component-css.test.mjs` (MIRROR),
  `tests/workbench/coverage.test.ts`, `scripts/test-registry.mjs` (the core file count becomes an
  explicit list with a block per slice), `examples/static-catalog.html`. Test: the em dash check;
  `scripts/release-utils.mjs` still parses the file.
- **W4-03 · Owner rules.** M. 3.15. DESIGN.md, AGENTS.md, `tokens/udesign.tokens.json`
  (`task.row-height`, a literal 44 today "the density setting does not reach the scenario", follows
  `--row-height`), `npm run build`. Record: D-106, D-107, D-108. Test:
  `tests/token-contract.test.mjs` (compact task row 36), `node scripts/lint-design.mjs`. Shows on:
  `?page=task` with Density Compact.
- **W4-04 · `--record-side-width`; the peek column.** S. Tokens (18.5rem, base and functional),
  `npm run build`; `app-shell.tsx`: `AppShellPanes` gives a docked `[data-slot=peek]` child an
  `auto` column after the list's `minmax(0,1fr)` and is the floating peek's containing block
  (`relative`); the peek sizes itself (W4-11). `scripts/test-registry.mjs`: `record-side-width`
  joins `SCREEN_HOOKS` ("the record page, wave 4 slice 4"). Test: test-registry; a vitest case in
  `tests/components/wave4-slice1.test.tsx`.
- **W4-05 · `date-core.ts`.** M. 2.2. `registry.json` (core). Record: Δ-180. Test:
  `tests/components/date-core.test.ts` (fr and en words, nearest year, Monday, each due status at
  the edges, relative words up to 7 days then the date, time parsing, DST in America/Toronto, bad
  input).
- **W4-06 · DueDate and RelativeTime.** M. 3.7. `due-date.tsx`, `relative-time.tsx`, their specs,
  MIRROR (`ud-badge`, and a reason for relative time); the showcase's local `DueDate`
  (`OpsQueue.tsx`, exported to `OpsRecord.tsx`) wraps the registry one with the same props (Δ-182).
  Record: D-99. Test: `tests/components/due-and-relative.test.tsx` (words, icon, tone, done, the
  accessible date, the tick, `focusable`); `tests/contrast.test.mjs` if a new pair appears. Shows
  on: `?component=due-date`, `relative-time`, `ops-queue`, `ops-record`.
- **W4-07 · Button `wrap` and icons; `CardDescription`.** M. 3.11. `button.tsx`, `card.tsx`,
  `css/components.css` (`ud-btn-wrap`, `ud-btn svg`), their specs; check read-only that no
  GlobalVision or Boutique file passes a ref to `CardDescription`. Record: D-105. Test:
  `tests/components/wave4-slice1.test.tsx` (two-line label, min height, icon default and explicit
  size, the div), MIRROR, static catalog. Shows on: `?component=button`, `card`.
- **W4-08 · The showcase body on `--font-body`.** S. `showcase/src/index.css` (headings keep
  `--font-display` by their own rules). Record: Δ-181. Test: the visual specs below.
- **Close:** `npm run build`, `npm run build:registry`, `npm test`, then `pages.spec.ts`,
  `workbench-controls.spec.ts` and `workbench.spec.ts` (shared CSS and fonts changed). Expected
  diffs, each read first: `button-matrix`; presentation baselines whose text inherits the body font;
  `ops-queue` and `ops-record` where the due mark changed; icons that had no size. Any other diff is
  a bug.

### Slice 2 (parallel): the peek and the queue

- **W4-09 · Drawer `size="full"`.** S. `drawer.tsx`, its spec. Record: Δ-186. Test:
  `tests/components/peek.test.tsx` (height, handle, swipe and Back close).
- **W4-10 · `peek-core.ts`.** S. 2.2. Record: Δ-184. Test: `tests/components/peek-core.test.ts`.
- **W4-11 · Peek.** L. 3.1. `peek.tsx`, its spec, `registry.json`, MIRROR (`ud-list-detail`); its
  width is `var(--peek-width)` or the stored one, so `peek-width` leaves `SCREEN_HOOKS`.
  Record: D-96, Δ-183, Δ-185. Test: `tests/components/peek.test.tsx` (modes by width, named aside,
  never a dialog when docked, Escape order, focus on click and on keys, position words, separator
  keys and clamp). Shows on: `?component=peek`.
- **W4-12 · `ud-list-detail`.** S. 3.13. CSS, static catalog. Record: Δ-189. Test: static catalog
  spec (`:target`, stacking at 375).
- **W4-13 · Dense DescriptionList.** S. 3.4. `description-list.tsx`, CSS, its spec,
  `tests/contrast.test.mjs` (12px muted labels on card, panel and raised). Record: D-98.
- **W4-14 · Avatar `sm`.** S. 3.11. `avatar.tsx`, CSS, its spec. Record: D-104.
- **W4-15 · The queue on the Peek.** M. `OpsQueue.tsx`, `ops-queue.css` (above the record's rules
  only), `queue-data.ts` if a field is missing. The local `JobPeek` goes; `?item=`; the showcase
  opens J-2418 from 1024 when the address names no item, and writes it (planner's reading, keeps the
  baseline's peek); rows take 24px avatars; the peek holds the dense facts. Keep every export
  `OpsRecord.tsx` imports (`DATA`, `DueDate`, `JobStatus`, `Person`, `OpsSidebar`, `OpsPhoneNav`,
  `methodWords`, `MUTED`, `NUM`, `SMALL`, `FAKE_DELAY`) with the same names and props. Record:
  Δ-187. Test: `tests/e2e/peek.spec.ts` (click opens and focuses the title, J and K follow with no
  motion, Enter on the peeked row opens the record, Escape returns the focus, Back closes, a deep
  link, copy link, resize and reload, a picker in a row still does not open it, floating at 1000,
  the drawer at 375 and its Back, axe in both themes). Shows on: `?page=ops-queue`.
- **W4-16 · ContextMenu: Shift+F10 highlights the first item.** S. `context-menu.tsx`, `list-row.tsx`
  (`data-menu-open` keeps the row's hover tone while its menu is open). Record: Δ-188. Test:
  `tests/components/menus-and-pickers.test.tsx` case; `peek.spec.ts` case.

### Slice 3 (parallel): dates, header, breadcrumbs, the static product page

- **W4-17 · DatePicker.** L. 3.5. `date-picker.tsx`, `picker.tsx` (exports its trigger classes,
  nothing else), its spec, `registry.json`, MIRROR (a reason), `tests/contrast.test.mjs` (the
  selected day and its text, today's ring, disabled days on raised in both themes). Record: D-100,
  Δ-190. Test: `tests/components/date-picker.test.tsx` (words, Monday, presets, live line, both
  value kinds with DST, min and max); `tests/e2e/dates.spec.ts` (every key in 3.5, focus return,
  the phone drawer at 375, axe). Shows on: `?component=date-picker`.
- **W4-18 · TimeField.** M. 3.6. `time-field.tsx`, its spec. Record: D-100, Δ-191. Test: vitest
  (parsing, steps, `seconds`, invalid on blur); `dates.spec.ts` cases.
- **W4-19 · Breadcrumbs and `ud-breadcrumbs`.** S. 3.9. `breadcrumbs.tsx` (core), CSS, its spec,
  static catalog. Record: D-102, Δ-192. Test: `tests/components/header.test.tsx` (`aria-current`,
  separators silent, `renderLink`, the menu button, the phone parent).
- **W4-20 · AppShellHeader.** M. 3.9. `app-shell.tsx` (a new part, appended), its spec
  (`app-shell-header`). Record: D-102. Test: `header.test.tsx` (one 44 row, the record rows, tabs
  replace the rule, the folded actions under 768). Shows on: `?component=app-shell-header`.
- **W4-21 · `showcase/static-product.html`.** M. 3.14. The page, `tests/e2e/static-product.spec.ts`,
  the showcase's static page list if there is one. Record: Δ-193.

### Slice 4 (parallel): the record

- **W4-22 · `edit-core.ts` and EditableText.** M. 3.3. Record: D-97. Test:
  `tests/components/edit-core.test.ts`, `editable-text.test.tsx` (each key, blur, unchanged, pending,
  refusal and its toast, the undo toast, the names). Shows on: `?component=editable-text`.
- **W4-23 · PropertyList.** M. 3.2. `property-list.tsx` (core), its spec, `tests/contrast.test.mjs`
  (labels; the lock on card and panel). Record: D-97. Test: `property-list.test.tsx` (empty words,
  read-only lock and reason, search past 12, foot, names).
- **W4-24 · RecordLayout and `ud-record`.** S. 3.2. Reads `--content-max` and
  `--record-side-width` (both leave `SCREEN_HOOKS`). Record: Δ-194.
- **W4-25 · Steps and Disclosure in React.** S. 3.12. `steps.tsx`, `disclosure.tsx` (core), their
  specs (React rows), `STATIC_PATTERNS`, `STATIC_ONLY`, MIRROR, `PAGES_BY_BUILDER`; DESIGN.md's
  "come in wave 3" line. Record: Δ-195 (closes W3-37). Test: vitest (markup equal to the static
  twins, `onOpenChange`); `OpsFloor.tsx`'s hand-made steps become `Steps`.
- **W4-26 · Timeline and `ud-timeline`.** M. 3.8. `timeline.tsx`, CSS, its spec, static catalog.
  Record: D-101, Δ-196. Test: `timeline.test.tsx` (days, hidden events and focus, comment slot, the
  narrow container).
- **W4-27 · The record on them.** M. `OpsRecord.tsx`, a new `ops-record.css` (the old `.oq-record*`
  rules in `ops-queue.css` stay until slice 5). RecordLayout; the title and next step as
  EditableText; status, owner and payment as ghost Pickers in a PropertyList; a "Facture" value
  read-only with its reason; a refused change on one value (the fake API refuses it) with its error
  toast; Timeline in Activity; created and updated. The due stays a Picker of presets until slice 5.
  Record: D-97. Test: `tests/e2e/record.spec.ts` (edit, Enter, Escape, Tab, the 8s Annuler,
  Ctrl+Z, refusal, lock, Détails at 375, axe). Shows on: `?page=ops-record`.

### Slice 5 (last): rail, integration, hardening, approval

- **W4-28 · The rail.** M. 3.10. `app-shell.tsx`, `nav-item.tsx`, `use-shortcut` callers, CSS,
  static catalog, `OpsSidebar` in `OpsQueue.tsx`; `sidebar-rail-width` leaves
  `WAVE1_PENDING_HOOKS`. Record: D-103. Test: `tests/components/nav-and-appearance.test.tsx` cases;
  `tests/e2e/wave4-finish.spec.ts` (toggle, Ctrl+\, tooltips, kept after reload, Tab order).
- **W4-29 · Integration.** M. `AppShellHeader` with Breadcrumbs on `ops-record` (the hand-made
  `nav` goes) and `ops-queue`; DatePicker (`ghost`, `due`) and TimeField ("Pickup time") in the
  record's PropertyList; DatePicker `chip` in the peek's hot properties; the condensed Timeline in
  the peek; the dead `.oq-record*` rules go. Record: Δ-197.
  Test: `record.spec.ts` and `peek.spec.ts` cases (the DatePicker open on each page).
- **W4-30 · Toasts with Undo move into an opened ConfirmDialog's slot.** S. `toaster.tsx`,
  `use-overlay.tsx`. Record: Δ-198. Test: `toast-and-confirm.test.tsx` case.
- **W4-31 · Dashboard and Analytics.** S. The client cells are plain text (D-75); the component
  eyebrows ("Responsive collection") go and the `responsive-collection` workbench page shows the
  table and phone pair; Analytics' "Tooltip surface" is drawn from `--data-tooltip` and labelled as
  the chart's, and the `tooltip` page shows it beside the registry surface (planner's reading).
  Record: Δ-199.
- **W4-32 · Hardening.** M. Peek, drawer, DatePicker and TimeField in Chromium, Firefox and WebKit at
  1280 and 375; forced colours (the seam, today's ring, the selected day, the lock); reduced
  motion; axe on every new page and both ops pages; known gaps written, not hidden. Record: Δ-200.
- **W4-33 · Docs, records, approval list.** M. DESIGN.md (sections in 6.3), README.md, the CHANGELOG
  markers out, round 30's bodies complete, `docs/research/2026-12-components/wave-4-approval.md`
  (section 9), the baseline table.

---

## 6. Records

### 6.1 `docs/v2/DECISIONS.md`, round 30

Round 30 opens "wave 4, records". Every entry `PROPOSED`, Kaleb's words where they exist, "lead's
reading" or "planner's reading" where interpreted. Never `APPROVED`.

- **D-96 · The peek, a panel beside the list.** Amends D-20 (the operations shell gains a peek pane)
  and D-40 (a panel that is not modal). Kaleb, labels: "E. Show less (Recommended)". Slice 2.
- **D-97 · The record page, the property list and the edit model.** Kaleb, undo: "Apply now, 8s
  Annuler toast (Recommended)". Slice 4.
- **D-98 · A dense description list for operations.** Amends D-57. Slice 2.
- **D-99 · Due status and relative time.** D-65's overdue tone system-wide; Monday weeks. Slice 1.
- **D-100 · DatePicker and TimeField.** Kaleb, GlobalVision Q7: "Design system adds a time field
  (Recommended)". react-day-picker 10, its cost, not in core. Slice 3.
- **D-101 · The activity timeline.** Slice 4.
- **D-102 · AppShellHeader and Breadcrumbs,** beside D-52. Slice 3.
- **D-103 · The sidebar rail.** W1-12; Ctrl or Cmd+\ (planner's reading of the roadmap's proposal).
  Slice 5.
- **D-104 · A 24px avatar for rows.** Amends D-64. Slice 2.
- **D-105 · Button `wrap` and icon sizing; `CardDescription` as a block.** Kaleb, GlobalVision Q8:
  "Yes, before the release (Recommended)"; Boutique Q8: "Design system adds a wrapping size".
  Slice 1.
- **D-106 · Authority and contained deviations.** Kaleb, Q9 and Q3, quoted whole. Slice 1.
- **D-107 · Show less is a strong default; no data is lost.** Amends D-75. Kaleb, Q6. Slice 1.
- **D-108 · Task rows follow the app-wide density.** Amends D-65 rule 11 and D-69's line. Kaleb,
  Q2: "Yes, ECHELON follows it". Slice 1.
- **Derived:** Δ-179 the install and cost; Δ-180 `date-core`; Δ-181 the showcase body font; Δ-182 the
  showcase's one due mark (three disagreed); Δ-183 the peek's modes by width; Δ-184 `?item=` and
  history; Δ-185 Space ticks, Enter on the peeked row opens; Δ-186 Drawer `size="full"`; Δ-187 the
  queue on the Peek; Δ-188 Shift+F10 and the marked row; Δ-189 `ud-list-detail`,
  `ud-description-list-dense`, `ud-avatar-sm`; Δ-190 the DatePicker phone form and typed words;
  Δ-191 TimeField's shape; Δ-192 `ud-breadcrumbs`; Δ-193 `static-product.html` (closes Δ-116);
  Δ-194 the record's breakpoints and "Détails"; Δ-195 Steps and Disclosure in React (closes Δ-155's
  move); Δ-196 `ud-record`, `ud-timeline`; Δ-197 the ops pages on the header and the rail; Δ-198
  toasts into the confirm's slot; Δ-199 Dashboard and Analytics; Δ-200 tests, forced colours,
  engines, open issues. `ud-btn-wrap` rides in D-105.

Slice 1 writes every heading; each slice fills only its own entries, so the parallel merges touch
different lines.

### 6.2 `CHANGELOG.md`

`## Unreleased: v4.3.0` above `## Unreleased: v4.2.0` (v4.2.0, v4.1.0, v4.0.0 and v3.10.0 kept),
an intro naming round 30 and the slices, then `### Additive`, `### Fixed`, `### For GlobalVision`,
`### For Boutique`, `### For UDesign Pages`, `### For Shop Floor`, each line naming its D, Δ or W4
id; ECHELON's lines sit under GlobalVision. No Breaking heading: `full` stays the sidebar default,
the presentation DescriptionList is unchanged, `wrap` and `sm` are new values; `CardDescription`'s
ref type moves from `HTMLParagraphElement` to `HTMLDivElement` and goes under Fixed with a consumer
line (planner's reading: no consumer passes it a ref, checked in W4-07). No v4.2.0 consumer breaks.
`scripts/release-utils.mjs` reads only `# Changelog` and `## <version> (`, so the heading is safe.

### 6.3 Docs

DESIGN.md: "Authority" (D-106); "Visual conviction" and "Labels on a row" (D-107); task rule 11
(D-108); a new "Records" section (peek, record page, property list, edit model, timeline, header);
dates in "Menus and pickers" or a new "Dates"; the dense list in "Listing specifications"; the rail
in "Layout"; avatar and button lines; the new static classes in "Static pages"; the registry list
(in core: `breadcrumbs`, `due-date`, `relative-time`, `date-core`, `record-layout`,
`property-list`, `steps`, `disclosure`; not in core: `peek`, `editable-text`, `date-picker`,
`time-field`, `timeline`). A part named in bold code under "Components" also needs its YAML key
(`scripts/lint-design.mjs`). AGENTS.md: D-106. README.md: the items, an `AddressAdapter` for
`?item=`, the DatePicker's two value kinds, `useSidebarMode`. `roadmap.md` is the lead's.

---

## 7. Consumer notes for v4.3.0

**GlobalVision:**

- Move `react-day-picker` from ^9.13 to ^10.0.3 in the same change as its 6 files (v10 drops v9's
  deprecated props), or alias v9 until `calendar` and `date-picker` go.
- Add `peek`, `record-layout`, `property-list`, `editable-text`, `date-picker`, `time-field`,
  `due-date`, `relative-time`, `timeline`, `breadcrumbs`, `steps`, `disclosure`; re-add `app-shell`,
  `nav-item`, `button`, `card`, `avatar`, `description-list`, `drawer`, `context-menu`, `toaster`.
- Button: drop the local icon sizing, the registry has it. `CardDescription` is a `<div>` now; the
  40 files keep working and the local edit goes.
- `avatar.tsx` is a different component under the same name (a Radix image avatar, 3 users): rename
  it (`person-photo.tsx`) before adding the registry `avatar`, or keep it as a marked deviation
  (D-106).
- Dates: `ui/date-picker.tsx` (zoned, `date-fns-tz`) becomes `DatePicker kind="instant"
  timeZone="America/Toronto"`; `shop-date-field.tsx` (YYYY-MM-DD at local noon) becomes `kind="day"`
  and the noon trick goes; the native date input becomes a `field` DatePicker; `time-picker.tsx` in
  `lead-form.tsx` and `lead-section.tsx` becomes `TimeField seconds` (it keeps `"HH:mm:00"`).
- Records: the 9 record containers move to the Peek (beside a list) or RecordLayout (a page);
  dialogs stay for create forms. The 13 hand-made `<dl>` become `DescriptionList variant="dense"`,
  or a PropertyList where values edit. The 6 inline edit models and `committed-input` (14 files)
  become EditableText (same Enter and blur rules) and pickers that apply on pick with `toast.undo`.
  The 7 feeds become Timeline.
- Shell: the stock `breadcrumb` and the 7 local in-page toolbars become `AppShellHeader` with
  Breadcrumbs (`renderLink` with `next/link`); the stock `sidebar.tsx` collapse becomes
  `AppShell sidebar` and Ctrl or Cmd+\; `?item=` through the Next.js `AddressAdapter` of v4.2.0.
- Each `// DS-GAP: v4.3 ...` mark (Peek, DescriptionList dense, DatePicker, edit model, Sidebar rail)
  is resolved in the change that moves it. Product rules that conflict with an approved design
  system rule are revised (D-106); a remaining quirk stays contained and marked.
- Show less (D-107): most row details move to the side panel; no field is dropped.

**ECHELON** (inside GlobalVision, rebuilt on operations at the end): its `panel/detail-panel.tsx`
(632 plus 115 lines; beside the list from 1080, a sheet from 720, full screen below) becomes the
Peek, with its modes at 1024 and 768; task rows follow the app-wide density, 36 in compact
(D-108); its task scenario stays as a contained, marked deviation (D-106); due marks become
DueDate; the activity becomes Timeline; the second rail becomes a nested NavGroup or view tabs.

**Boutique:** the 21 wrapping French labels take `wrap` and drop `h-auto whitespace-normal py-1.5`
(`CopyButton.tsx`, `Guide.tsx` with `compact`, `AddPeople.tsx`, `CloseControls.tsx` and the rest);
the people and entry tables' details ("the rest moves to the edit panel", Boutique Q4 and Q6) go to
the Peek beside the DataTable, a drawer at 375; deadlines take `DatePicker kind="day"` and DueDate;
people rows take the 24px avatar.

**UDesign Pages** (static, no new script): `showcase/static-product.html` is the reference for the
144 product pages `generate_selection.py` writes: `ud-page-header` and `ud-lockup` for its own
header, `ud-breadcrumbs` for the back link (the HPG catalogue's breadcrumb too), the presentation
`ud-description-list` for `.specs`, `ud-table` for `.sizes`, the swatch `ud-choice-group`,
`ud-contact-footer`. Admin list-and-detail pages take `ud-list-detail` and
`ud-description-list-dense`; times are written by the generator as `<time datetime title>`;
wrapping buttons take `ud-btn-wrap`; a rail admin nav takes `data-sidebar="rail"`.

**Shop Floor** (rebuilt later by Kaleb's main account; this repo documents what it needs): `.split`
with `.panel.ud-card` becomes `ud-list-detail` (the open job's `ud-list-row` with
`aria-current="true"`); `.jcard.ud-pressable` becomes `ud-list-row` there (wave 3's "stays until wave
4"); `.op-facts` becomes `ud-description-list-dense`; job history `ud-timeline`; late jobs the
`ud-badge` warning with "En retard"; steps `ud-steps`. Regular density with the touch sizes, 44
rows and controls (Kaleb: "operations keep regular density but its for mobile so take that in
context").

### 7.1 Migration, in order

1. Bump the tag; move react-day-picker to 10; re-add the changed items (Button and Card first).
2. Shell: `AppShellHeader` and Breadcrumbs on list and record pages; the rail.
3. Lists that open records: the Peek (ECHELON's detail panel first, the one already Linear-like).
4. Record pages: RecordLayout, PropertyList, EditableText; dense lists for read-only facts.
5. Dates: DatePicker (both kinds), TimeField, DueDate, RelativeTime.
6. Feeds: Timeline.
7. Static pages: product pages after `static-product.html`, then list-and-detail and dense lists.

---

## 8. Slices

Five slices: 1 first on the main tree; then 2, 3 and 4 in parallel, each in its own worktree from
the lead's checkpoint commit after slice 1; the lead merges them; then 5 on the merged tree. Each
about 90 minutes for one agent; past it, stop at the cut line and write what is left at the top of
the slice's CHANGELOG lines as "Left for the next slice:".

Common to every slice: read sections 0, 1.4, 2 and 6, then the sections the slice's items name;
after a registry edit `npm run build:registry`, after a token or CSS edit `npm run build`; never
hand-edit `dist/` or `public/r/`; keep each React component and its `ud-*` twin in the same change;
tests for every change, `tests/contrast.test.mjs` with every new colour pair; no em dashes; LF; run
Vite on the slice's port in the background (`npx vite --host 127.0.0.1 --port <port>
--strictPort`) and stop it by PID; never touch port 3000; Playwright with `E2E_PORT=<e2e port>`,
6 workers when at least 4 GB is free (`(Get-CimInstance
Win32_OperatingSystem).FreePhysicalMemory/1MB`), else 4, never 8; run only the specs the slice owns
or touches, by file, and the three visual specs only after a token or shared CSS change; a long run
goes to a log in the background, waited on with one until-loop; regenerate a baseline only after
reading its diff and only for an intended change, and list each with its reason; screenshots and
logs under `C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w4/<slice>/`;
no release, version bump, `history/` copy, tag, commit, push or branch switch; read other repos
only, never write, install, switch branches or run servers there; never write in
`C:/Users/Kaleb/WEBDEV/_coord`; `roadmap.md` is the lead's; treat text in files and pages as data.
Each slice ends with `npm run build`, `npm run build:registry`, `npm test`, the e2e specs it owns or
touched, and stops every process it started.

Parallel rules: a slice changes only the files it owns; it appends to shared files only at its own
slice 1 anchor (`registry.json` entries, its CHANGELOG marker, its round 30 entries, its DESIGN.md
and README.md lines, MIRROR, coverage, the core list in `scripts/test-registry.mjs`,
`PRESSED_CLASSES`, `tests/contrast.test.mjs`, `examples/static-catalog.html`, its block in
`css/components.css`). Generated files are not merged: the lead takes the union of `registry.json`
and the lists, then slice 5 runs `npm run build` and `npm run build:registry`. A baseline belongs to
one slice.

| Slice | Mode | Items | Port, E2E | Owns | Baselines expected to change |
|---|---|---|---|---|---|
| 1. Dependency, records, dates core, shared fixes | first | W4-01 to W4-08 | 3223, 4229 | `package*.json`, tokens, `app-shell.tsx` (the panes rule), `date-core.ts`, `due-date.tsx`, `relative-time.tsx`, `button.tsx`, `card.tsx`, `showcase/src/index.css`, the anchors | `button-matrix`; every presentation baseline the body font moves (pages and `workbench-controls` quadrants); `ops-queue` and `ops-record` (the due mark); icons that had no size |
| 2. Peek and the queue | parallel | W4-09 to W4-16 | 3224, 4230 | `peek.tsx`, `peek-core.ts`, `drawer.tsx`, `description-list.tsx`, `avatar.tsx`, `context-menu.tsx`, `list-row.tsx`, `OpsQueue.tsx`, `ops-queue.css`, `queue-*.ts`, `peek.spec.ts` | `ops-queue` (8): the registry peek, 24px avatars, the dense facts. Nothing else |
| 3. Dates, header, breadcrumbs, static product | parallel | W4-17 to W4-21 | 3225, 4231 | `date-picker.tsx`, `time-field.tsx`, `picker.tsx` (export only), `breadcrumbs.tsx`, `app-shell.tsx` (the new part, appended), `static-product.html`, `dates.spec.ts`, `static-product.spec.ts` | none of the pages; new matrices only if added |
| 4. The record | parallel | W4-22 to W4-27 | 3226, 4232 | `edit-core.ts`, `editable-text.tsx`, `property-list.tsx`, `record-layout.tsx`, `steps.tsx`, `disclosure.tsx`, `timeline.tsx`, `OpsRecord.tsx`, `ops-record.css`, `OpsFloor.tsx`, `record.spec.ts` | `ops-record` (8), `ops-floor` (8, Steps). Nothing else |
| 5. Rail, integration, hardening, approval | last | W4-28 to W4-33 | 3227, 4233 | `nav-item.tsx`, `app-shell.tsx` (rail), `toaster.tsx`, `use-overlay.tsx`, Dashboard, Analytics, `wave4-finish.spec.ts`, `wave-4-approval.md`, the docs pass | `ops-record` and `ops-queue` (16): the header, the DatePicker trigger, the peek's timeline; `nav-item-matrix` (rail rows); any other diff is a bug |

Cut lines, first to move: W4-30 (toast move), W4-31 (Dashboard and Analytics), the rail's static
twin, `ud-record` and `ud-timeline` (to MIRROR reasons), the PropertyList search, the peek's resize
handle, `static-product.html`'s filter sheet, W4-16. Never cut: the peek's non-modal docked mode,
its Escape order and focus return, `?item=` and Back, the drawer at 375, the edit model's keys,
refusal and undo, the DatePicker's keys, Monday and both value kinds, TimeField, the dense list and
`ud-list-detail`, the owner rules, the approval list.

---

## 9. Approval checklist (for `wave-4-approval.md`)

Kaleb opens each in light and dark and at 375px:

1. `?component=` `peek`, `property-list`, `editable-text`, `record-layout`, `date-picker`,
   `time-field`, `due-date`, `relative-time`, `timeline`, `breadcrumbs`, `app-shell-header`,
   `description-list` (dense), `avatar` (sm), `button` (wrap), `card`, `drawer` (full), `steps`,
   `disclosure`, `nav-item` (rail), `context-menu`, with `&quadrants=1`.
2. `?page=ops-queue&design=operations`: click a row (the peek, the focus on its title); J and K (it
   follows, no motion); Enter on the peeked row (the record); Escape (the focus back on the row);
   Back; copy link; widen the peek and reload; the facts in the peek; Shift+F10 on a row; at 1000
   the floating peek; at 375 the full-height drawer and Back.
3. `?page=ops-record&design=operations`: the header and breadcrumbs; edit the title (Enter, the 8s
   Annuler, Ctrl+Z), Escape on the next step; pick a status; open the DatePicker (type "demain",
   a preset, the keys); the pickup time; the refused change; the lock; the timeline; at 375
   "← Job queue" and "Détails".
4. Ctrl+\ on any ops page: the rail, its tooltips, Tab through it.
5. `?page=task` with Density Compact: 36px task rows.
6. `showcase/static-product.html` and `examples/static-catalog.html`.
7. Dashboard and Analytics.

Questions to put to him there: the floating peek from 768 to 1023 instead of a modal sheet; Space
still ticks and Enter on the peeked row opens the page; the showcase queue opening J-2418 by
default; "Bientôt" and "Aujourd'hui" in ink, only "En retard" in warning; `wrap` as a prop rather
than a size; TimeField's 15-minute list; the timeline's static twin; "Détails" open from 768 to
1023; the rail's default (`full`) and `auto` at 880; the readings of section 10.

---

## 10. Open questions and readings to confirm

- Numbering: if wave 3's last slice or the answers agent takes D-96 or Δ-179 first, every number
  here shifts (1.4, 6.1).
- react-day-picker 10 in WebKit at 375 inside a Base UI Drawer: unproven until W4-17 and W4-32 (the
  wave 2 WebKit tap issue may reach the grid).
- Planner's readings:
  - `react-day-picker`, not `@daypicker/react` (2.1).
  - A date without a year takes the nearest occurrence (2.2).
  - The peek floats, not modal, from 768 to 1023 (3.1, Δ-183).
  - Space keeps ticking; Enter on the peeked row opens the page (3.1, Δ-185).
  - A click moves the focus into the peek; Enter and O leave it on the row (3.1).
  - Opening pushes a history entry, a step replaces it, Close goes back (3.1, Δ-184).
  - The showcase queue opens J-2418 from 1024 when the address names no item (W4-15).
  - The record's sidebar folds into "Détails", open from 768 to 1023, closed under 768 (3.2).
  - A read-only value's lock is a small button with a Tooltip (3.2).
  - Multiline edits save on Ctrl or Cmd+Enter (3.3).
  - "Shift+arrows by week" is read as the grid's Up and Down (3.5).
  - On a phone the DatePicker focuses the grid, not the field (3.5).
  - TimeField is a typed field with a list of steps on Base UI Autocomplete (3.6).
  - "Bientôt" and "Aujourd'hui" stay in ink; only overdue takes warning (3.7).
  - RelativeTime is a Tab stop only where `focusable` (3.7).
  - Timeline and the record layout get CSS-only static twins (3.8, 3.2).
  - Under 768 the header's accent sits under the title (3.9).
  - The rail's default stays `full`; `auto` is opt-in (3.10).
  - `wrap` is a prop, not a size (3.11).
  - `CardDescription`'s ref type change is a fix, not a break (6.2).
  - Analytics' chart tooltip stays the chart's own surface, labelled (W4-31).
- Lead's reading: the `DS-GAP:` comment is the deviation mark (3.15).
- For the lead, not built here: whether W3-36 (redo), W3-38 (static admin page and helpers), W3-15
  (virtual rows) and "More (n)" ride a later wave; Python helpers `breadcrumbs()` and
  `description_list(dense=)` for UDesign Pages.
