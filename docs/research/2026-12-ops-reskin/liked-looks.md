# Three looks Kaleb reacted to, plus GlobalVision operations: concrete values

The token values come from `C:/Users/Kaleb/WEBDEV/udesign-design-system/dist/tokens.css`. Presentation is lines 5-217, operations is lines 219-301, and the task scenario is lines 590-628.

| Token | Presentation | Operations |
|---|---|---|
| radius sm / md / lg | 7 / 10 / 16px | 0 / 0 / 0 (pill 999 in both) |
| `--border` | #e4ded0 (light) | #d6cdb9 (the strong color); `--border-strong` becomes #8a8172 |
| background / card | cream #f4ece1 / white | panel #f4f1ea / white; sidebar is white |
| hover / pressed | #efe9dd / #e4ded0 | #e4ded0 / #d6cdb9 (one step heavier) |
| shadow-1 / shadow-2 | soft / `0 8px 24px -14px rgba(27,27,27,.28)` | none / none (shadow-3 only on overlays) |
| type (display, h1, h2, h3, body) | 56, 40, 28, 20, 16px; display in Montserrat 900 | 24, 20, 17, 15, 14px; all Geist |
| figures | Geist, normal | JetBrains Mono, tabular |
| `--surface-padding` | unset, so card 24px and table cell 16px | 12px |
| controls | 44px, 36px compact | the same, and 36px inside the toolbar on a mouse |

---

## A. ECHELON in GlobalVision (task scenario, D-65)

**Files**
- Layout: `C:/Users/Kaleb/WEBDEV/globalvision/app/[lang]/echelon/layout.tsx`, which sets `data-scenario="task"`.
- Frame and side menu: `components/echelon/shell/echelon-shell.tsx` and `shell/echelon-rail.tsx`.
- Rows: `rows/task-row.tsx`, `rows/row-group.tsx`, `rows/marks.tsx`.
- Today screen: `today/today-view.tsx` and `today/today-header.tsx`.
- Detail panel: `panel/detail-panel.tsx`. Question card: `today/ask-card.tsx`. Tick box: `components/ui/task-check.tsx`.
- The decision: `udesign-design-system/docs/v2/DECISIONS.md` lines 1638-1706.

| Dimension | Value |
|---|---|
| Radius | `--task-radius` 6px on rows, menu entries, title buttons, capture field, question cards, menus, toast and scope pills. The scope switch track is 9px (6+3). Status cells, `kbd` and the "recommended" chip are a raw 4px. Dots and the owner disc are round. Panes and frame stay 0. |
| Row height | Task row 48px (`--task-row-height`). Menu entry 40px (44px on touch). Records entries 36px. Group heading 32px. Projects table: header 32px, cells 47px. Panel steps 40px. |
| Padding | Content is centred at 46rem max (54 and 64rem on some views), 16px side padding (24px from md), 8-16px top, 64px bottom. Side menu: 8px sides, 12px top and bottom, entries 12px with a 12px icon gap. Rows: 44px tick column, 8px right. Groups are 24px apart. Question card: 16px by 12px. Panel: 16px sides, sections 24px apart. |
| Type | Today title 24px, weight 650. Row title 15px regular. Meta and group headings 13px. Menu 14px (current entry semibold), menu labels 12px muted. Panel title 20px/650. Panel prose 15px, relaxed line height, max 62ch. Owner initial 11px. |
| Separation | Mostly background, not boxes. The row divider is a `--border` hairline at 60% opacity that starts after the tick column and hides on hover or selection. Hover is a fill. Selected is the accent wash plus a 2px left bar in accent-deep. The current menu entry is a card fill plus a 1px inset ring. The side menu has 1px on its right, the panel 1px on its left. Only the question card is boxed, with a 3px left edge. |
| Colors | Operations neutrals. Category hues: teal #0f7a6c, cobalt #2e5fbf, magenta #b03a86, olive #6a7414. Priority #c4321f. Brass "all clear" mark #8a6230. Overdue uses the warning foreground #6f4700. The Dev space has a sunken background and a 3px olive top edge. |
| Figures | Counts in Geist with tabular figures (departure 5). Codes stay mono. |
| Layout | GlobalVision sidebar (16rem, or a 4rem icon rail) + toolbar + ECHELON side menu 13.5rem + content + detail panel 18-22rem from 1080px. The panel is a sheet below 1080px and full screen on a phone, where the side menu becomes bottom-bar destinations. |
| Density | Comfortable. At most 4 things per row: tick, title, up to 2 marks, and the owner initial on hover only. Never code, status, executor, tags or age. Empty groups and zero counts are not drawn. |

