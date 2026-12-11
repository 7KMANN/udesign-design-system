# Modern trackers: component anatomy and behaviour

ECH-527, components phase. Fetched 2026-12-11. Research, not a decision: nothing here is approved
or released.

The owner picked **B. Clear Ledger with A. Quiet Canvas's cards** for the operations profile
(overlay drafted in `proposals/b2-ledger-quiet-cards/tokens.css`). This file specs the components a
Linear or GitHub style tracker is made of, says which product does each one best and why, and maps
each onto that pick.

It extends these files and does not repeat them. Tags in brackets point back to them:

- **[lin]** `docs/research/2026-12-ops-reskin/linear.md`: Linear's measured sizes (44px rows, 36px
  group headers, 32px menu items, 720px command menu, 12px overlay radius, 0ms hover in).
- **[adm]** `admin-apps.md`: peek modes and widths in Plane, Notion and Attio, row heights,
  progressive disclosure.
- **[pgr]** `primer-geist.md`: Primer and Geist sizes and colours.
- **[spd]** `speed.md`: speed budgets, optimistic updates, undo over confirm.
- **[syn]** `synthesis.md`: the three directions and the common token set.
- **[b2]** `proposals/b2-ledger-quiet-cards/tokens.css`: the values every mapping below uses.
- The registry gaps are listed in detail in the sibling `inventory.md`.

**Confidence.** **[S]** read from shipped source code or CSS. **[D]** official docs, blog or
changelog. **[T]** third party. **[P]** product knowledge, not checked against a source today:
treat as unverified. **[R]** my recommendation.

**Method.** Linear, Plane, Attio, Notion and GitHub docs read as Markdown or HTML, with no login.
Plane's component library Propel 0.9.14 and Radix were read from their npm builds. Geist was read
from the vercel.com/geist pages and the CSS the site ships. Scratch copies are in
`C:\Users\Kaleb\AppData\Local\Temp\claude\s\941062289379\scratchpad\comp-research`.

## 1. The five findings that matter most

1. **The registry has none of the tracker primitives.** It ships 37 items. None is a dropdown menu,
   context menu, popover, command menu, toast, kbd, date picker, breadcrumb, hover card or toggle
   group, and its Radix dependencies stop at checkbox, dialog, select, slider, slot, switch, tabs
   and tooltip. Every product studied builds its tracker out of exactly those missing parts. One
   overlay base (popover plus menu) is the first brick of most of the specs below.
2. **A tracker row holds controls, so it cannot be one `Pressable`.** `Pressable` renders a
   `<button>`. Linear, Plane and Attio rows carry a checkbox, a status picker and an assignee
   picker; inside a button those would be nested buttons, which HTML forbids. The row needs a
   stretched open target: the title is the `Pressable`, its hit area covers the row, and the
   controls sit above it. That is a new `ListRow` primitive and a sentence added to rule 2.
3. **Highlight and selection are two different states.** Linear keeps the row under the pointer or
   keyboard cursor (highlight) apart from the rows you checked (selection). Every action applies to
   the selection when there is one, else to the highlight, with the same keys, menus and pickers.
   B2 has hover and selected; it needs a keyboard highlight that is more than the focus ring.
4. **Undo beats confirm, but undo has to outlive the toast.** Geist keeps undo toasts 5 to 10 s,
   Base UI defaults to 5 s, ECHELON holds 3 s. Linear makes Cmd/Ctrl+Z undo almost every change,
   batch edits included, and takes you back to the page with the items reselected. Primer avoids
   toasts for accessibility. So: a toast acknowledges, Ctrl+Z and the command menu are the durable
   undo, and a dialog is only for what cannot be undone.
5. **Every stone surface needs its own hover ladder, not only cards.** In B2 the card, the filter
   chip, the group header and the board column all sit on stone (#f4f1ea). The page hover (#f8f6f1)
   is lighter than stone, so on stone it would read as a lightening. B2 already moves the ladder one
   step down inside `[data-slot="card"]`. The same scoping has to cover every muted surface.

## 2. The baseline the mappings use

Values from [b2] and `dist/tokens.css`. Light / dark.

| Role | Value | Token |
|---|---|---|
| Page | #ffffff / #191714 | `--background` |
| Card (from A): no border, no header band | #f4f1ea / #211e1a | `--card-surface` |
| Fills and states inside a card | secondary #e9e3d6, hover #efe9dd, pressed #e4ded0 | `--card-secondary`, `--card-hover`, `--card-pressed` |
| Hover and pressed on the page | #f8f6f1, #f0ebe1 / #221f1b, #302b25 | `--interactive-hover`, `--interactive-pressed` |
| Selected | #f3ead9 / #382f25, plus a 2px bar | `--interactive-selected`, `--interactive-selected-border` |
| Muted fill: table and group headers, chips, secondary buttons | #f4f1ea / #211e1a | `--muted`, `--secondary` |
| Inset well | #efe9dd / #11100e | `--surface-sunken` |
| Divider | #e4ded0 / #474036 | `--border` |
| Overlay | #ffffff / #211e1a, ring plus shadow | `--popover`, `--shadow-3` |
| Radius | 3 checkbox and kbd, 6 controls, rows and cards, 12 overlays | `--radius-sm`, `--radius`, `--radius-overlay` (new, nothing reads it yet) |
| Controls | 32 on a mouse from md (28 compact, 40 large), 44 on touch | `--control-height`, `--control-height-compact` |
| Rows | compact 36 (mouse only), default 44, comfortable 48, floor 56; header 36 on a mouse | `--row-height`, `--row-height-head`, `data-density` |
| Toolbar | 48 | `--toolbar-height` |
| Type | body 14/21, secondary 12/18, h3 16, h2 20, h1 24; Geist with tabular figures; mono for codes | `--text-*`, `--font-numeric-variant` |
| Motion | instant 70, fast 150, standard 250, emphasis 280 (intensity 2 only), slow 350 ceiling | `--motion-duration-*` |

Rules that bind every spec below (AGENTS.md, DESIGN.md):

- One accent-filled control per screen. A modal or side panel gets its own one. Nothing repeated
  per row, card, chip or menu item carries it, and in `operations` never chrome or navigation.
- Every interactive element has a pressed state. Clickable rows and cards are `Pressable`;
  `TableRow` has no press state.
- An awaited action shows its own pending (`Button pending`). An optimistic edit does not await, so
  it needs none, but a rejected edit must revert visibly.
- Motion roles only. Geist's overlays use an overshoot curve (1.1) at 200 to 300ms and Propel's
  toasts slide for 500ms [S]. Neither fits: overshoot is the `emphasis` easing, for intensity 2 only
  and never on an exit, and 500ms is past the 350ms ceiling.
- Tokens only. No em dash in UI copy: Geist writes an em dash for an unknown value; UDesign writes the
  word ("Aucune", "Non assignée").
- Copy in fr-CA, sentence case. Geist's content rules are English house style in Title Case. Keep
  their structure (verb plus noun, past participle for done), not their casing.

## 3. Component specs

Each spec: who does it best and why, what each product does, then anatomy, sizes, states,
keyboard, motion, empty and loading, and the mapping onto B2.

### 3.1 List rows, grouped lists, multi-select and bulk actions

**Best: Linear.** One selection model for lists and boards, a key for every step, bulk edits
through the same pickers as a single row, and one undo for the whole batch. Plane is second: it
hides the checkbox and drag handle until hover and drops property chips before the title shrinks
under 240px [adm].

| | Linear | Plane | Attio | Notion |
|---|---|---|---|---|
| Row height | 44 [lin S] | at least 44 [adm S] | about 36 [adm T] | 33 to 36 [adm T] |
| Highlight | hover, or ↑↓ / J K; none on open [D] | hover | a cell cursor; arrows move between cells [D] | Esc selects the current block [D] |
| Select | X, Shift+click, or a checkbox revealed near the left edge [D] | checkbox per row, select-all in the header [D] | drag over cells, or click then Shift+click a cell range [D] | Shift+click range, Cmd/Alt+Shift+click one [D] |
| Extend and all | Shift+↑↓ extends; Cmd/Ctrl+A selects everything the filter shows [D] | header checkbox | | Shift+↑↓ [D] |
| Clear | Esc [D] | | | Esc [D] |
| Bulk surface | a toolbar at the bottom of the view, plus Cmd/Ctrl+K and right-click on the selection [D] | a bar at the bottom of the screen; nothing changes until **Update** is clicked [D] | copy and paste across cells; CSV import [D] | Cmd/Ctrl+/ edits the selected rows [D] |
| Bulk undo | Cmd/Ctrl+Z undoes the batch, returns to the page and reselects the items [D] | not documented | not documented | not documented |

Linear's group headers are 36px [lin S], stay sticky while scrolling, show a count or an estimate
total (click to switch), and collapse with T or the toggle; a "Show empty groups" toggle shows or
hides groups with nothing in them. Dragging an issue into another group sets the property to that
group [D].

**Anatomy [R]** (Linear's row with Plane's disclosure):

1. Leading slot, 32 wide: the checkbox. On a mouse it shows on hover, highlight or once anything is
   selected; on touch it shows in select mode. A drag handle shares the slot in manual order.
2. Status icon, 16, a picker trigger.
3. ID in mono 12/18, muted (`CMD-1042`).
4. Title, 14/21, one line, end-truncated. This is the open target.
5. Property chips, right-aligned: priority, labels, assignee, due date. They drop right to left
   before the title goes under 240px; dropped values stay in the peek.
6. Trailing: a relative time in tabular figures, muted, and one ghost "•••" on hover (Primer allows
   one visible row action [pgr]).

**Sizes.** Row `--row-height`; group header `--row-height-head`; 16px edge padding
(`--cell-padding-x`); 12px between slots; icons 16.

**States [R].**

| State | Treatment | Non-colour cue |
|---|---|---|
| Hover (fine pointer only) | `--interactive-hover`, in at 0ms, out on `fast` [lin] | checkbox appears |
| Keyboard highlight | the hover tone plus a 2px inset ring | ring |
| Pressed | `--interactive-pressed` and the subtle press scale, on the title target | |
| Selected | `--interactive-selected` plus a 2px `--interactive-selected-border` bar at the leading edge | checked box |
| Dragging | a lifted copy on `--popover` with `--shadow-3` (it floats, so it is a true overlay) | a gap where it will land |
| Changed by someone else | updated in place, no flash as the only signal | meta reads "Modifiée par Jules · il y a 2 min" |

**Keyboard** (Linear's map, proposed as UDesign's). ↑↓ or J K move the highlight. X toggles.
Shift+X or Shift+click selects a range. Shift+↑↓ extends. Cmd/Ctrl+A selects all. Esc clears.
O opens (Enter too [R]). Space peeks. Alt+Shift+↑↓ moves to the top or bottom in manual order, Alt+↑↓ one
step. T collapses the group. Single keys need an off switch and never fire while typing (WCAG 2.1.4
[syn]).

**Bulk bar [R].** It floats centred at the bottom of the list pane, 16px above the edge plus the
safe area: 44 tall on a mouse, 48 on touch, `--popover` with `--shadow-3` and `--radius-overlay`.
From the left: "3 sélectionnées" (polite live region) and a ghost × (also Esc), then ghost buttons
with icon and word (Statut, Assigner, Priorité, Étiquettes, Échéance), then "•••" with
destructive items last. Each picker applies at once, as in Linear, not on an **Update** button as
in Plane: one less click and no accent to spend. It enters on `standard` with the enter easing
(8px up plus opacity) and leaves on `fast`.

**Empty and loading.** Draw from cache first, no indicator under 1s [spd]. On a cold load, skeleton
rows exactly `--row-height` tall (Geist: a skeleton the size of the final content, or the swap reads
as a glitch [D]). Geist splits empty states by cause [D]: no results (name the query, offer "Effacer
les filtres"), blank slate (name the action that creates the first one), cleared (all done),
permission, and error (with a request ID and "Réessayer"). One call to action, at most one second.

**B2 mapping.**

- Rows keep B's 1px `--border` divider; group headers are a `--muted` band with the card ladder for
  their controls.
- Rows inside a card (related records on a record page) use the card ladder.
- The open target is a stretched `Pressable` on the title (finding 2). `TableRow` keeps no press.
- No accent in the row or the bar.

### 3.2 Peek (side panel)

**Best: Attio for moving between records, Linear for speed.** Attio's panel says where you are ("1
of 500 in Entire Pipeline"), steps with ↑↓, keeps the source row highlighted, resizes from its left
edge and expands to the full page [D]. Linear peeks with Space and lets you hold Space for a
momentary look, like macOS Quick Look [D].

| | Open | Modes | Step through | Width |
|---|---|---|---|---|
| Linear | Space toggles; hold Space for a look that ends on release [D] | peek; O opens the full issue [D] | follows the highlight [P] | not published |
| Plane | a click opens side peek by default [D] | side peek, modal, full screen, from a switcher in the panel; side peek returns on every new open [D] | | side 50%, full width under 768px; modal 5/6 [adm S] |
| Attio | hover the row, click the preview icon [D] | panel, expand to the record page [D] | ↑↓ with "n of N in {view}" [D] | drag the left edge [D] |
| Notion | a click; "Open pages in" per view [D] | side peek, center peek, full page; tables, boards, lists and timelines default to side [D] | Ctrl+Shift+J / K on Mac, Ctrl+J / K on Windows [D] | |

**Anatomy [R].** A 48px header: the position ("3 sur 41 · Commandes ouvertes") with ↑↓ ghost
buttons, then expand, copy link, "•••" and close. Body: ID and title (h2, 20/28), a meta row of hot
properties (status, assignee, due), the description, then activity. The peek shows the record
page's tabs minus the heavy ones (Attio does the same [D]).

**Sizes.** B2's `--peek-width` of 20rem is too narrow for a description and an activity feed. Use
A's formula, `min(50%, max(22rem, 100% - 44rem))`, or Plane's 50% with a 480px floor [adm].
Resizable from 360 to 720px and remembered per person [R].

**States.** Docked from lg: it pushes the list, meets it on a 1px `--border` seam, no shadow. md to
lg: a right `Sheet` over the list with `--shadow-3`. Under md: a full-screen route [syn].

**Keyboard.** Space toggles from the list. ↑↓ or J K step. Enter opens the full page. Esc closes and
returns focus to the row. Opening with Space leaves focus in the list so J K keep stepping; opening
with a click moves focus to the panel title. A docked peek is not modal, so it must not trap focus
the way a Radix `Dialog` does [R].

**Motion.** Enters on `standard` with the enter easing (16px in plus opacity). Stepping swaps the
content with no animation, so J K feel instant.

**Empty and loading.** Cached fields at once; a skeleton for the activity only. A record deleted
under you shows an inline message with the way back.

**B2 mapping.** A side panel gets its own accent and usually spends none. Its body is the white
page; summary blocks inside it are A cards. Its header uses `--toolbar-height`.

### 3.3 Full record page with a properties sidebar

**Best: Plane for structure, Attio for tables inside tabs, Notion for property search.**

- **Plane** [D]: a header with a breadcrumb (project and ID) and the record's actions; the ID above
  the title; a **meta row** under the title with the properties changed most (state, priority,
  assignees, start date, due date); a right sidebar in collapsible sections (Details, Project
  structure, Custom properties) ending with who created it, when, and when it was last updated;
  activity in tabs at the bottom (All, Activity, Comments, Updates, Worklogs, Transition, History).
- **Linear** [D]: title and description edit in place; properties live in a right sidebar; changes
  made in the first 3 minutes after creation count as part of creating it and stay out of the
  activity log.
- **Attio** [D]: a resizable "Record Details" sidebar with "View all values" and "Search
  attributes"; header actions under the name; tabs in the main area. Its record page redesign of
  2026-10-29 made relationship tabs into tables you can filter, sort, sum and edit in place, with
  personal and admin defaults.
- **Notion layouts** [D]: the heading pins up to 15 properties (scrolling with arrows when they do
  not fit); a details panel on the right, opened and closed with "View details"; a property group
  in named sections with a search box; a "Tabbed" structure for related databases.

**Anatomy [R].**

- The page header (3.17).
- Main column: title (h1, 24/32 at 600, editable in place), the meta row of hot properties as picker
  chips, the description (autosaves), sections (sub-items, related records), then activity in tabs
  (Tout, Activité, Commentaires).
- Right sidebar, 280 to 320px [syn]: collapsible sections (Détails, Production, Facturation), each
  a list of property rows: a 12/18 muted label and the value as a full-width ghost picker trigger. A
  search field on top once there are more than 12 properties (Notion). The footer gives created by,
  created and updated, relative with the absolute date on hover.

**States of a property row.** Value; empty ("Ajouter une échéance", muted, never a dash); hover;
open; saved optimistically with no spinner, reverted with an error toast if rejected; read-only
(no hover, a lock icon whose tooltip names the reason, as Geist's `MenuItemLocked` does [D]).

**Keyboard.** The list keys work here too (S, A, P, L, Shift+D). Tab order: title, meta row,
description, sidebar.

**Narrow.** The sidebar becomes a collapsible "Détails" section under the title, and the meta row
wraps [adm].

**B2 mapping.** The sidebar meets the main column on a 1px `--border` rule (B keeps lines between
regions; DESIGN.md "Containment": each section is a card or separated by a rule). Summary blocks in
the main column, such as totals, are A cards with no header band. The page's one accent is the
action that commits work, such as "Lancer la production", in the header, never in the sidebar.

### 3.4 Inline property editing: status, assignee, date and label pickers

**Best: Linear for speed, Primer SelectPanel for multi-select rules, Geist for copy.** Linear opens
a picker with one key on the highlighted or selected items, and the same picker edits one record
or a hundred [D]. Primer's SelectPanel gives the multi-select details: select all with an
indeterminate state, selected items first, cancel restores the earlier choice on narrow screens and
in modal mode, a virtualised list past 100 items [D]. Geist gives the copy: the trigger shows the
count when several are picked ("3 regions selected") and an empty search says `No {items} match
"{query}"` [D].

| Property | Linear | Plane |
|---|---|---|
| Status | S [D] | S [D] |
| Assignee | A; I assigns you [D] | A; I assigns or unassigns you [D] |
| Priority | P (a search result quoting the old select-issues page) [D] | P [D] |
| Labels | L [P] | L [D] |
| Due date | Shift+D (current docs, seen through a search result; a 2020 changelog said Cmd+D) [D] | none listed |
| Estimate | not checked | Shift+E [D] |

**Anatomy [R].**

- Trigger: in a row, an icon chip (status ring, priority bars, avatar, date text), 28 tall on a
  mouse with a 44 hit area on touch; in the sidebar, a full-width ghost button.
- Popover: a search field on top (Linear 36 [lin], B2 32), then options 32 on a mouse and 44 on
  touch: leading icon (status icon, avatar, colour dot), label, a trailing check when chosen.
  Status options grouped under "À faire", "En cours", "Terminé". Labels add a last row, "Créer
  l'étiquette « … »", when the typed text matches nothing. 240 to 320 wide; Linear caps menus at 400
  [lin].

**Behaviour.**

- Single choice closes on pick and applies at once, optimistically.
- Multiple choice stays open, each toggle applies at once, Esc closes.
- On a selection with mixed values the option shows an indeterminate mark (Primer's select-all
  does this [D]).
- Status always shows icon, colour and word (Primer's StateLabel [pgr]); colour alone is ban 11.

**Empty and loading.** "Aucune étiquette ne correspond à « … »". On a first load, a spinner in the
list after `--motion-delay-indicator`; while searching, keep the current choices visible (Primer
[D]).

**Phone.** The picker opens as a bottom `Sheet` with the search on top, height in `svh` (ban 8).

**B2 mapping.** An overlay: `--popover`, `--radius-overlay`, `--shadow-3`, 6px inner padding.
Option hover `--interactive-hover`; the chosen option shows a check, not only a tone. Label colours
from the shared category palette (`--cat-1..8`, proposed in [syn]). No accent.

### 3.5 Command menu (Cmd/Ctrl+K)

**Best: Linear for size and model, Plane for the context chip, Geist for rules.** Linear's palette
acts on whatever is highlighted or selected [D] and is 720 wide with 46px input and rows and a 415px
preview pane [lin S]. Plane's Power K puts a chip above the field naming the open item ("Work item")
and lists that item's actions first; Backspace on an empty field drops the chip [D]. Geist writes
down the behaviour [D].

- **Plane** [D]: opens from anywhere, even while typing in a field. Results come in groups (work
  items, cycles, views, pages, projects). A "Workspace level" toggle widens the scope. A command
  shows only when you can use it, with its shortcut. No match shows "No results found" and an
  advanced-search row.
- **Attio** [D]: Cmd/Ctrl+K is "quick actions" whose contents change with the page; search is a
  separate window on `/`. Linear also keeps search on `/` [D].
- **Geist** [D]: bind ⌘K and Ctrl+K globally and never reuse them for an in-page filter; open on the
  root page and keep the query when coming back from a sub-page; trap focus and restore it on close;
  show recent items when the field is empty; split into pages past about 30 items; label items as
  actions, not destinations; a placeholder that names the scope; a polite live region on the result
  count; Backspace on an empty field pops a page; each item's shortcut in a Kbd slot.

**Anatomy [R].** A dialog in the top third. The context chip. A 48px input (`--toolbar-height`).
Groups (Récents, Actions pour CMD-1042, Aller à, Créer). Rows 40 on a mouse and 44 on touch: icon
16, label, muted secondary text, Kbd on the right. An optional preview pane from 1024px (Linear).

**Sizes.** `min(720px, 100vw - 32px)` wide, at most `min(480px, 70svh)` tall; full screen on a
phone.

**Keyboard.** Cmd/Ctrl+K toggles. ↑↓ move. Enter runs. Esc closes, or pops a page. Backspace on an
empty field pops a page or drops the chip.

**Motion.** Opens on `standard` with the enter easing (opacity, scale from 0.98), closes on `fast`.
Geist opens on 300ms with an overshoot [S]; not here.

**Empty and loading.** Recents and suggested actions on open. For async results, a "Recherche…" row
after `--motion-delay-indicator`, and the list never collapses while loading (Geist Combobox [D]).
No match: "Aucun résultat pour « … »" plus a fallback action.

**B2 mapping.** Overlay tokens. A modal gets its own accent and spends none. The active row is a
cursor, not a selection: `--interactive-hover` plus `aria-activedescendant`. Build on cmdk inside
the registry `Dialog`; GlobalVision already installs cmdk [spd].

### 3.6 Context menu

**Best: Linear for coverage and teaching, Geist for rules.** Linear puts almost every row action in
the right-click menu and shows each item's shortcut, so the menu teaches the keyboard [D].
Right-clicking a selection acts on all of it [D]. Geist's rules [D]: a context menu is never the
only way to an action; Shift+F10 or the menu key opens it from the keyboard; it opens at the pointer
and flips before it clips; long-press opens it on touch; the browser menu is suppressed on the
trigger area only; destructive items go last, one level deep.

**Anatomy [R].** The dropdown menu surface (3.7). A heading line when acting on a selection ("3
commandes"). Sections: Statut ▸, Assigner ▸, Priorité ▸, Étiquettes ▸, Échéance ▸ / Copier le
lien, Copier l'ID / Archiver, Supprimer….

**Behaviour [R].** On a selected row it acts on the selection; on an unselected row it acts on that
row and leaves the selection alone.

**B2 mapping.** Same tokens as 3.7. No accent.

### 3.7 Dropdown menus, menus with search, submenus

**Best: Linear for density and the safe triangle, Geist for content rules.**

- **Linear** [lin S]: 12px radius, 32px items (48 or 64 with a description), a 36px search field,
  6px list padding, item padding 14 left and 18 right, a 16px icon column, an 8px label gap, at most
  400 wide. Submenus keep a safe triangle between the pointer and the submenu, because an L-shaped
  path costs from a fraction of a second to 1 or 2 seconds each time [D].
- **Geist** [S, D]: rows 36, popover padding 6, row radius 6, row padding 0 8, menu radius 12. Open
  on click, never on hover. About 10 items at most, then sections or a settings page. "…" only when
  the item opens a dialog. Destructive items last after a divider, named verb plus noun. Typeahead.
  Focus returns to the trigger. A locked item shows a lock and stays inert.
- **Radix** [S]: `@radix-ui/react-menu` 2.2.4 already keeps a pointer grace area for submenus
  (`isPointerInGraceArea`), so the safe triangle comes free.

**Anatomy [R].** A trigger (ghost or outline button, or "•••"). The content: a search field when
there are more than 10 options, sections with 12/18 muted headings, items with a 16px icon column,
label, optional description line (the row grows to 48), and a trailing Kbd, check or ▸. Destructive
items last, text in `--tone-danger-foreground`.

**Sizes.** Rows `--control-height`: 32 on a mouse, 44 on touch (DESIGN.md: every option in a menu
meets `--touch-target-min`). 200 to 400 wide. 6px padding.

**States.** Active (pointer or arrows) `--interactive-hover`; pressed `--interactive-pressed` on
`instant`; checked shows a check; disabled uses the disabled roles plus the reason in a tooltip or
a lock.

**Keyboard.** ↑↓, Home and End, typeahead when there is no search field, Enter or Space, → opens a
submenu, ← closes it, Esc closes and returns focus.

**Motion.** Opens on `fast` with the enter easing (opacity, 4px), closes on `fast` with the exit
easing.

**Phone.** A bottom `Sheet` under md, height in `svh`. Geist turns its menus into a bottom dialog
too, but at 75 to 80 `dvh` [S], which ban 8 forbids.

**B2 mapping.** Overlay tokens; no accent; each item has a pressed state.

### 3.8 Filter chips

**Best: Linear for the chip, Plane for its place, Geist for the URL.** Linear's filter is property,
operator and value; the property is fixed and the operator and value are edited in place; typing a
value name ("High", "Active") into the filter search adds it without browsing; the main filters
live in the URL [D]. Plane gives filters their own row under the toolbar, with × on each and "Clear
all" [D]. Geist's filter bar writes only its own URL parameters, so removing one pill never clears
other page state [D].

- **Operators.** Linear [D]: is, is not; is either of; for labels includes any, all, neither,
  none; for dates before, after; Today and Yesterday are calendar days, not 24 hours; advanced
  AND/OR groups nest. Plane's free plan has only "is" and, for dates, "between" [D].
- **Groups.** Attio converts a condition to an advanced condition, then to a group with an And/Or
  toggle, and offers "Current user" as a value [D]. Notion nests groups three levels deep [D].
- **GitHub** filters with a typed query field rather than chips [P].

**Anatomy [R].** A 44px filter row under the 48px toolbar, shown only while a filter exists. Each
chip is one control group with segments: [icon and property] [operator] [value, such as "Jules,
Kaleb" or "2 statuts"] [×]. Then "+ Filtre" (ghost, F) and "Effacer" (ghost). While the view
differs from its saved state, "Enregistrer la vue" (secondary) sits at the right (3.10).

**Sizes.** Chips 28 tall on a mouse (`--control-height-compact`) with a 44 hit area on touch; 6px
radius, not a pill (ban 12 keeps `rounded-full` for badges, avatars and dots; Linear's chips are
pills [lin]); 8px segment padding; 1px `--border` between segments.

**States.** Hover and pressed per segment. A segment stays in its hover tone while its menu is
open. A value that no longer exists is struck through with a tooltip saying why.

**Keyboard.** F opens the add-filter menu (Linear [D]). Inside the row, ← → move between segments
and Backspace on a focused chip removes it [R].

**Motion.** A chip appears on `fast` (opacity). Results re-filter with no animation; rows never
slide.

**Phone.** One "Filtres (3)" button opens a bottom `Sheet` with the chips as rows.

**B2 mapping.** Chips are a muted surface: `--secondary` (#f4f1ea) with the card ladder for hover
and press (finding 5). Never the accent.

### 3.9 Display options: group, sort, properties shown

**Best: Linear, with GitHub's sums.** Linear keeps it all in one popover on Shift+V: layout (list
or board, Cmd/Ctrl+B toggles), grouping, sub-grouping, ordering with reverse, show sub-issues, show
empty groups, and the properties each row or card shows [D]. Changes are personal and persist; "Set
as default" makes them everyone's starting point and "Reset to default" returns to it [D]. GitHub
Projects adds field sums in group headers and board columns and a "Slice by" side panel [D]. Plane
and Notion offer the same set (Display; View settings) [D].

**Anatomy [R]**, a 320px popover (Primer's overlay width [pgr]):

1. Disposition: Liste, Tableau, Table, as a `ChoiceGroup` (in the registry, D-49).
2. Densité: Compacte, Normale, Confortable, Atelier, as a `ChoiceGroup`. Compacte is hidden on touch
   (B allows 36px rows on a mouse only).
3. Regrouper par, Sous-groupe, Trier par (with a reverse toggle), as `Select`.
4. Switches: Afficher les groupes vides, Afficher les sous-éléments, Afficher les terminées.
5. Propriétés affichées, as toggle chips. That needs a multi-toggle group, missing from the
   registry.
6. Footer: "Réinitialiser" (ghost) and "Définir par défaut pour l'équipe" (secondary).

**Keyboard.** Shift+V opens it (Linear). Tab moves between groups; arrows inside a `ChoiceGroup`.

**B2 mapping.** Overlay tokens. Density writes `data-density` on the view's root ([b2]). No accent.

### 3.10 Saved views and tabs for views

**Best: GitHub Projects for tabs, Attio for the save choices.** In GitHub Projects each view is a
tab; "New view" sits right of the tabs; sorting, filtering or grouping puts a dot next to the view
name; other people never see unsaved changes; "Save changes" in View options keeps them; dragging a
tab reorders and saves at once [D]. Attio spells out the three outcomes: "Save for everyone", "Save
as new view", "Discard changes", and unsaved changes revert on the next load [D].

- **Linear** [D]: Alt+V saves a filtered list as a view; Today and Yesterday filters roll daily in
  the creator's time zone; views have an owner; you can subscribe to a view.
- **Notion** [D]: tabs show as icon, text or both; extra views fold into "{#} more...".
- **Plane** [D]: "Update View" appears in the filter bar; closing discards unsaved changes.
- **Geist Tabs** [D]: 5 to 7 tabs on desktop, 3 to 4 on a phone; the active tab in the URL;
  switching is instant; a count goes in a badge that disappears at zero, never "(12)" in the title.

**Anatomy [R].** A tab row under the page header, in Primer PageHeader's navigation slot (when it is
present the header loses its bottom border [D]). Underline style: labels 14/21 medium, an optional
count badge, the selected tab marked by a 2px bar and a heavier label (two cues, not colour). An
unsaved view shows a 6px dot after its name with hidden text "modifications non enregistrées". A
ghost "+" (Nouvelle vue) and a "3 de plus" overflow menu end the row.

**Behaviour.** Personal changes apply at once and stay for you. The dot marks the drift. The view's
menu, and a secondary button in the filter bar while it is dirty, offer "Enregistrer pour tous",
"Enregistrer comme nouvelle vue" and "Annuler les modifications".

**Keyboard.** ← → between tabs, activation on focus (views switch instantly). O then V opens a view
switcher (Linear [D]).

**B2 mapping.** The registry `Tabs` is a segmented control (a track with a filled trigger), so view
tabs need an underline variant. The bar uses the selected role, never `--primary`: the accent never
appears in navigation.

### 3.11 Toasts and undo

**Best: Linear for undo, Geist for toast rules, Propel for anatomy.** Linear undoes "almost every
operation", batches included, by Cmd/Ctrl+Z or "Undo" in the command menu; undoing takes you back to
the page and reselects the items; Shift+Cmd+Z redoes [D]. Deleting is undone the same way, with 30
days in "Recently deleted" after that [D]. Primer is the counterweight: it says toasts pose
significant accessibility concerns and points to banners, inline messages and dialogs [D].

- **Geist** [D]: a toast acknowledges an action the person took ("Project archived"). Never the
  only place for a failure that needs fixing: pair a short toast with a persistent row. Field errors
  belong on the field. One toast at the end of a flow, never a running commentary. Completion copy
  is noun plus past participle, never "successfully". Errors are two sentences ending in the next
  step ("Couldn't verify domain. Try again."). The toast verb matches the button verb (Delete
  Project, Project deleted). Undo toasts stay 5 to 10 s with one action labelled exactly "Undo",
  offered only when rollback is safe. The region is polite; assertive only for blocking errors.
- **Propel** (Plane) [S]: bottom right, 16px from the edges, 340px wide; 12px padding; title in
  small medium text, description in extra-small tertiary text; at most three actions (two left,
  one primary right), 24px tall; danger and warning stay 8 s and are announced urgently; loading
  toasts stay until updated. After creating an item Plane's toast links to it [D].
- **Base UI** [D]: default timeout 5000ms; at most 3 visible by default; F6 moves focus into the
  toast region and back.

**Anatomy [R].** A viewport at the bottom end, 16px from the edges plus the safe area, 340px wide
(at most `100vw - 32px`), up to 3 visible with older ones stacked behind. A toast: status icon 16,
title 14/21 medium, optional 12/18 muted description, at most one action ("Annuler", ghost, 28
tall) and a ghost close ×.

**Timing [R].** Success and info 5 s. Undo 8 s, inside Geist's range. An error that needs action
stays until dismissed. The timer pauses on hover and focus (Base UI's page does not say whether it
does). ECHELON's `--task-undo-window` (3s) is a different thing: a change is held 3 s before it is
sent, and undo inside that window sends nothing. Keep it for ticks; use apply-then-reverse
elsewhere.

**Undo must outlive the toast [R].** Ctrl+Z and "Annuler" in the command menu keep working after the
toast leaves, as in Linear. A time limit on the only path to an action needs a way to extend it
(my reading of WCAG 2.2.1).

**Copy (fr-CA).** "Commande archivée", "3 tâches déplacées". "Impossible d'enregistrer la date.
Réessayez." In French "Annuler" means both undo and cancel; show the Kbd hint "Ctrl Z" beside the
undo action so it cannot be read as "close" [R].

**Motion.** Enter on `standard` with the enter easing (up from below plus opacity); exit on `fast`
with the exit easing. Propel's 500ms slide [S] is past the ceiling.

**B2 mapping.** Overlay tokens, `--radius-overlay` (Propel uses its large radius). The undo action
is ghost: a toast never carries the accent. Status icons use tone roles plus words.

### 3.12 Confirmation patterns

**Best: Linear for not needing one, Geist for when you do.** Linear deletes at once and undoes with
Cmd/Ctrl+Z [D]. Plane moves deleted items to a 60-day trash [D] and asks for a click to confirm
archiving [D]. Geist's DestructiveActionModal [D]: a typed gate only when the stakes warrant it (not
for "discard draft"); the title is a statement, never a question; the confirm label matches the
title exactly, never "OK" or "Confirm"; Cancel is renamed when it would be ambiguous ("Keep Turn
Running"); loading disables both buttons; the caller closes the dialog once the call settles and
keeps it open on error for a retry; the irreversible line names the thing. The typed phrase and its
field carry `translate="no"`, `lang="zxx"` and `dir="ltr"` so browser translation cannot break the
match.

**Tiers [R].**

| Tier | When | Pattern | Example |
|---|---|---|---|
| 0 | Reversible, small | Act, toast with "Annuler", Ctrl+Z | Change a status, archive one job |
| 1 | Reversible but bulk, or seen by others | Act, toast naming the count, Ctrl+Z restores all | Move 25 jobs |
| 2 | Recoverable from a trash | A plain dialog: statement title, the consequence, confirm label equal to the title | "Supprimer 3 commandes", then the toast "3 commandes supprimées" |
| 3 | Irreversible, or it leaves the app | A destructive dialog; a typed gate only for high-value records | "Envoyer la facture F-2041" |

NocoDB deletes are always tier 3: the organisation requires explicit approval every time.

**B2 mapping.** The confirm button is `destructive` with `pending` (rule 3), never the accent;
Cancel is outline. `closeDisabled` while the action runs (D-40).

### 3.13 Presence and live updates

**Best: Attio for tables, Notion for documents.** Attio shows other members' avatars in the corner
and, in a table, highlights the cell each one is on in their own colour with their name; the last
write wins; when the connection drops you are told, the open page stays cached, and your edits sync
on return [D]. Notion shows viewers' avatars at the top of the page; clicking one jumps to where
they are; an avatar sits beside the block someone is editing [D]. Plane's pages show avatars at the
top, a coloured cursor with each person's name, and an "offline" badge in the header [D]. Linear
pushes others' changes live [lin]; I found no presence display in its docs (unverified).

**Anatomy [R].**

- A presence stack in the page header: up to 3 avatars of 24px, then "+2". Accessible name: "Aussi
  sur cette page : Jules". Hover or focus opens a list of names.
- On the list, a 2px bar in the person's category colour on the row they have open, with their name
  on hover (Attio's cell highlight, adapted to rows). Never colour alone.
- A live change to a visible row updates in place. Rows never re-sort under the pointer or the
  keyboard highlight; when the order would change, a "2 mises à jour" pill at the top applies them.
- Last write wins. When a field you have open changes under you: "Jules a modifié ce champ",
  inline.
- Offline: a banner in the toolbar with an icon and words; edits are queued.

**Motion.** A changed value may tint once on `fast`; the meta text ("modifiée à l'instant") is the
real signal (ban 23).

**B2 mapping and a conflict.** D-64 says an avatar never stands alone: its name is written next to
it and the avatar itself is `aria-hidden`. A presence stack is avatars without visible names, so it
needs an approved departure, or a stack that writes the names ("Jules, Kaleb").

### 3.14 Board (kanban) cards and columns

**Best: Linear for parity with the list, GitHub for capacity.** Linear's board uses the list's keys
(X, Shift+X, Shift+click), arrows move in two dimensions, Space peeks a card, Alt+Shift+↑↓ sends a
card to the top or bottom, a status change by S lands the card at the top of its new column,
hidden columns still take drops, swimlanes collapse with T, Shift plus the wheel scrolls sideways,
and cards never show descriptions [D]. GitHub Projects sets advisory column limits: the count and
limit sit at the top of the column and are highlighted when exceeded; field sums show in column
headers [D]. Shop Floor needs exactly that for press capacity.

- **Attio** [D]: a checkbox in the card's top left on hover; Shift selects a range within a stage;
  "Collapse cards" shows names only; a collapsed column shows its colour, name and count; a
  time-in-stage counter turns red past its target; calculations at the foot of each stage.
- **Notion** [D]: card size small, medium or large; a card preview from the cover, the page's
  first image or a files property; the grey number beside a column heading is a calculation, the
  count by default.
- **Plane** [D]: dragging a card to another column sets its state.

**Anatomy [R].**

- Column header, 36 and sticky: status icon and name, the count in tabular figures, a limit as "4
  / 6" (over the limit: warning tone, an icon and the word "Plein"), an optional sum ("38 pièces"),
  then ghost "+" and "•••" (Masquer, Réduire, Limite).
- Collapsed column: a 44px strip with the name and count.
- Card: title 14/21 medium, two lines at most; ID in mono 12, muted; display properties as icon
  chips (priority, due, labels, assignee); optional time in stage ("3 j"); an optional garment
  mockup thumbnail (Notion's card preview); no description.
- Swimlanes: sub-group rows with collapsible headers.

**Sizes.** Columns 280 to 320 wide [R]; card padding 12, radius 6, 8 between cards.

**States.** Hover (column ladder), keyboard highlight (ring), selected (checkbox plus the selected
tone and bar), dragging (lifted with `--shadow-3`: the only time a card casts a shadow in
`operations`, because it floats; ban 21 covers resting cards), drop target (a 2px inset
`--interactive-selected-border` outline on the column), over limit.

**Keyboard.** As 3.1, plus arrows in two dimensions and S to move. S and the menus are the
single-pointer alternative WCAG 2.5.7 asks for dragging.

**Motion.** The drop settles on `standard`, and so do the neighbours that make room. Under reduced
motion nothing moves; the card is simply in its new column.

**Empty and loading.** Three card-sized skeletons per column on a cold load. An empty column shows
one quiet line ("Aucune commande") and its "+"; empty columns are hidden unless "Afficher les
groupes vides" is on.

**B2 mapping, and a clash with the card rule.** On the white page a column is a `--muted` well
(#f4f1ea, radius 6, no border) and a card is one step up, white. That is A's rule ("one tone step
off what it sits on"), but upward: [b2] makes every `[data-slot="card"]` stone, which would vanish
into a stone column. The column has to set its cards' tone locally. Dark: the column is the inset
well (#11100e) and the card `--card-surface` (#211e1a). Proposed tokens: `--board-column`,
`--board-card`. The card is a `Pressable` with the stretched target (finding 2).

### 3.15 Date pickers and relative dates

**Best: Geist for the picker, Linear for due status, Geist and Attio for display.** Geist's Calendar
[D]: presets for common choices; min and max set to the valid window; the trigger keeps showing the
chosen value, never falling back to a placeholder; the popover remembers the range when reopened;
arrows move by day, Shift+arrows by week, Page Up and Page Down by month; each change is announced
politely; presets are real buttons. Linear's due date icon turns orange as the date approaches and
red on the day or after [D, 2020]. Notion's picker adds "Remind", "End date", "Include time", "Date
format & timezone" and "Clear" [D]; typing `@today` or `@remind tomorrow` inserts a date or a
reminder, and reminders turn red when they reach today or pass [D]. Geist's RelativeTimeCard shows
"2m", "5h", "Yesterday" and opens a hover card with the absolute time in UTC and local time [D].
Attio lets each date column show absolute or relative values ("in 3 days") [D]. A Linear staff reply
on Reddit says typed phrases work in the due date field [T, low].

**Anatomy [R].**

- Trigger: a chip in a row, a full-width ghost in the sidebar, showing "ven. 19 déc." or "Demain";
  empty: "Ajouter une échéance".
- Popover, 280 wide: a text field first ("Demain, vendredi, 19 déc., +3j") with a live line under
  it ("vendredi 19 décembre 2026"); preset buttons (Aujourd'hui, Demain, Lundi prochain, Dans 1
  semaine); a month grid; a footer with "Effacer" and optionally "Inclure l'heure" and "Rappel".
- Grid: 7 columns, weeks start on Sunday for fr-CA (Intl `weekInfo.firstDay` is 7 [S]); day cells
  32 on a mouse and 44 on touch; today ringed and bold; the chosen day in the selected tone; days
  outside min and max disabled.
- A start and a due date are two fields (Plane's meta row has both [D]).

**Keyboard.** Arrows, Shift+arrows, Page Up and Page Down (Geist); Home and End for the week's ends;
Enter picks; Esc closes. The text field comes first in focus order.

**Due status [R].** Neutral; "Bientôt" (within 2 days: warning icon and word); "Aujourd'hui" and
"En retard" (danger icon and word). Colour alone is ban 11. Finished items drop the status.

**Relative display.** `Intl.RelativeTimeFormat('fr-CA', { numeric: 'auto' })` gives "hier",
"demain", "il y a 5 minutes", "dans 2 semaines" [S]. Relative up to 7 days, absolute after ("11
déc. 2026"), as Geist does for dates past 7 days [D]. Hover or focus shows the absolute date and
time. Figures tabular.

**Motion.** Changing month swaps the grid, with at most a `fast` fade; nothing slides.

**Not verified.** How well a French natural-language parser handles fr-CA. Start with presets,
typed absolute dates and a "+3j" shorthand.

**B2 mapping.** Overlay tokens, day cells radius 6, the chosen day in the selected role, never
`--primary`.

### 3.16 Keyboard hints (kbd) and tooltips with shortcuts

**Best: Geist for the Kbd, Propel for its semantics, Linear for teaching.** Geist's Kbd [D] takes
modifiers as props and swaps ⌘ for Ctrl on Windows and Linux, so nobody hard-codes "Cmd"; one key
per element; a small size for menu rows, command items and table cells; punctuation stays outside
the element so screen readers do not read it as a key. One dense use in the shipped CSS sets kbd to
20px tall, at least 20 wide, radius 4, 12px text [S]. Propel's Shortcut is `aria-hidden`; the real
`aria-keyshortcuts` goes on the control it describes [S]. Linear shows shortcuts in its menus so
people learn them [D], and a third-party teardown says its shortcut tooltips light up the modifier
keys already held [T].

**Tooltips.** Geist [D]: a tooltip says why, not what; it opens on hover and on keyboard focus;
never wrap a labelled input in one; an icon-only trigger keeps its own `aria-label`; Escape closes
it; touch users cannot reach anything that only a tooltip reveals. Timing disagrees with itself:
the docs say about 150ms before it shows; the shipped CSS fades it in over 100ms after a 400ms
delay, with a "faster" variant after 100ms [S]. Radix Tooltip 1.4.4 defaults to a 700ms delay and
skips the delay for 300ms while moving between triggers [S].

**Shortcut lists.** Plane: Cmd/Ctrl+/ [D]. Attio: `?`, then Shortcuts [D]. Linear: `?` [P].

**Anatomy [R].**

- Kbd: Geist 12/16 medium with tabular figures, 20 tall, at least 20 wide, 0 4 padding,
  `--radius-sm`, on `--muted` in `--muted-foreground`. Mac shows glyphs (⌘ ⌥ ⇧ ⌃); Windows shows
  words, in French "Ctrl", "Alt", "Maj". A sequence reads "G puis X".
- Tooltip: the label, then a Kbd group, on one line.

**Timing [R].** Open after 400ms, then a `fast` fade; skip the delay for 300ms between toolbar
buttons. No motion role covers a hover-intent delay today: it needs a new token (such as
`--motion-delay-tooltip`) and the owner's approval.

**Touch.** No tooltips and no shortcut hints on a coarse pointer.

**Layouts.** Bind shortcuts by `event.key` (the character), not the physical key, so `/` and `?`
work on Canadian French layouts (where they sit was not checked).

**B2 mapping.** The registry Tooltip already uses the popover role, a border and `--shadow-3`; it
needs a shortcut slot. Tooltip radius stays 6 (Geist's tooltip is 6 [S]), not the 12 of menus.

### 3.17 Breadcrumbs and page headers

**Best: Primer PageHeader for anatomy, Linear for consistency.** Primer's PageHeader [D] has a
context area whose parent link shows on narrow screens; title sizes medium (the default), large
(for content people write, such as issues) and subtitle (when a title already exists on the page);
leading and trailing visuals (an icon, a "Beta" label); actions; a description; and a navigation
slot for tabs that removes the header's bottom border. Linear's 2026 refresh made headers,
navigation and view controls the same on projects, issues, reviews and documents, because share,
copy link and open PR had drifted around [D]; header and view bar are 44 each with 28px controls
[lin S]. Plane's work item header is a breadcrumb of project and ID, then subscribe, copy link and
"•••" [D]. Geist's Breadcrumbs come in a text and a menu variant, where a crumb opens a menu of its
siblings [D].

**Anatomy [R].**

1. A 48px row (`--toolbar-height`): the breadcrumb "Commandes / CMD-1042" at 14/21, ancestors as
   muted links, the current item in the foreground colour and not a link (`aria-current="page"`),
   "/" separators hidden from screen readers; a crumb with siblings opens a menu. On the right:
   presence, copy link, "•••" (ghost), then the page's one accent if it has one.
2. Record pages: the title (h1, 24/32 at 600, editable: Primer's "large"), a leading status icon,
   a trailing badge ("Brouillon").
3. Optional: a description line ("Créée par Jules · il y a 3 j").
4. Optional: view tabs (3.10), which replace the bottom border.

**Narrow.** Under md the breadcrumb becomes a parent link "← Commandes" with a 44 hit area (Primer's
ParentLink), actions fold into "•••", and the title wraps to two lines, then truncates.

**Keyboard.** The breadcrumb is a `nav` with `aria-label="Fil d'Ariane"`.

**Name clash.** The registry's `PageHeader` (D-52) is the `presentation` header: the lockup and one
action. `operations` needs its own component, such as `AppShellHeader`, not a variant of it.

**B2 mapping.** The header sits on the white page with a 1px `--border` under it unless tabs follow.
No fill band, in the spirit of A's cards.

## 4. One keyboard map (proposed)

| Keys | Action | Linear | Plane | Attio | Notion |
|---|---|---|---|---|---|
| Cmd/Ctrl+K | Command menu | yes [D] | yes [D] | quick actions [D] | search [D] |
| / | Search | yes [D] | focus search [D] | yes [D] | |
| ? | Shortcut list | yes [P] | Cmd/Ctrl+/ [D] | yes [D] | |
| C | Create | yes [D] | N then I [D] | | |
| G then a letter | Go to a place | G then I, G then X [D] | G then H, I, X... [D] | | |
| O then a letter | Open a picker of views, users, favourites | O then V, U, F [D] | O then V, P... [D] | | |
| ↑↓ or J K | Move the highlight | yes [D] | | arrows across cells [D] | arrows [D] |
| X / Shift+X | Select / select a range | yes [D] | | | Shift+click [D] |
| Cmd/Ctrl+A | Select all | yes [D] | | | |
| Space | Peek | yes [D] | | | |
| O (Enter in Notion) | Open | O [D] | | | Enter [D] |
| S A I P L | Status, assignee, me, priority, labels | S A I P [D], L [P] | S A I P L [D] | | |
| Shift+D | Due date | yes [D] | | | |
| F | Filter | yes [D] | | | |
| Shift+V | Display options | yes [D] | | | |
| Cmd/Ctrl+B | List or board | yes [D] | sidebar [D] | | |
| Alt+V | Save as a view | yes [D] | | | |
| Cmd/Ctrl+Z, Shift+Cmd/Ctrl+Z | Undo, redo | yes [D] | | | |
| Esc | Clear selection, close | yes [D] | | | yes [D] |

Plane uses Cmd/Ctrl+B for the sidebar where Linear uses it for the layout. Pick Linear's meaning and
put the sidebar on Cmd/Ctrl+\\ [R]. Every single-letter key needs a setting to turn it off (WCAG
2.1.4).

## 5. Conflicts with UDesign rules, and open questions

1. **Rule 2 and nested controls.** A row or card with pickers inside cannot be one `Pressable`. A
   stretched-target rule or a `ListRow` primitive is needed (finding 2).
2. **D-64 and presence.** An avatar never stands alone; a presence stack does (3.13).
3. **Ban 14 and unknown values.** Geist writes an em dash for an unknown value. UDesign writes a
   word.
4. **Motion.** Geist's overshoot overlays and Propel's 500ms toasts do not map onto the roles. Use
   `fast` for menus and tooltips, `standard` for panels, dialogs and toasts.
5. **No hover-intent delay token** for tooltips and hover cards (3.16).
6. **B2's `--peek-width` (20rem)** is too narrow for a peek with a description and activity (3.2).
7. **B2's card rule and boards.** Cards in a stone column must go white (3.14).
8. **B2's ladder is scoped to cards only.** Chips, group headers and columns need it too
   (finding 5).
9. **Tabs.** The registry `Tabs` is a segmented control; view tabs need an underline variant whose
   bar uses the selected role (3.10).
10. **"Annuler" means undo and cancel** in French (3.11).
11. **Optimistic edits and rule 3.** An optimistic edit does not await, so it meets ban 15, but the
    revert on failure is part of the contract and needs a spec and a test.
12. **Found in passing.** `TabsTrigger` uses `disabled:opacity-50`; DESIGN.md "Interaction states"
    says opacity alone is not a complete disabled treatment.

## 6. Suggested build order [R]

Each step starts as a showcase page and needs the owner's visual approval (AGENTS.md).

1. Overlay base: `Popover`, `DropdownMenu` (search, submenus, Kbd slot), `ContextMenu`, `Kbd`, a
   shortcut slot on `Tooltip`.
2. `ListRow` with the stretched target, the highlight and selection model, the bulk bar.
3. Property pickers: status, person, labels, date.
4. `CommandMenu` on cmdk inside `Dialog`.
5. `Toast` with undo, and a Ctrl+Z undo stack.
6. Filter bar, display options, view tabs (the underline `Tabs` variant).
7. Peek, the record page layout, `AppShellHeader` with breadcrumbs.
8. Board.
9. Presence.

## 7. What I could not verify

- Linear's due-date and keyboard-shortcut docs pages now return 404; Shift+D comes from a search
  result quoting them. L for labels and `?` for the shortcut list in Linear are product knowledge.
- Linear's presence display, its toast placement and whether its pickers show digit shortcuts.
- Notion's bulk edit bar: third-party guides disagree on where it appears
  ([notionapps](https://www.notionapps.com/blog/notion-bulk-edit-2025/)). Notion's "Relative" date
  format comes from a third-party tutorial
  ([guideflow](https://www.guideflow.com/tutorial/how-to-set-relative-date-format-in-notion)).
- GitHub Projects' typed filter field and GitHub's label picker applying on close.
- Whether Base UI toasts pause on hover or focus.
- Pixel sizes for Attio, Notion and Plane's bulk bar; Linear's board column width.
- How well a French natural-language date parser handles fr-CA, and where `/` and `?` sit on
  Canadian French keyboards.
- Geist's tooltip delay: the docs (about 150ms) and the shipped CSS (400ms) disagree.

## 8. Sources

**Linear**
- Select issues, editing, moving: https://linear.app/docs/creating-issues
- Display options: https://linear.app/docs/display-options
- Filters: https://linear.app/docs/filters
- Board layout: https://linear.app/docs/board-layout
- Custom views and peek: https://linear.app/docs/custom-views
- Assigning (properties sidebar, A, I): https://linear.app/docs/assigning-issues
- Delete and archive: https://linear.app/docs/delete-archive-issues
- Due dates (now 404, seen in search): https://linear.app/docs/due-dates
- Changelog, issue selection (2020-10-13): https://linear.app/changelog/issue-selection
- Changelog, undo actions (2020-10-07): https://linear.app/changelog/undo-actions
- Changelog, due dates (2020-10-22): https://linear.app/changelog/due-dates
- Changelog, UI refresh (2026-03-12): https://linear.app/changelog/2026-03-12-ui-refresh
- A calmer interface (2026-03-12): https://linear.app/now/behind-the-latest-design-refresh
- How we redesigned the Linear UI (2024): https://linear.app/now/how-we-redesigned-the-linear-ui
- Invisible details, contextual menus (2020-09-17): https://linear.app/now/invisible-details
- Staff reply on typed due dates [T, low]: https://www.reddit.com/r/Linear/comments/1gdtfd6/
- Shortcut tooltips teardown [T]: https://unsung.aresluna.org/linears-visual-key-feedback

**Plane**
- Bulk operations: https://docs.plane.so/core-concepts/issues/bulk-ops
- Layouts: https://docs.plane.so/core-concepts/issues/layouts
- Display options: https://docs.plane.so/core-concepts/issues/display-options
- Filters: https://docs.plane.so/core-concepts/issues/visualise_filter
- Views: https://docs.plane.so/core-concepts/views
- Power K: https://docs.plane.so/core-concepts/power-k
- Keyboard shortcuts: https://docs.plane.so/support/keyboard-shortcuts
- Work item details: https://docs.plane.so/work-items/work-item-details
- Create and manage work items: https://docs.plane.so/work-items/create-and-manage-work-items
- Pages collaboration: https://docs.plane.so/pages/collaboration
- Propel 0.9.14 toast: https://unpkg.com/@makeplane/propel@0.9.14/dist/elements/toast/variants.js and https://unpkg.com/@makeplane/propel@0.9.14/dist/components/toast/toast.js
- Propel 0.9.14 shortcut: https://unpkg.com/@makeplane/propel@0.9.14/dist/components/shortcut/shortcut.js
- Plane toast manager: https://github.com/makeplane/plane/blob/preview/packages/blocks/src/toast/toast-manager.ts

**Attio**
- Navigating, shortcuts: https://attio.com/help/reference/productivity-collaborating/navigating-your-workspace
- Filter and sort views: https://attio.com/help/reference/managing-your-data/views/filter-and-sort-views
- Table views: https://attio.com/help/reference/managing-your-data/views/create-and-manage-table-views
- Kanban views: https://attio.com/help/reference/managing-your-data/views/create-and-manage-kanban-views
- Records and preview: https://attio.com/help/reference/managing-your-data/records/create-and-view-records
- Redesigned record pages (2026-10-29): https://attio.com/changelog/2026/redesigned-record-pages
- Real-time updates: https://attio.com/help/reference/productivity-collaborating/real-time-updates
- Bulk updating: https://attio.com/help/reference/managing-your-data/lists/bulk-updating-lists

**Notion**
- Views, filters and sorts: https://www.notion.com/help/views-filters-and-sorts
- Boards: https://www.notion.com/help/boards
- Database properties: https://www.notion.com/help/database-properties
- Layouts: https://www.notion.com/help/layouts
- Keyboard shortcuts: https://www.notion.com/help/keyboard-shortcuts
- Reminders: https://www.notion.com/help/guides/reminders-and-mentions
- Collaboration: https://www.notion.com/help/collaborate-within-a-workspace

**Vercel Geist**
- Component pages: https://vercel.com/geist/command-menu, /menu, /context-menu, /toast, /tooltip,
  /keyboard-input, /calendar, /relative-time-card, /filter-params, /multi-select, /combobox, /tabs,
  /breadcrumbs, /empty-state, /skeleton, /destructive-action-modal,
  /destructive-confirmation-input, /context-card, /entity (all under https://vercel.com/geist/)
- Shipped CSS (popover rows, radii, motion, kbd sizes; the file name changes with each deploy):
  https://vercel.com/vc-ap-b3331f/_next/static/immutable/chunks/3mhfwyrzaxpds.css

**GitHub and Primer**
- Toasts: https://primer.style/accessibility/toasts/
- Messaging: https://primer.style/product/ui-patterns/notification-messaging/
- SelectPanel: https://primer.style/product/components/select-panel/
- PageHeader: https://primer.style/product/components/page-header/
- Managing views: https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/managing-your-views
- Board layout: https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-board-layout

**Libraries and standards**
- Base UI toast: https://base-ui.com/react/components/toast
- Radix Menu 2.2.4 (grace area): https://unpkg.com/@radix-ui/react-menu@2.2.4/dist/index.mjs
- Radix Tooltip 1.4.4 (delays): https://unpkg.com/@radix-ui/react-tooltip@1.4.4/dist/index.mjs
- WCAG 2.1.4 Character key shortcuts: https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html
- WCAG 2.2.1 Timing adjustable: https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html
- WCAG 2.5.7 Dragging movements: https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html