**How it departs from plain operations:** all 12 D-65 departures. The main ones are 6px rounding, the category hue family, 48px rows with 15px titles, Geist counts, a second-level side menu, the two-control row and the new `TaskCheck`.

**Local styling beyond the scenario tokens**
- Weight 650 (not a token).
- 13px meta and 15px prose sizes (not type roles).
- 46/54/64rem content widths.
- The 3px Dev top edge and the 3px question-card edge.
- The 60%-opacity divider.
- Raw 4px radii and the 9px switch track.
- 22px owner disc and 10px dots.

**Reads well**
- Separation by fill and hover instead of a box around every row. Dividers are partial and fade on hover.
- A single centred 46rem reading column with a clear title, so nothing stretches across 1900px.
- Rows say at most 4 things.
- Rounding lives on touchable things only. That is the "round it a bit" Kaleb is asking for, already proven.
- Colour carries meaning (kind of work), always next to a word.

**Reads badly**
- It is an island. Everything is local Tailwind, with raw 650, 13px and 4px values, so other tools cannot reuse it.
- Inconsistent inside itself. `rounded-md` and `rounded-lg` map to the 0 radius in `globals.css` (lines 43-52), so the capture composer cards, the notice box and the health toggles are square while rows are 6px (`capture-composer.tsx` lines 488 and 705, `echelon-notice.tsx` line 13).
- Up to 4-5 columns on wide screens: GlobalVision sidebar, ECHELON side menu, content, panel. That is nested navigation.

## B. Shop Floor

Shop Floor is not on disk. It is a claude.ai artifact, slug `65108b3e-7731-4163-b53c-a82364d3a667`, live version `1797000910-759d`, owned by another organization (Kaleb is an invited editor). Its ECHELON items are ECH-451, 514 and 518. I read it with `read_shared_artifact`. It pins `data-design="presentation"` and inlines tokens v3.9.0. Its own CSS comment calls it "a proposal, not a ratified scenario".

| Dimension | Value |
|---|---|
| Radius | Job cards and operator cards 16px. Panels, editor, supply list, segmented switch and count tiles 10px. Risk and warning strips, tick box and thumbnails 7px. Chips, steps and buttons over images are pills. |
| Row / target heights | Everything at least 44px. Tabs 56px. Operator stepper 60px. Operator bar buttons 56px. Count tiles 92×84px (76×72 on a phone). Close button 48px. |
| Padding | Page sections 32-64px per edge, head 24px, content column 72rem max. Jobs grid: cards at least 20rem, 12px gap, 16px inside. Blocks 32px apart, 16px within. Panel sections: 24px top padding over a rule. Supply rows 8px by 16px. Operator body 16px, 52rem max. |
| Type | Body 16px Geist, hints 14px. Page title Montserrat 900, 28-40px. Job name 17px bold. Badges 12px semibold pills. Operator step heading Montserrat 800, 22-30px. Count numerals 32-36px bold. Current tab bold with a 3px underline. |
| Separation | Cards with a 1px light border (#e4ded0). Only the panel card, summary strip and image buttons get shadow-2; job cards have none. Rules between sections. Sunken background for edit mode. Tone surfaces for state (success, warning, danger). Category cards get a 3px top edge in their hue. |
| Colors | Cream page, white cards, accent once ("New job"). Tones for state. Entity hues for clothing, DTF and supplies. Red only for "bought before payment". |
| Figures | Geist (presentation), tabular where marked. |
| Layout | No sidebar. Page header (logo, language switch, New job), head with search and an owner switch, sticky tab bar, then at 1024px and up a list (23rem) beside a sticky job panel. On a phone the job replaces the list. No modals. The operator screen is full viewport: top bar, 5-step stepper, body (two panes in landscape), bottom bar with Back, action, Next. |
| Density | Low to medium. A job card is about 4 lines: name and badge, meta, what holds it, risk. |

**Presentation traits it uses:** Montserrat display, rounded cards, a cream field, 16px body, generous section spacing, 44px+ targets. It uses shadow sparingly.

**What Kaleb likely enjoyed**
- Statuses in words ("what holds a job", worked out, never set by hand).
- One look per kind of control: one accent, an outlined verb-first next step, text links for helpers.
- List and detail side by side, no popups.
- Big honest targets.
- Colour only where it means something.
- The stepper and bottom action bar.

**Reads badly for an admin dashboard**
- 32-64px section padding and a 40px Montserrat 900 title waste a desktop screen.
- 16px body and 16px card padding make long lists long.
- It is all hand-written CSS outside the registry, with about 1,200 inlined token lines.
- The page scrolls inside a header and tab stack, not a fixed app frame.

## C. Boutique, participant screens (presentation)

**Files** (`C:/Users/Kaleb/WEBDEV/udesign-boutique`)
- `participant.html` pins `data-design="presentation"`.
- `src/app/participant/ShopHome.tsx`, `HomeHead.tsx`, `CartSheet.tsx`, `Frame.tsx`.
- `src/app/styles/participant.css`.
- Rules: `docs/appearance.md`.
- The organizer and staff side (`src/app/operations/`, `operations.html`) uses the operations profile and is not this look.

| Dimension | Value |
|---|---|
| Radius | Product tiles 16px. Buttons, inputs and size choices 10px. Badges pills. Colour swatches 28px circles. |
| Heights | Buttons and inputs 44px. Bottom cart bar at most 72px plus the safe area. Cart thumbnails 4rem. |
| Padding | Sections clamp(32px, 8vw, 64px) per edge. Head to first band is 64px. Column 72rem max, 16px gutter (32px from 640px). Tile body 12px (16px from 640px). Cart lines 12px over rules. |
| Grid | 2 columns with a 12px gap under 640px, 3 columns with a 24px gap from 640px, 4 columns from 1024px. |
| Type | Boutique name in display Montserrat 900, 40px→56px, line height 1, -0.025em. Product name h1 28→40px. Section h2 28px extrabold. Body 16px/1.6, greeting medium, muted lines at 52ch max. Tile name semibold, brand 12px muted, price 14px semibold. |
| Separation | Elevation and space. Tiles have a 1px light border, white, shadow-2. Bands are white with a 1px top and bottom border on the cream page. Cart lines use rules. |
| Colors | Cream #f4ece1, white, one accent per sheet, tone-family alerts, info badges. |
| Figures | Geist. |
| Density | Low, photo-led. |

**What reads as fun**
- Big confident Montserrat name.
- Photo-first square tiles floating on a soft shadow.
- Swipe gallery, swatches, 0.97 press-scale motion.
- Warm cream with lots of air.
- A single bottom bar that says where the order stands.

**Badly for admin**
- 4 items per row, display type at 56px, and 64-128px between sections.
- A scrolling page instead of fixed panes. Nothing is tabular.

## D. GlobalVision plain operations screens

**Frame** (`app/[lang]/layout.tsx`, `components/app-toolbar.tsx`, `components/ui/sidebar.tsx`): a white 16rem sidebar (4rem icon rail) with a strong-color border, a toolbar with breadcrumbs plus a page slot, and one scrolling pane on the panel-colored background.

| Screen | Values |
|---|---|
| **Leads queue**: `app/[lang]/communications/leads/page-client.tsx`, `components/leads/data-table/*`, `components/leads/dashboard/daily-briefing.tsx` | **Toolbar:** Refresh, Notes, Stats, a List/Map switch, a Vendor select, New Lead, Pipeline guide and Settings, with 4 vertical separators; labels drop to icon-only below a container width. **Briefing strip:** a card at least 105px tall, 10px labels, mini cards 95px tall. **Table:** a bordered box, sticky 12px header, cells 6px by 8px at 14px tight line height, 44px row minimum, **8 columns**, plus 10px secondary text, 10px badges, mono phone numbers, column-resize handles and pagination. Body padding 16px. |
| **Shop project detail**: `components/shop/projects/project-view.tsx` | 5xl width max, 16-24px padding. **4 stacked square cards:** header, Overview, Client and lead, Activity. Each has a 1px #d6cdb9 border and 12px padding. Overview alone holds **5 sub-sections** (lifecycle, flags, dates panel, holds panel, tags), each with a 14px semibold h3 over 14px and 12px text. Mono project number, entity icon tile. |
| **Production cost calculator**: `app/[lang]/finance/production-cost-calculator/page-client.tsx` (1,548 lines) | Two columns: a 420-520px form column and results, 16px gap, 16px padding with 128px at the bottom. One `JobManagementCard` with about 90 props: job, stitch runs, apparel, threads, extras and profit, all stacked. Across `components/production-cost`, `components/shop/projects` and `components/leads`: `border` 279 times, `text-xs` 234, 10-11px text 63. |

**Why it feels "too much"**
1. **Box inside box inside box.** Card borders, table border, pane hairline and input borders all use the strong #d6cdb9. Zero shadows means the borders are the only hierarchy, so every region reads as a spreadsheet cell.
2. **0 radius erases what authors wrote.** There are 530 `rounded-*` uses outside ECHELON, and all of them collapse to 0 through the mapping in `globals.css` (lines 43-52).
3. **Tiny type.** 210 uses of 9-11px text outside ECHELON (102 at 10px, 87 at 11px, 21 at 9px); the worst files are `lead-detail-sections.tsx`, `production-costs/page.tsx` and `notifications-manager`. The flat scale (20/17/15/14) ranks headings by weight only, so nothing stands out.
4. **Mono everywhere.** 294 `figure` uses and 57 `font-mono` make dates, phone numbers and quantities visually louder and wider than the words around them.
5. **12px padding** next to a 14px body and 10px labels feels cramped. Contained, but airless.
6. **Toolbar crowding.** 8-10 controls with separators, then labels disappear into icons.
7. **Too many regions per screen.** Leads has 5: sidebar, toolbar, briefing strip, table, pagination. The calculator has 2 columns of stacked cards. A project page has 4 cards and 5 sub-panels.
8. **Three surface tones plus borders.** Panel background, white card and a white sidebar, with heavy hover (#e4ded0) and pressed (#d6cdb9) fills.

Uppercase is not the problem: only 3 uses.

---

## Side by side

| | A. ECHELON (task) | B. Shop Floor | C. Boutique participant | D. GlobalVision operations |
|---|---|---|---|---|
| Radius | 6px on touchables; panes 0; some stray 4px | 16 cards / 10 panels and controls / 7 small | 16 tiles / 10 controls | 0 everywhere (pills only) |
| Row / target height | 48px rows, 40px menu entries | 44px min; tabs 56; operator 56-60 | 44px controls | 44px min; dense tables about 44px |
| Body size | 15px titles, 13px meta, 14px menu | 16px (14px meta) | 16px/1.6 | 14px, many 10-12px labels |
| Headings | 24px/650, 20px panel | Montserrat 900, 28-40px | Montserrat 900, 40-56px | 20/17/15px, weight only |
| Padding | 16-24px sides, 46rem column, groups 24px apart | sections 32-64px, cards 16px | sections 32-64px (up to 128 between full sections), tiles 12-16px | 12px in cards and cells, 16px page |
| Border weight | `--border` (#d6cdb9) at 60% on partial dividers; few boxes | 1px light #e4ded0 | 1px light #e4ded0 | 1px strong #d6cdb9 on every container |
| Separation method | Fill on hover and selection, partial hairlines, left bar | Rounded bordered cards, rules, tone fills, sparse shadow | Elevation (shadow-2) and space | Borders only, flat |
| Figure font | Geist tabular (codes mono) | Geist | Geist | JetBrains Mono tabular |
| Density | Comfortable, at most 4 things per row | Low to medium | Low, photo-led | High: 8-column tables, 5+ regions |
| Layout | Side menu + 46rem column + side panel (inside the GlobalVision frame) | Header + tabs + list/detail split; full-screen operator mode | Scrolling page, bands, tile grid | Sidebar + toolbar + one pane of stacked cards or tables |

The patterns that transfer best to a new operations profile:
- From A: 6px on touchables, background-and-hover separation, rows with at most 4 parts, a readable centred column, Geist tabular counts.
- From B: words-first status, list and detail without modals, one verb-first next step per item, light borders on lightly rounded cards.
- From C: the softer #e4ded0 border and selective shadow-2 for the few things that should lift.

The Shop Floor page has an HTML comment telling agents to read its AGENTS.md before writing to the board. I wrote nothing and ignored it.