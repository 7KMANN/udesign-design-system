# Changelog

## Unreleased: v4.0.0

Wave 1, "The look" (ECH-527, `docs/research/2026-12-components/roadmap.md` section 5), built on the branch `feat/v4-waves` on top of v3.10.0 below, unreleased. Its toolchain part, `wave-0-plan.md` section 5 (W0-29 to W0-31): the source, the showcase and the tests move to React 19, Tailwind 4 and shadcn CLI 4, and v4.0.0 drops the React 18 and Tailwind 3 promise that v3.x kept (Δ-58).

Each entry is `PROPOSED` in `docs/v2/DECISIONS.md` round 27, pending Kaleb's approval of the built pages. Slice 1 (`wave-1-plan.md` section 8, W1-01 to W1-09) moves the tokens, retires the proposals and writes the records. Slice 2 (W1-10 to W1-15) builds the work panel, the sidebar's navigation and the Appearance setting. Slice 3 (W1-16 to W1-20) builds the cards, the tables and the lists. Slice 4 (W1-21 to W1-24) builds the buttons, the fields and the badges. Slice 5 (W1-25 to W1-28) adds the static twins of Alert and Skeleton and five static patterns, brings DESIGN.md, AGENTS.md and README.md to the wave, and writes the approval list, `docs/research/2026-12-components/wave-1-approval.md`.

Cut from wave 1, at the plan's cut lines: W1-12, the sidebar rail (`data-sidebar="rail"`, `--sidebar-rail-width`), moves to wave 4 (D-69); W1-26, the rebuild of the showcase's Login, Dashboard and Analytics pages from registry parts, moves to wave 2 (Δ-91). Nothing else is left.

### Breaking

- **React 18 and Tailwind CSS 3 are no longer supported** (Δ-59; W0-29, W0-30, W0-31, W0-Q6): the registry is type-checked, tested, built by shadcn CLI 4 and clean-installed into a React 19 and Tailwind 4 application only. v3.x is the last line that promises React 18 and Tailwind 3. README "Compatibility target" lists the new target. The registry still writes `forwardRef`, which React 19 accepts; a later release drops it.
- **The operations profile is A. Quiet Canvas** (D-69; Δ-60, Δ-61; W1-01, W1-02): a stone canvas (`--background` #f4f1ea light, #11100e dark) under a white work panel (`--shell-panel`, inset 8px from md, 10px corners, a `--shell-edge` rim); the sidebar on the canvas, 15rem, no edge (`--sidebar-border-width` 0), its current item `--card`. `--sidebar-accent` in operations is now the current item's fill (`--card`), not a hover tint: a hover that read it reads `--interactive-hover` (Δ-104). Corners 0 become 4/6/10 (`--radius-sm`, `--radius`, `--radius-lg`); `--shadow-3` carries a 1px ring. Lines lighter: `--border` #e4ded0 light, #474036 dark. One secondary fill, #e9e3d6 light, #2b2722 dark; `--muted` #f4f1ea light, #1e1b18 dark; `--muted-foreground` #685f52 light. Dark: the panel and raised surfaces #191714, the well #0c0b0a, hover #221f1b, pressed #27231f. Type: h2 16, h3 14, every title 600, the secondary size 13/18; figures in Geist with tabular digits (`--font-numeric` is the body face; mono only for codes). Sizes: 16px padding, 44px rows and toolbar, header rows 36 on a mouse, cell and control padding 12 (10 compact), the focus ring 1px off the control, content up to 64rem, the peek `min(50%, max(22rem, 100% - 44rem))`. Operations light `--input` stays #8a8172 (D-67 (c) wins over A's lighter field border). Presentation does not move but for the two dark lines below.
- **Controls are 32px on a mouse in operations** (D-69, Δ-64; W1-06): `--control-height` is 32 on a fine pointer from 768px, toolbars and the compact size included; 44 on touch and below 768px; 40 on the floor on a mouse from md. Presentation keeps 44 everywhere.
- **Presentation dark: pressed #3e382f, field and control borders #7c705e** (Δ-62, Δ-63; W1-03, W1-04): `--interactive-pressed` was #38322a, 1.04:1 from selected; dark `--input` and `--border-strong` were #786c5a, 2.89:1 on a muted fill. Operations dark takes the same #7c705e.
- **The task scenario's rows are 44px** (D-69, Δ-67; W1-01): `--task-row-height` is 44px (was 48), the operations base row. `--task-radius` stays a literal 6px, the operations control corner.
- **AppShell draws the work panel** (D-69; W1-10): from 768px the toolbar and the panes are one panel, inset `--shell-inset` on the canvas, `--shell-radius` corners, a 1px `--shell-edge` rim, the toolbar's line `--header-divider`, the panes clipped and filled `--shell-panel`, with the panel's hover and pressed steps inside. Below 768px it runs full bleed, still filled. `AppShell` sets the body size (`--text-body`, `--text-body-leading`), so a page that set it can drop that. The toolbar no longer forces its controls to the compact height (`[&>*]:[--control-height:…]` is gone): on a mouse every control is 32 already. The static `ud-app-shell` does the same (Δ-68).
- **The showcase's density values are `default`, `compact` and `floor`** (D-70; W1-15): `?density=none` and `?density=comfortable` no longer exist; the workbench and the new Density control share the three. The ops-table page loses its density control, its per-table "Compact rows" switch and the `data-big-table` hook; the ops-queue page loses its row density menu.
- **Cards have no border in operations; tone lives in the content** (D-71, Δ-73; W1-16): `Card` and `ud-card` draw `--card-border` (transparent in operations, the neutral `--border` in presentation), `--radius-lg` and `--shadow-2` (none in operations). In the work panel's panes, a Dialog or a Sheet a card takes `--panel-card` (#f4f1ea light, #11100e dark, inside the white panel), its fields turn white (`--panel-card-field`, Δ-72) and the canvas hover and pressed steps come back. A page that drew a tone into a card's fill or border should move that tone into a badge, an icon or a figure.
- **Dialog and Sheet content take the panel's hover and pressed steps** (D-71, Δ-73; W1-16): in operations light a control's hover inside a dialog or a sheet is #f4f1ea (was #efe9dd), as in the work panel. Dark and presentation do not move.
- **MetricCard has no tone fill or border; its change carries the tone** (D-71, Δ-77; W1-17): in both profiles the card is a plain Card. The new `change` prop is drawn in the metric tone with a sign and an arrow (`ArrowUp`, `ArrowDown`, `Minus`), and `trend` sets the arrow when it differs from the tone. A MetricCard with a `tone` and no `change` shows no tone now: pass the change. MetricCard and Table now depend on `lucide-react`.
- **Table lines move to the cells and to their own roles** (D-70, Δ-75; W1-18): a body row's line is `--row-divider` at `--row-divider-width` on its cells, under every body row but the table's last; the column header's line is `--header-divider`, an inset shadow inside its cells. `TableRow` and `TableHeader` no longer draw `--border` at `--border-width`, so `--border-width: 0` no longer removes the row lines (`--row-divider-width` does), and a footer row draws no line under it. `ud-table` does the same (Δ-74).
- **A group heading row is 44px** (D-69, Δ-60, Δ-75; W1-18): `TableRow data-row="group"` with a spanning `<th scope="rowgroup">` (`ud-table-group` static) is a body row at `--row-height` (36 compact), its label 12/16 600 muted, and is never hovered. The production table's group rows move from the column header's height to it.
- **Lists draw no row lines** (D-70, Δ-76; W1-20): the showcase's job queue, task tool (task, dev and activity rows), record (the phone list of order lines) and floor ("Next in queue") lose the line under each row, in both profiles; rows separate by their height and space, and the record's and floor's start on the card's inset. The queue's two-line row stays `--row-height` plus 16 (60, 52 compact, 72 on the floor).
- **The status pill with a dot is gone: a badge is a tag** (D-72, Δ-82; W1-24): `Badge` and `StatusBadge` draw A, a square tone tag (the tone's surface and word, `--badge-radius` 4px, no dot, no border; 20px high at 12/16 and weight 500 in operations, 24px at weight 600 in presentation), in both profiles. `variant="outline"` is removed: it falls back to the tag at run time and is a type error. The static `ud-badge` is the neutral tag, its tone set by `ud-badge-info`, `-success`, `-warning`, `-danger`, `-progress`, `-brand` or `-neutral` (Δ-83).
- **StatusBadge loses its `icon` prop** (D-72, Δ-82; W1-24): no status carries an icon of its own. `variant="icon"` draws the tone's fixed icon (B); a page that passed a dot or an icon drops it.
- **A pending Button keeps focus: `aria-disabled`, not `disabled`** (D-73, Δ-79; W1-21): while `pending`, `Button` and `IconButton` set `aria-busy="true"` and `aria-disabled="true"` and leave the `disabled` attribute off, so focus stays; clicks, Enter, Space and a form submit from it do nothing. A test that expected a pending button to be `disabled` reads `aria-disabled` now. `pending` and `disabled` together stay disabled.
- **Button is one height; compact narrows the padding only** (D-69, Δ-78; W1-21): every size is `--control-height` (32 on a mouse from md in operations, 44 on touch and below 768px, 40 on the floor; 44 in presentation), so presentation's compact button grows from 36 to 44. The label is `--text-body` at weight 500 (W0-11), 14px in operations where it was 13. The icon size is a `--control-height` square. Static: `ud-btn` is `--control-height` with no block padding, `ud-btn-icon` the same square.
- **Fields are `--control-height`, a one-line Textarea as tall as an Input** (D-69, Δ-80; W1-22): Input, NativeSelect and the Select trigger are 32 on a mouse from md in operations. A `Textarea` with `rows` is as tall as its rows (one row is an Input's height); without `rows` it keeps 6rem. NativeSelect's line is centred (padding-block 0).
- **The Dialog and Sheet close button is a `--control-height` square** (D-41, Δ-25, Δ-80; W1-22): 32 on a mouse in operations, 44 elsewhere (was `--touch-target-min`); the title row's room follows it.
- **Proposals are retired** (Δ-66; W1-08): `proposals/a-quiet-canvas/` and the six `a-opt-*` overlays are comments only, so `?proposal=a-quiet-canvas` loads nothing; `proposals/index.json` gives each entry a `status` (`in-base`, `answered`, `archived`) and `recommended: false`. The showcase lists only proposals with no status.

### Additive

- **Density, from a token group** (D-70, Δ-64; W1-06): `tokens/conditions.tokens.json` holds the pointer and density conditions and `scripts/build.mjs` writes each as its own block in `dist/tokens.css` and `dist/tokens-functional.css`. Operations only: `data-density="compact"` (36px rows on a mouse from md, 44 on touch and below 768px), `"floor"` (56px rows, 40px controls on a mouse from md and 44 below 768px, a 56px toolbar, 20px padding, a 16px body; on touch 60px rows, 52px controls and 48px targets) and `"default"` (the profile's own values, inside a region that set another), on `<html>` (D-70; the region form is for documentation surfaces, Δ-64). `--cell-padding-y` and `--table-head-height` follow the row and the control (Δ-64). `comfortable`, which only the proposals had, is not a value.
- **New roles** (Δ-65; W1-05): `--canvas-hover`, `--canvas-pressed`, `--panel-hover`, `--panel-pressed`, `--panel-card`, `--shell-edge`, `--row-divider`, `--header-divider`, `--card-border`, `--secondary-hover`, `--secondary-pressed`, `--destructive-hover` (#a83730 light, #973c34 dark). In presentation each aliases what it draws today, so nothing there moves.
- **New hooks** (Δ-65; W1-05): `--row-divider-width`, `--badge-radius`, `--badge-height`, `--badge-weight`, `--fw-heading`, `--tracking-display`, `--text-body-leading`, `--sidebar-rail-width`. `scripts/test-registry.mjs` names the item that adds each reader; slice 2 gives `--text-body-leading` (AppShell), `--badge-radius` (Counter) and `--nav-item-height` (NavItem) theirs.
- **NavItem and NavGroup** (D-69; W1-11): `registry/new-york/ui/nav-item.tsx`, in `core`. One sidebar entry, `--nav-item-height` high (32 on a mouse from md, 44 on touch and below 768px, 40 on the floor), `current` for `aria-current="page"` drawn as a tab of the work panel with a 600 label, a 16px `icon`, a `count`, `asChild` for the router's link. `NavGroup` gives a few items a heading that folds them away (`aria-expanded`). The ops pages' sidebars use them. Static: `ud-nav`, `ud-nav-item`, `ud-nav-group` as `<details><summary>` (Δ-68).
- **Counter** (D-72, Δ-69; W1-11): `registry/new-york/ui/counter.tsx`, in `core`. A count beside a label in the tag shape and the neutral tone, tabular figures, `--counter-height` high (new hook: 18px in operations, 20px in presentation); nothing at 0 or when empty; `max` shows "99+". Static: `ud-counter` (Δ-68).
- **The Appearance setting** (D-70, Δ-70; W1-14): `use-appearance` (`registry:hook`, in `core`, imported from `@/components/ui/use-appearance`) holds the theme (light, dark, system) and the density (default, compact), writes `data-theme` and `data-density` on `<html>`, keeps them in `localStorage`, takes the account's saved value as `initial` and calls `onChange` to save it; it never overwrites a pinned `data-density="floor"`. `appearanceScript()` sets both before the first paint. `examples/appearance-settings.tsx` is the settings section products copy, in fr-CA, shown at the showcase's `examples.html?screen=appearance`; README "Appearance" describes it.
- **The showcase's Appearance and compare** (D-70, Δ-71; W1-15): a Density control beside the theme (Default, Compact, Floor), the address key `density=`, written on `<html>` and sent to compare frames. The Tokens picker lists "v3.10.0 (frozen)", from `showcase/public/frozen/v3.10.0/tokens.css`, and compare opens on v3.10.0 beside the worktree. The Proposal menu and the `[` `]` shortcuts hide while no proposal is live.
- **CardAction** (D-71, Δ-73; W1-16): `CardHeader` holds the title at the start and one secondary or ghost action at the end of its line, never the accent; `CardHeader` turns into that grid only when it holds a `CardAction`. Static: `ud-card-header` (Δ-74).
- **Table: sort, sticky header, group heading, the scroll region's ring** (D-70, Δ-75; W1-18): `TableHead` takes `sort` (`ascending`, `descending`, `none`) and `onSort` and renders a compact ghost button with `ArrowUp`, `ArrowDown` or `ChevronsUpDown`, `aria-sort` on the sorted `th` only, the arrow before the label in a numeric column; `Table stickyHeader` sticks the header cells on an opaque fill, the divider with them; `TableRow data-row="group"` is a group heading; the scroll region draws the focus ring `ud-table-scroll` draws. The registry item now installs `button`. No sticky first column yet (wave 3).
- **Static table classes** (D-70, Δ-74; W1-19): `ud-table-sticky` (on the `<table>`, in a `ud-table-scroll` with a height), `ud-table-sort` (a button in a `<th>`; the `th`'s `aria-sort` picks lucide's arrow, drawn as a mask), `ud-table-group` (a body `<tr>` holding a `<th scope="rowgroup">`). `examples/static-catalog.html` groups its sizes table.
- **`--panel-card-field`** (D-71, Δ-72; W1-16): the fill of a field in a card inside the panel, a Dialog or a Sheet: `--card` in operations, `--background` in presentation.
- **Badge `variant="icon"` and `busy`** (D-72, Δ-82; W1-24): B, the word in `--foreground` at `--text-sm` after a small icon in the tone, no box; the icon is fixed per tone in `badge.tsx` (`toneIcons`: neutral `Circle`, info `Info`, success `CircleCheck`, warning `TriangleAlert`, danger `OctagonAlert`, progress `Contrast`, brand `Star`), 14px in operations and 16px in presentation, `aria-hidden`. `busy` draws the Spinner before the word in the tag and in place of the icon in B (W0-09), with `aria-busy`. Static: `ud-badge-icon` draws the tone's icon as a CSS mask of lucide's paths, `ud-badge-wrap`, and `ud-badge[aria-busy="true"]` holding a `ud-spinner` (Δ-83).
- **Static button, spinner and native select classes** (Δ-78, Δ-79, Δ-80, Δ-83; W1-21, W1-22, W1-24): `ud-btn-destructive`, `ud-btn-link`, `ud-btn[aria-busy="true"]` (label hidden, the ring after `--motion-delay-indicator`), `ud-spinner` and `ud-spinner-sm`, and `ud-native-select` (a wrapper around a `select`, lucide's chevron drawn as a mask).
- **Hover on Checkbox, Switch and Tabs** (Δ-81; W1-23): an unchecked box or track takes `--canvas-hover`, a checked one `--primary-hover`; the Tabs list scopes the canvas ladder, so an inactive tab shows `--canvas-hover` on the muted fill.
- **lucide-react is pinned** (Δ-84; W1-24): every registry item that imports it lists `lucide-react@~1.91.0`, the version the static masks are drawn from.
- **`ud-alert` and `ud-skeleton`, the twins of Alert and Skeleton** (Δ-85, Δ-86; W1-25): `ud-alert` with `ud-alert-neutral` to `ud-alert-brand`, `ud-alert-title` and `ud-alert-description`, the tone's fill and edge at `--radius-lg`, an icon first; `ud-skeleton`, the muted fill pulsing on `--motion-duration-ambient`, still under reduced motion. The Alert, Skeleton and Spinner workbench pages show their static rows.
- **Static batch 1: five patterns ahead of their React twins** (D-74, Δ-88, Δ-89; W1-25): `ud-search` (a `role="search"` form around one `ud-input`, the magnifier drawn inside), `ud-progress` and `ud-progress-indicator` (a `role="progressbar"` with its value in words, the Slider's track and fill), `ud-steps` (an ordered list, the current step `aria-current="step"` in ink, done steps checked), `ud-pagination` with `ud-pagination-prev` and `ud-pagination-next` (page links `--control-height` square, the current one on the selected role, never the accent) and `ud-disclosure` (a `<details>` whose chevron turns on `fast`). Lucide's icons as masks. Each has a workbench page under its future React name; `examples/static-catalog.html` uses all five. Their React twins come in wave 3.
- **`--tracking-display` is read** (D-69, Δ-87; W1-27): the generated `.ud-display` helper reads it, with its own value as the fallback, so nothing moves. `--sidebar-rail-width` waits for the rail (wave 4).
- **The documents follow the wave** (D-69 to D-73, Δ-90; W1-27): DESIGN.md "Appearance: theme and density" (was "Theme behavior"), the 32/44/40 control table and the row hooks in the responsive contract, the operations profile, the task rules, bans 20 and 33, and the static batch 1 list; AGENTS.md rule 3 (pending keeps focus); README's static classes, pointer and density sizes, hooks table and Tailwind 4 mapping (`@theme inline`).
- **The approval list** (W1-28): `docs/research/2026-12-components/wave-1-approval.md`, every page to open in light, dark and 375px with the questions to answer there.
- **Tests** (Δ-92 to Δ-94): `tests/e2e/press.spec.ts` presses every interactive part of fifteen workbench pages with a real mouse (down, no up), React and static, and the job queue's rows and sidebar: an enabled part shows the hand and changes on the press in all four quadrants; in operations light a disabled one shows `not-allowed` and does not change, and a pending Button shows `progress`; a NavItem presses to `--interactive-pressed`, and a disabled current NavItem dims its label on its tab fill, React and static, in every quadrant. `tests/components/cursor-and-press.test.tsx` computes the cursor of each part under Tailwind 4 and the disabled current NavItem's dimmed label; `tests/component-css.test.mjs` holds every static press to the hand, every disabled control to `not-allowed` without `pointer-events: none`, and a pending `ud-btn` to `progress` with no variant's hover or press; `scripts/test-registry.mjs` holds the four fields to one focus line over the border and every interactive part to a cursor.
- **Tests** (Δ-95 to Δ-103): `tests/e2e/wave1-finish.spec.ts` measures the production table (a selected row and its two sticky cells take `--interactive-selected` in both themes, an unselected row keeps `--card` and its hover; the view bar and the column header do not move when a row is selected, at 1280 and 375), the work panel's selects and the group toggle hovering on the canvas ladder in all four quadrants, Shift+Tab through the production table at 1280x720 (default and compact) never leaving the focused control under the sticky header, every static mask icon in forced colours (CanvasText, GrayText when unavailable, a done step's number hidden), the task panel's ticked step check at 3:1 or more in all four quadrants, the Appearance section (the density choice in operations only, the title 8px over its description, a stored dark theme on `<html>` at first parse), and the table workbench's static step tags drawing their React twins' tones. `tests/components/wave1-finish.test.tsx` checks the select classes, `Table stickyHeader`'s scroll padding, `AppearanceSettings density`, and that `showcase/examples.html` runs `appearanceScript("ud-appearance")` word for word; `tests/component-css.test.mjs` holds `ud-native-select` to the canvas ladder, the sticky `ud-table-scroll` to the header's scroll padding, and every rule that draws a mask to a forced-colours paint. `tests/e2e/showcase.spec.ts`'s Appearance test sets the theme only in presentation.
- **Tests** (W1-25 to W1-27): `tests/component-css.test.mjs` holds `ud-alert` and `ud-skeleton` to Alert and Skeleton, the five patterns to their roles and sizes, and every new mask to lucide-react's own paths; `tests/contrast.test.mjs` reads the progress fill on a card in the panel, muted and a popover, the current step's figure and the done step's check; `tests/workbench/coverage.test.ts` and `tests/e2e/workbench-coverage.spec.ts` open, fit and run axe on the five static-only pages; the new `tests/e2e/static-catalog.spec.ts` runs axe and the 375 check on the catalog in all four quadrants, reads each pattern's behaviour, and holds the React and static skeletons to one pulse; `scripts/test-registry.mjs` reads the typography helpers as a hook reader and holds Skeleton's one animation class.
- **Tests** (W1-21 to W1-24): `tests/contrast.test.mjs` reads the icon badge's tone icon at 3:1 and its word at 4.5:1 on twelve surfaces in all four quadrants; `tests/component-css.test.mjs` holds every `ud-badge-icon` mask equal to lucide-react's icon node, the pin, and `ud-btn`, the fields and the badge to React's tokens; `tests/components/registry-components.test.tsx` checks pending focus, Enter, Space and submit, the badge looks and busy; `tests/e2e/workbench.spec.ts` measures every Button size at 32, 44 and 40, the secondary and destructive steps, and pending focus with keys and clicks; `tests/e2e/workbench-controls.spec.ts` measures an icon button and every field at one height with whole text, a one-line Textarea, and the hover row of Checkbox, Switch and Tabs.
- **Tests** (W1-16 to W1-20): `tests/components/cards-and-tables.test.tsx` (Card's roles and scope, a caller's fill winning, CardAction, MetricCard's change, Table's sort, sticky header, group heading and ring); `tests/e2e/workbench-table.spec.ts` (a line under every body row but the last in `--row-divider` and the header's `--header-divider`, all four quadrants, React and static; rows 44 and 36, header 36, cell padding 6 and 2; the group heading; the ring; the sticky header on scroll; sorting and `aria-sort`); `tests/e2e/workbench-card.spec.ts` turns on its five W1-16 checks and checks no border in operations and one in presentation, `--panel-card` in the panes, a Dialog and a Sheet, CardAction, and MetricCard's sign and arrow in every quadrant; `tests/e2e/pages.spec.ts` fails if a list row on the six pages draws a line under it; `tests/component-css.test.mjs` holds `ud-card`, `ud-card-header` and the `ud-table` classes to React's tokens and `ud-table-sort`'s masks to lucide's paths.
- **Tests** (W1-10 to W1-15): `tests/components/nav-and-appearance.test.tsx` (the panel's classes, NavItem's `aria-current` and link, NavGroup's `aria-expanded`, Counter's empty state and cap, the hook's attributes, system theme, storage, `onChange`, pinned floor, and `appearanceScript`); the Appearance example in `tests/components/examples.test.tsx`; workbench pages for nav-item and counter with matrix baselines; `tests/e2e/workbench.spec.ts` measures the panel (inset 8, corners 10, the rim, clipping, the body size, a 44px toolbar with 32px controls) and NavItem at 32, 44 and 40; `tests/e2e/showcase.spec.ts` checks the Density control, the frozen tokens and the hidden Proposal menu.
- **Tests** (W1-06, W1-07, W1-08): `tests/contrast.test.mjs` holds the two hover ladders, the secondary steps, the destructive hover, and text and field borders on every new fill, and its `PENDING_V4` and `KNOWN_BOUNDARY_GAPS` lists are empty; `tests/token-contract.test.mjs` reads every operations value of plan 3.1 and the computed row, header, padding and control height of each condition; `tests/e2e/workbench.spec.ts` measures a Button at 32 on a mouse, 40 on the floor, 44 at 375px and on touch, and table rows at 44, 36 compact and 56 on the floor; `tests/e2e/showcase.spec.ts` checks that a retired slug loads without an overlay. The e2e checks that ran with A as an overlay run on the base; the five in `tests/e2e/workbench-card.spec.ts` that needed A's card rules in `card.tsx` run since W1-16.
- **Tests** (Δ-59): `npm run test:registry-install` installs with shadcn CLI 4 into a React 19 and Tailwind 4 fixture and checks that every Radix and lucide dependency lists React 19 in its peers; the React 18 and Tailwind 3 fixture is gone. `scripts/test-registry.mjs` fails on a group or peer variant that ties with a state variant for the same utility, and on an arbitrary property (`[font-size:…]`) that meets a utility for the same property in one class string: both lose under Tailwind 4.

### Fixed

- **Contrast gaps closed by the new values** (Δ-61, Δ-62, Δ-63; W1-02 to W1-04, W1-07): a field or checkbox on presentation dark's muted fill reads 3.06:1 (was 2.89); the Slider's range on its track in operations light reads 3.08 (was 2.61, `--border` #d6cdb9); operations dark's pressed sits 1.05:1 above its hover (was 1.027) and a dark dialog's close button shows its hover; presentation dark pressed sits 1.13:1 from selected (was 1.04).
- **A secondary button's hover no longer goes lighter than its rest** (Δ-78; W1-21): it read `--interactive-hover` (#efe9dd on #e9e3d6 in operations light); it reads `--secondary-hover` and `--secondary-pressed` now. A destructive button's hover reads `--destructive-hover`, not an opacity.
- **NativeSelect's text sits on the centre line** (Δ-80; W1-22): its block padding pushed the value 2px low at 32px.
- **A checked Checkbox or Switch pressed takes the checked pressed step** (Δ-81; W1-23): it took the unchecked step's fill.
- **A selected `ud-table` row keeps its fill under the pointer** (Δ-74; W1-19): the static hover now skips a selected row and a group heading, as Table's does.
- **A disabled, checked Switch greys its thumb under Tailwind 4** (Δ-59): Tailwind 4 writes `group-disabled:` inside `:where()`, one class lighter than Tailwind 3, so the checked fill won and the thumb of a disabled, checked switch kept its checked colour in the products. The thumb reads `[.group:disabled_&]:` now. Nothing changes under the old toolchain.
- **Skeleton pulses on its motion role again** (Δ-86; W1-25): under Tailwind 4 its separate `[animation-duration:…]` lost to `animate-pulse`'s shorthand, so it pulsed every 2s, not every `--motion-duration-ambient` (1200ms). It now writes one `motion-safe:animate-[pulse_…]` class on the motion roles.
- **The static catalog's two regions have their own names** (Δ-89; W1-25): its sizes section and the table region inside it were both "Quantités par taille" (axe landmark-unique); the region is "Tableau des quantités par taille".
- **DESIGN.md's `rounded.sm` matches the token** (Δ-90; W1-27): the frontmatter said 6px; presentation's `--radius-sm` is 7px.
- **A focused field draws one line, not two** (Δ-92; Kaleb, 2026-12-12, the record page's Due date field): Input, Textarea, NativeSelect and the Select trigger show focus as their border in `--interactive-focus`, an outline of `--focus-ring-width` at minus its width over the border, as `ud-input` and `ud-native-select` already did; the inset box-shadow ring inside the grey border is gone. On the showcase pages the fallback focus ring sat outside Tailwind 4's layers and drew a second ring 2px outside every field; it now sits in the base layer, so the field's own focus wins. Forced colours keep it. While an invalid field has focus the ring covers its danger border; FieldError still says what is wrong.
- **Every interactive part shows the hand** (Δ-93; Kaleb, 2026-12-12: the pointer stayed the same): Tailwind 4's preflight gives `<button>` `cursor: default`, so Button, IconButton, the Tabs trigger, ChoiceGroup, Checkbox, Switch, TaskCheck, the Select trigger and items, NativeSelect, Slider, the Dialog and Sheet close, NavItem and Pressable showed the arrow. They show the hand now, `not-allowed` when disabled and `progress` while pending, as the static twins do. A disabled part no longer sets `pointer-events: none`, so its cursor shows; its hover and press are withheld instead, which also stops a disabled Checkbox, Switch, TaskCheck, Slider, Select trigger, NativeSelect or chosen ChoiceGroup choice from pressing on a real mouse press, as they did. Static: a disabled `ud-btn`, `ud-pressable`, `ud-nav-item`, `ud-native-select` and the disabled end of `ud-pagination` show `not-allowed`, a pending `ud-btn` shows `progress` and no longer hovers or presses, and `ud-native-select`'s select shows the hand.
- **NavItem's press shows** (Δ-94): its hover outranked its press, so pressing an item that was not current showed only the 0.995 scale; the press steps to `--interactive-pressed` now, React and `ud-nav-item`. A disabled current NavItem dims its label, as `ud-nav-item` already did.
- **A disabled Slider's thumb no longer presses** (Δ-93; `wave-1-approval.md` open issue 10): its disabled border and fill (`group-data-[disabled]:`) tied with its press steps (`group-active:`), so a real press on a disabled slider could scale and fill the thumb; the disabled rules now outrank the press.
- **A selected row in the production table shows its fill** (Δ-95; showcase, the approval walk-through's stop 2): the page's own opaque row fill, there for its two sticky columns, outranked `TableRow`'s selected fill, so a ticked row stayed white (#ffffff light, #191714 dark). It now skips a selected row: #f3ead9 light, #382f25 dark, the two sticky cells included.
- **A select shows its hover in the work panel and in a dialog** (Δ-96): NativeSelect, the Select trigger and `ud-native-select` rest on `--background`, the canvas tone, which in operations light is also the work panel's and a dialog's hover (#f4f1ea), so their hover showed nothing there. They read the canvas ladder now (`--canvas-hover` #efe9dd, `--canvas-pressed`), as Checkbox, Switch and the Tabs list do. The production table's group toggle, on the muted fill, does the same. Presentation and dark do not move: their values alias.
- **A sticky table header no longer hides the focused row** (Δ-97, WCAG 2.4.11): going back up with Shift+Tab, a row's controls scrolled under the sticky header (0% visible at 1280x720). `Table stickyHeader` and a `ud-table-scroll` holding a `ud-table-sticky` keep the header's height clear at the top of the region (`scroll-padding-top: var(--table-head-height)`).
- **Static icons show in forced colours** (Δ-98): Windows high contrast paints backgrounds Canvas, so every icon a static class draws as a mask vanished (the `ud-native-select` chevron, the `ud-search` magnifier, the `ud-badge-icon` mark, the sort arrows, the pagination and disclosure chevrons, a done step's check), while the React twins kept their SVGs. Each paints in CanvasText now, GrayText where its control is unavailable, and a done step's number stays hidden behind its check.
- **The task panel's ticked step shows its check** (Δ-99; showcase, the approval walk-through's stop 5): the page rule for a ticked step's text also reached TaskCheck's box, so its check took the muted text colour on the hue fill (#685f52 on #0f7a6c, about 1.2:1). The rule now reaches the step's own text only.
- **The Appearance example shows the density only where it applies** (Δ-100): `AppearanceSettings` takes `density` (default `true`); a presentation product passes `density={false}`, since presentation reads no density and a choice that changes nothing is a dead control (D-11). Its title and description sit `--space-2` apart (D-50), not 4px.
- **Selecting rows in the production table moves nothing** (Δ-101; showcase): the view bar's minimum height left out its 1px line, so it grew from 40 to 41 (52 to 53 at 375) when the bulk actions came in and the table moved down 1px. It is 41 (53) in both states.
- **The table workbench's static step tags carry their tone** (Δ-102; showcase): they were all neutral beside the React row's tones.
- **The Appearance page paints a stored theme from the first frame** (Δ-103; showcase): `examples.html?screen=appearance` runs `appearanceScript("ud-appearance")` in its `<head>`, as a product does; a stored dark theme painted light until React mounted. That page's theme is switched with its own Clair, Sombre and Système choices (`&theme=` is not read).
- **The consumer notes and the records agree** (Δ-104, Δ-105): the notes below now cover the sidebar's `--sidebar-accent`, GlobalVision's Button sizes, `choice-group`, codes in `--font-numeric` and unsized text in AppShell, Boutique's wrapping buttons, and UDesign Pages' `ud-btn` size and badge borders; DESIGN.md, D-69, D-72, Δ-90 and the approval list no longer contradict each other on codes, ban 12, ban 33 and the task corner.

### For GlobalVision

Every operations screen changes with the tokens on the tag bump (D-69): the stone canvas, 6px corners, lighter lines, Geist figures, 32px controls on a mouse and 16px padding. Density is an app-wide setting (D-70, lead's reading): set `data-density` on `<html>` from the user's settings, not on a table; remove any per-table density control. Check local overrides that pinned 44px controls or 0px corners. A code (J-number, ECH-code) set in `--font-numeric` turns Geist: set it in `--font-data` to keep it mono (D-69, Δ-104).

Re-add `app-shell` and add `nav-item` and `counter` (D-69, D-72): the shell draws the work panel by itself, so drop any page-level inset, rounded panel or body size you set; unsized text inside AppShell becomes 14/20 in operations (it inherited the browser's 16px). The shadcn Sidebar stays until the rail (wave 4): point SidebarMenuButton's and SidebarMenuAction's hover at `--interactive-hover`, keep `data-active` on `--sidebar-accent` (Δ-104). Add `use-appearance` and `choice-group` (the example imports it) and copy `examples/appearance-settings.tsx` into the user settings page, saving the pair to the user's profile through `onChange` and passing it back as `initial`; put `appearanceScript()` in the root layout's `<head>` (README "Appearance", D-70).

Re-add `card`, `metric-card`, `table`, `dialog` and `sheet` (D-70, D-71). Cards lose their border in operations and take the canvas tone inside the work panel and dialogs: remove any `border-*` or tone `bg-*` a page put on a Card to fake that, and move a card's tone into a StatusBadge, an icon or the figure. Pass `change` (and `trend` where the good direction is down) to every MetricCard that passes a `tone`. Replace page-built sortable headers with `TableHead sort` and `onSort`, page-built sticky headers with `Table stickyHeader`, and mark group rows `data-row="group"`. Remove row lines from lists (`divide-y`, `border-b` on list items); keep them only on data tables, which draw their own.

Re-add `button`, `icon-button`, `input`, `textarea`, `native-select`, `select`, `checkbox`, `switch`, `tabs`, `badge`, `status-badge` and `spinner` (D-69, D-72, D-73). Replace `Badge variant="outline"` with the default tag (a method or a category) or `solid`, remove every `icon` passed to `StatusBadge`, and use `variant="icon"` where the status sits in running text. A test or a style that found a pending button by `disabled` or `:disabled` reads `aria-disabled="true"` or `aria-busy="true"`. A one-line note field is `<Textarea rows={1}>`. The install moves lucide-react to 1.91 (Δ-84): check that every icon you import still exists there. Button sizes are compact, default and icon: map sm to compact, lg to default, icon-sm and icon-lg to icon before re-adding. Re-adding `table` pulls `@udesign/button` for its sort header and overwrites the local hybrid; files that import `buttonVariants` get the plain object (Δ-104).

Re-add the parts you use for the hand cursor and the one-line field focus (Δ-92, Δ-93): a `cursor-pointer` a page added to a registry part can go, and a test that expected `pointer-events: none` on a disabled part reads `cursor: not-allowed` now. If your global CSS draws its own `:focus-visible` outline on fields outside a cascade layer, it beats the registry's under Tailwind 4: put it in `@layer base`. Re-add `native-select` and `select` for their hover in the work panel and in dialogs, and `table` for the sticky header's scroll padding (Δ-96, Δ-97).

You already run React 19 and Tailwind 4: nothing to move. Re-add `switch` for its disabled thumb (Δ-59). A `className` that overrides a registry part with an arbitrary property (`[font-size:…]`, `[height:…]`, `[padding-inline:…]`) loses to the part's own utility under Tailwind 4; pass the utility (`text-[length:…]`, `h-[…]`, `px-[…]`) so `cn` replaces it (README "Compatibility target"). A fresh install pulls lucide-react 1.x, which redraws a few icons by a pixel or two.

Re-add `skeleton` (Δ-86): its pulse returns to 1200ms. If your Tailwind entry maps the roles with a plain `@theme`, make it `@theme inline` (README "Tailwind compatibility", Δ-90), or a region with its own profile or density keeps the page's colours.

Migration, in order (`wave-1-plan.md` 7.1): (1) move to React 19 and Tailwind 4; (2) bump the pin to v4.0.0 and re-add the items you use plus `nav-item`, `counter`, `use-appearance` and `choice-group`; (3) replace Badge `outline` with `subtle`, StatusBadge `icon` with `variant="icon"` or nothing, and region `data-density` attributes with one on `<html>`; (4) add `appearanceScript` and the Appearance settings section; (5) remove local overrides that fought the old look: row and card borders, 36px toolbar control overrides, local floor sizes; (6) check every changed screen in both themes and at 375px.

**Shop Floor** (D-70, Δ-64): set `<html data-design="operations" data-density="floor">` and drop the local extensions for 56px rows, 40px controls, the 56px toolbar and the 16px body: the floor density gives them, and on touch 60px rows, 52px controls and 48px targets by itself. `use-appearance` never overwrites a pinned `data-density="floor"` (Δ-70).

### For Boutique

Organizer and staff screens (operations) take the new look with the tokens (D-69); density is optional there (default 44, D-70). Shopper screens (presentation) move only in dark: pressed and the field border one step lighter (Δ-62, Δ-63).

The organizer screens re-add `app-shell` and take `nav-item` for their sidebar (D-69). Re-add `card`, `metric-card`, `table`, `dialog` and `sheet` (D-70, D-71): shopper cards keep their border, organizer cards lose it; give each MetricCard a `change`, and drop row lines from lists. If organizers get an Appearance section, it is the same `use-appearance` hook and example (D-70); a shopper page needs none.

Re-add `button`, `icon-button`, the fields, `badge`, `status-badge` and `spinner` (D-69, D-72, D-73): shopper buttons and fields stay 44 (a compact button grows from 36 to 44), organizer ones are 32 on a mouse. Status pills become tags in both; drop `variant="outline"` and any StatusBadge `icon`. A pending checkout button keeps focus and ignores a second press (`aria-disabled`). A button whose label wraps (`h-auto whitespace-normal`) adds `py-2`: Button has no block padding now (Δ-104).

The same: nothing to move, re-add `switch` if you use it, and override a part with a utility, not an arbitrary property (Δ-59). Re-add `skeleton` for its 1200ms pulse (Δ-86). Re-add the parts you use for the hand cursor and the one-line field focus, and keep any global field `:focus-visible` rule in `@layer base` (Δ-92, Δ-93). Re-add `native-select`, `select` and `table` for the select hover on the organizer panel and the sticky header's scroll padding (Δ-96, Δ-97).

Static `ud-*` markup (D-71, D-72, D-74): `ud-badge` is a tag, `ud-card` has no border under operations, and a shopper page can take `ud-alert`, `ud-steps` (the order's steps), `ud-progress` and `ud-pagination` from the same stylesheet (Δ-85, Δ-89).

### For UDesign Pages

Copy the new `dist/tokens.css` (D-69, Δ-62 to Δ-65): admin pages under `data-design="operations"` take the new values, a page that wants compact rows sets `data-density="compact"` on `<html>`, and presentation pages move only in dark. An admin page in `ud-app-shell` draws the work panel with no change; its sidebar links move from `ud-btn ud-btn-ghost` to `<nav class="ud-nav">` with `ud-nav-item` links and `ud-counter` counts, and `ud-nav-group` for a folding group (Δ-68). A static page can set the theme and density before paint with the same small script README "Appearance" shows. Admin cards (`ud-card`) lose their border in operations and take the canvas tone in `ud-app-shell-panes`; a card's title and one action share a line in `ud-card-header`. An admin `ud-table` draws its row lines on the cells, can stick its header (`ud-table-sticky`), sort (`ud-table-sort` in a `th` with `aria-sort`, the page's script reorders the rows) and group (`ud-table-group`) (D-70, D-71, Δ-74). Remove row lines from lists. A static badge is the tag now: `ud-badge` plus its tone class (`ud-badge-success` and so on), `ud-badge-solid` for the strong look, `ud-badge-icon` for the icon look; remove any dot you drew inside it (D-72, Δ-83). `ud-badge` has no border now: a local class that set only border-color (`route-unique`, `route-marque`, `rec-badge` in `generate_selection.py`) adds `border: 1px solid` or moves to a tone class; copy into a new `public/design-system/v4.0.0/` and move the pins in `scrapers/shared/ud_gallery.py` and `tools/design-system.test.mjs` (Δ-104). A static button is `--control-height` tall: a page that padded `ud-btn` to make it taller should drop that; `.ud-btn` sets its own size (`--text-body`) instead of inheriting: a button sized by its container sets it locally (Δ-104); a busy button sets `aria-busy="true"` and `aria-disabled="true"`, and `ud-btn-destructive`, `ud-btn-link`, `ud-spinner` and `ud-native-select` are new (Δ-78 to Δ-80). New static classes (D-74, Δ-85, Δ-86; W1-25): `ud-alert` (seven tones, title, description), `ud-skeleton` for a part a script fills in after load, and five patterns: `ud-search`, `ud-progress`, `ud-steps`, `ud-pagination` and `ud-disclosure`. Each class's markup is in its comment in `css/components.css`; `examples/static-catalog.html` shows them in a client catalog. A generator that drew its own steps, page links, progress bar or question list can move to them. The toolchain move changes nothing here: the static CSS does not use React or Tailwind (Δ-59). A disabled or busy `ud-btn` now takes the pointer, so its cursor shows (`not-allowed`, `progress`): the browser sends a disabled button no click, and the script that ignores a busy button's Enter and Space ignores its click too, in the same `click` handler (Δ-93). A focused `ud-input` or `ud-native-select` draws as before (Δ-92). The same copy gives `ud-native-select` its hover inside `ud-app-shell-panes`, keeps a sticky `ud-table`'s header clear of the focused row, and paints every mask icon in Windows high contrast (Δ-96 to Δ-98).

## Unreleased: v3.10.0

Wave 0, slice 1 (ECH-527, `docs/research/2026-12-components/wave-0-plan.md` section 2.2): token hooks with readers, `data-slot` on every part, and three fixes that show: a table's header row no longer lights on hover, an invalid `ud-input` shows its border, and the table's lines take the border colour.

Wave 0, slices 2 and 3 (sections 2.3 and 2.4): contrast and state fixes that show on screen. Darker field and control outlines, darker secondary text in presentation light, three accent button steps and a darker destructive press, a dash for a partly checked box, greyed checked controls when disabled, a press on the selected tab and choice, a bar on a selected table row, and the static twins to match. Two new tokens, `--primary-pressed` and `--destructive-pressed`.

Wave 0, slices 4 and 5 (sections 2.5 and 2.6): a static hover applies only where the pointer can hover, and the registry source draws the same under Tailwind 4 as under Tailwind 3, which gives the slider thumb its focus ring back in the products. Browser tests for the task, print and operations pages, README and DESIGN.md naming every item, the Base UI spike's result, and the records. The toolchain move to React 19, Tailwind 4 and shadcn CLI 4 waits for v4.0.0, with the React 18 and Tailwind 3 promise (Δ-58, W0-Q6). Not built, each held for a decision: W0-09 (StatusBadge on Spinner), W0-11 (the Button's own text size), the wrapped badge's leading.

Each entry is `PROPOSED` in `docs/v2/DECISIONS.md` round 26 (D-67, D-68, Δ-30 to Δ-58), pending Kaleb's approval of the built pages. D-68 records W0-Q5: a labelled specimen grid in the preview tool may show the accent many times; nothing ships with it.

### Additive

- **25 token hooks** (Δ-31; W0-06, W0-Q4): `--sidebar-width`, `--sidebar-border-width`, `--toolbar-height`, `--toolbar-padding-x`, `--shell-inset`, `--shell-radius`, `--shell-panel`, `--row-height`, `--table-head-height`, `--cell-padding-x`, `--cell-padding-y`, `--control-padding-x`, `--control-padding-x-compact`, `--field-padding-x`, `--field-padding-y`, `--text-sm`, `--text-sm-leading`, `--text-xs`, `--text-xs-leading`, `--border-width`, `--focus-ring-width`, `--focus-ring-offset`, `--nav-item-height`, `--content-max`, `--peek-width`. Source: the `hook` group of `tokens/udesign.tokens.json`; list and readers in `README.md` "Token hooks". Every default reproduces today's look, and every reader writes the old value as its fallback. `--field-padding-y` and `--table-head-height` are new in this slice; the other 23 were on the branch with no entry.
- **Hooks with readers** (Δ-32 to Δ-35; W0-02 to W0-05): every focus ring reads `--focus-ring-width`, and a ring drawn outside its control `--focus-ring-offset`; the hairlines of Card, Alert, Dialog, Sheet and Table read `--border-width`, a control's boundary never does; a one-line Badge reads `--text-xs-leading`; Table's column header reads `--table-head-height`; the fields read `--field-padding-y`. React and static alike. `--nav-item-height`, `--content-max` and `--peek-width` are read by screens until their parts arrive.
- **`data-slot` on every part** (Δ-30; W0-01): `data-slot="<item>-<part>"` on every registry part that renders an element, written before the caller's props, so an overlay stylesheet can reach dialogs, sheets, popovers and every other part. AppShell, Table, Card, Button, Badge and Input had theirs on the branch. `DialogTrigger`, `DialogClose`, `SheetTrigger`, `SheetClose`, `Tabs`, `TooltipTrigger`, `SelectGroup` and `SelectValue` are now thin wrappers that forward their ref, so they can carry a slot. MetricCard keeps `card` and adds `data-tone`.
- **`container` on overlay contents** (Δ-36; W0-07): `DialogContent`, `SheetContent`, `TooltipContent` and `SelectContent` take `container?: HTMLElement | null` and draw into it in place of `<body>`; the dialog's and the sheet's overlay go with it.
- **`Avatar` forwards its ref** (Δ-37; W0-08) to its span. A name with no letter still renders nothing.
- **`--primary-pressed` and `--destructive-pressed`** (D-67; W0-27, W0-28): the pressed step of the accent button (`#a67d4d` light, `#c4a275` dark) and of the destructive button (`#9d342a` light, `#8e3830` dark). Tailwind: `primary.pressed`. `ud-btn-primary:active` reads `--primary-pressed`.
- **`ud-btn-icon`** (Δ-51; W0-26): the static icon button, `<button class="ud-btn ud-btn-ghost ud-btn-icon" aria-label="...">`, a 44px square, the twin of `Button size="icon"`.
- **Tests**: `scripts/test-registry.mjs` holds the full slot map, every exported part's slot, every hook's reader and the `--border-width` boundary rule; `tests/component-css.test.mjs` the static rings, hairlines and invalid field; `tests/e2e/workbench-hooks.spec.ts` the hooks in Chromium, React and static. For slices 2 and 3: `tests/contrast.test.mjs` holds muted text on the hover and pressed fills, the boundaries at 3:1 on every surface, the slider and the selected row's bar, and the solid buttons' three steps, with the gaps that wait for v4.0.0 listed so they cannot pass unseen; `tests/e2e/workbench-boundaries.spec.ts` (new) measures each control's boundary against what sits behind it in all four quadrants and on four surfaces; `workbench-controls`, `workbench`, `workbench-coverage` and the component tests hold each state fix below. The workbench's known axe lists for the Button, the controls and the Card page are empty, except the operations light row lines that wait for v4.0.0. For slices 4 and 5: `tests/component-css.test.mjs` fails on a static `:hover` outside `@media (hover: hover)`; `scripts/test-registry.mjs` fails, over every registry file and example, on a border width with no colour, on `outline-none`, and on a bare `ring` or `rounded`, and when README misses a registry item or DESIGN.md "Components" misses a component.
- **Browser tests for the task, print and operations pages** (Δ-54; W0-33): `tests/e2e/pages.spec.ts` opens `task`, `print`, `ops-queue`, `ops-record`, `ops-table` and `ops-floor` alone at 1440 and 375 in all four quadrants (print in light only, and again with the print media emulated), one test each: axe, no sideways scroll, every control 44px or more at 375, and a full-page baseline. Known and listed, all in the showcase pages: 11 controls on the task page at 32px or 36px on a phone (ban 20), the task page's missing h1, and the print page's missing `<main>` when it is opened without the preview tool.
- **Every item named in README and DESIGN.md** (Δ-55; W0-34): README lists `lockup`, `avatar`, `task-check`, `progress-ring`, `rolling-consistency-chip` and `moment`, one line each. DESIGN.md "Components" gains "Every other item", one line for each item with no entry of its own. No new rule.
- **The Base UI spike** (Δ-56; W0-35): `docs/research/2026-12-components/base-ui-spike.md`. Base UI menus and comboboxes work inside today's Radix `Dialog` and `Sheet` under four conditions, one of them a change to how `DialogContent` is centred, which wave 2 shows first. A tap on a combobox option in WebKit on a phone is not settled.

### Fixed

- **A table's header row no longer lights on hover** (Δ-38; W0-10): its muted text on the hover fill measured 4.15:1 in operations light. TableRow takes hover in the body only, as `ud-table` already did, and a selected row keeps its fill under the pointer.
- **`ud-input` shows when it is invalid** (Δ-39; W0-12, applies D-44): `.ud-input[aria-invalid="true"]` draws `--tone-danger-foreground`, as Input does.
- **The table's lines are the border role** (Δ-41; ban 10): header, row and footer lines name `--border`, not the consumer's default border colour (Tailwind 3's cool grey).
- **A text field's press is its focus ring** (Δ-40; W0-13): recorded and tested, no code change. Input, Textarea and `ud-input` draw their inset ring on pointer down.
- **The accent button's hover and press read at 4.5:1** (D-67; W0-27, W0-Q1 (a)): ink on the old hover (`#9e7545`) was 4.17:1, and the press faded it to 3.7:1. Light hover is now `#b38a58` (5.49:1) and pressed `--primary-pressed` (4.64:1), each a visible step from the one before; React and `ud-btn-primary` no longer fade on press. `--ud-accent-deep` stays the focus ring and the selected border (D-37). The Checkbox and Switch presses, which read `--primary-hover` and hold no text, darken with it.
- **The destructive button's press reads at 4.5:1** (D-67; W0-28): it darkened by fading to 80%, 4.11:1 under white text. It now darkens to `--destructive-pressed` (7.10:1); hover keeps its fade (4.93 to 4.98:1).
- **Secondary text holds 4.5:1 on the hover and pressed fills in presentation** (D-67; W0-14, W0-Q1 (b)): presentation light `--muted-foreground` is `#685f52` (was `#706759`): 4.68:1 on pressed, 5.36:1 on the page. An inactive tab takes the text colour when pressed, in every profile. Operations light keeps `#706759` until v4.0.0 (4.15:1 on hover, 3.52:1 on pressed). Client PDFs drawn by udprint read this role (D-66), so their secondary text darkens the same way.
- **Control outlines and field borders at 3:1** (D-67; W0-15, W0-17, W0-Q1 (c)): presentation `--border-strong` (ChoiceGroup, the Checkbox box) and `--input` (every Input, Textarea, NativeSelect, SelectTrigger and `ud-input`) in presentation and operations light are `#8a8172` in light and `#786c5a` in dark, as operations' `--border-strong` already was. Every field in every product gets a visibly darker outline. On presentation dark's `--muted` it is 2.89:1, listed in the tests.
- **Checkbox: a 3:1 box and a dash for "some"** (Δ-42; W0-16): the empty box draws `--border-strong` (was `--border`, 1.15 to 2.18:1). A partly checked box fills like a checked one and draws a dash (lucide `Minus`); it drew the check on an empty box, invisible in dark. A checked box keeps the accent (W0-Q3).
- **The slider's parts at 3:1** (Δ-43; W0-18): the track is `--border`, the range `--interactive-selected-border`, the thumb's ring `--muted-foreground`. Operations light's range on its track is 2.61:1 until v4.0.0.
- **A selected tab and a chosen choice show their press** (Δ-44; W0-19): the selected fill hid the pressed fill, so only the press scale moved, and that is 1 under reduced motion.
- **A checked or on control that is disabled greys out** (Δ-45; W0-20): Checkbox, Switch and TaskCheck take `--interactive-disabled` and `--interactive-disabled-foreground`; the check, the dash and the thumb's place still say the state. ChoiceGroup keeps its chosen look (D-49).
- **Disabled without opacity** (Δ-46; W0-21): a disabled tab and a disabled select item take `--interactive-disabled-foreground` (were faded to 50%), and a disabled active tab the disabled fill. `FieldLabel` takes the disabled colour when its `Field` holds a disabled control; its old rule never matched.
- **A selected table row draws a bar at its start** (Δ-47; W0-22): its first cell draws a 2px inset `--interactive-selected-border` bar, React and `ud-table` (`tr[data-state="selected"]`, which now also takes the selected fill and keeps it under the pointer).
- **Disabled ghost and link buttons draw no box** (Δ-48; W0-23): they took the disabled fill; they keep the disabled text colour. `ud-btn-ghost` the same.
- **The link button's height follows its size** (Δ-49; W0-24, D-33): a compact link was 44px on a desk where every other compact button is 36px. The link variant no longer sets its own height, minimum or padding.
- **`ud-input` text matches Input** (Δ-50; W0-25): 16px below 768px (iOS does not zoom), `--text-sm` from 768px. It inherited 16px everywhere.
- **The static icon button is 44px wide** (Δ-51; W0-26, ban 20): a `ud-btn` with only an icon was 42px wide at 375 under the pick. Use `ud-btn-icon`.
- **A static hover applies only where the pointer can hover** (Δ-52; W0-32): every `:hover` rule in `css/components.css` (the `ud-btn` variants, `ud-pressable`, a `ud-table` body row, the contact footer's links, the gallery's controls) sits inside `@media (hover: hover)`, where Tailwind 4 writes React's `hover:`. A tap on a phone no longer leaves a hover fill behind. Nothing changes with a mouse.
- **The registry draws the same under Tailwind 4** (Δ-53; W0-30's audit): `outline-none` (Input, Textarea, NativeSelect, SelectTrigger, SelectItem, the Dialog and Sheet close buttons, the Slider thumb) is now a transparent outline, `[outline:2px_solid_transparent]`, as Tailwind 3 wrote it. Under Tailwind 4 `outline-none` removed the Slider thumb's focus outline entirely, and in forced colours the fields and close buttons showed no focus. Nothing changes under Tailwind 3. Every border width names its colour on its element, held by a test, and the task example's bare `rounded` is `rounded-[var(--radius)]`.
- **Browser tests no longer fail at random under load** (Δ-57; repository tooling, nothing installed changes): `npm run test:e2e` ran against the Vite dev server, which compiles each module on first request, serves a workbench page as about 165 requests, and pushes a hot update into every open page when a file is saved during the run. One random test per run failed a 30s wait for its page. The suite now builds the showcase once (`scripts/e2e-server.mjs`, React's development build, no minifying) and serves it with `vite preview`; a page is 18 requests. `dist/`, `history/` and `proposals/` are copied when the run starts. `E2E_PORT` moves the server off 4173. `npm run dev` is unchanged.

### For GlobalVision

Repin, sync the tokens, and re-add every item you install by name (the slots changed most of them). From the tokens alone, every field gets a darker outline (D-67) and the accent button's hover and press darken in steps (D-67); your own `components/ui` copies get the pressed roles only when they read `--primary-pressed` and `--destructive-pressed`. Re-added items: a table's header row no longer lights on hover (Δ-38), its lines take `--border` (Δ-41) and a selected row draws a bar (Δ-47); Button, Checkbox, Switch, Slider, Tabs, Select, Field and TaskCheck carry the state fixes above (Δ-42 to Δ-49). An overlay that targets `[data-slot]` can now reach every part; a `Button` inside `DialogTrigger asChild` reports `dialog-trigger`, not `button`, as in shadcn. Under your Tailwind 4, the re-added Slider draws its thumb's focus ring again (it drew none), and Input, Textarea, NativeSelect, Select, Dialog and Sheet show their focus in forced colours (Δ-53). The gallery's hovers apply only where the pointer can hover (Δ-52), as your React `hover:` already does.

### For Boutique

The same. `Avatar` now takes a ref. Visible there: ChoiceGroup's darker outlines and its chosen press (D-67, Δ-44), and the darker field borders (D-67). Re-added, the fields, Select, Dialog and Sheet show their focus in forced colours, and the Slider draws its thumb's focus ring (Δ-53), wherever you install them.

### For UDesign Pages

Copy `dist/tokens.css`: an invalid `ud-input` now shows its danger border (Δ-39), and the static rings, card edge and table lines read the hooks with today's values. Also visible: darker field borders and the gallery's darker hover border (D-67), darker secondary text on presentation pages (D-67), `ud-btn-primary`'s new hover and press (D-67), 14px field text on a desk (Δ-50), a selected `ud-table` row's bar (Δ-47), and no box on a disabled `ud-btn-ghost` (Δ-48). An icon-only `ud-btn` should add `ud-btn-icon` (Δ-51). On a phone, a tap no longer leaves a `ud-btn`, `ud-pressable`, `ud-table` row, footer link or gallery control in its hover look (Δ-52).

## 3.9.0 (2026-11-24)

Print scenario (D-66): udprint, the Python kit for client PDFs, in dist/print/udprint

## 3.8.0 (2026-11-16)

Task tool scenario (D-65): task tokens under data-scenario, TaskCheck, an example screen

### Additive

- **Scenarios** (D-65): a named, approved adaptation inside one profile for one kind of surface, opted into on a region with `data-scenario="<name>"`. Rules: `AGENTS.md` "Scenarios and changing the system", `DESIGN.md` "Scenarios", `README.md` rule 9. A new scenario, token, variant or rule change is approved in the showcase before it is recorded or released.
- **Task tool scenario tokens** (`data-scenario="task"`): `--task-cat-day`, `-business`, `-ideas`, `-dev`, `--task-cat-on`, `--task-priority-high`, `--task-overdue`, `--task-tick`, `--task-tick-on`, `--task-radius`, `--task-row-height`, `--task-box`, `--task-hit`, `--task-hold`, `--task-leave`, `--task-undo-window`, `--task-fade-reduced`. Compiled only under the attribute, with dark values and a reduced-motion rule. Contrast tested in both themes.
- **`TaskCheck`** (registry `task-check`): the tick of a task row, a rounded square in the list's hue with the check drawn as a stroke. Props `checked`, `onCheckedChange`, `hue`, `aria-label`. Installed by name, not in `core`.
- **`examples/task-tool-today.tsx`**: the scenario's reference screen.
- **`udesign-check`**: `raw-motion` passes `linear` in a declaration timed by `var(--task-undo-window)`, the undo countdown.

### Fixed

- `public/r/core.json` and `public/r/lockup.json` carried CRLF line endings inside the lockup's source; rebuilt with LF.

### For GlobalVision

Repin to this release, add `@udesign/task-check` by name, sync the tokens, and put `data-scenario="task"` on the ECHELON layout root.

## 3.7.1 (2026-11-08)

The avatar draws nothing when a name has no letter, with its tests.

### Fixed

- **`Avatar` draws nothing when the name has no letter**: a name with no letter (empty or only whitespace) no longer renders an empty circle. The React component returns nothing, and the static markup omits the element.
- **Tests**: the className order and the empty name are covered.

## 3.7.0 (2026-11-08)

An avatar: a person's initial in a circle beside their name, for a signed card (D-64).

### Additive

- **`Avatar` and `ud-avatar`** (registry `avatar`; D-64): a person's first initial, uppercased with fr-CA rules, in a circle on the brand tone, to sit beside their name on a signed card. Decorative and `aria-hidden`, since the name is always beside it and it never stands alone. Sizes `md` (2rem, the default) and `lg` (2.5rem, `ud-avatar-lg`). Installed by name, not in `core`.

### For Boutique

Add `@udesign/avatar` by name and sync the tokens.

## 3.6.0 (2026-10-27)

A photo with a background of its own fills the gallery's square, the dots read the photo under them, and a quiet button shows a covered photo whole. Decided in `docs/v2/DECISIONS.md` round 22 (D-63), from Kaleb's screenshots of Boutique's item view. Kaleb approved it on 2026-10-27, wording included: the rules it adds to `DESIGN.md` carry `APPROVED 2026-10-27`.

### Additive

- **`GalleryPhoto.fit` and `focus`** (D-63): `fit: "cover"` fills the square edge to edge, its thumbnail too, cropped to the square and keeping `focus`, a CSS object-position. `contain`, the default, changes nothing. `udGallery.markup` takes `{ src, fit, focus }` and writes `data-fit="cover"` and the object-position; a photo without them keeps UDesign Pages' markup, byte for byte. Re-add `gallery`.
- **Dots that read the photo under them** (D-63): over a covered photo, white on a dark one, ink on a light one (`data-tone` on `.ud-gallery-main`), in both builds; on the card, the theme's. A photo from another origin without CORS keeps the theme's dots.
- **The whole photo** (D-63): on a covered photo, a quiet button in the square's corner (`ud-gallery-whole`) opens it as it is in a modal `<dialog class="ud-gallery-view">`, fitted to the screen over the backdrop, with a button to close. Made at mount in both builds, so the markup does not change. Its words are `GalleryMessages.whole` and `close`, optional, defaulting to the document language's ("Voir la photo entière", "Fermer").
- **`--on-dark-photo` and `--on-light-photo`**: theme-stable marks over a photo, as `--backdrop` is the theme-stable scrim.
- **Tests.** In jsdom: the cover mark and the focus on a slide and its thumbnail, none for the default, the plain-JS markup, and the whole-photo button shown on a covered photo only, in the page's words. In Chromium, both builds: a covered photo's box is the slide's and its thumbnail covers; white dots on a dark photo, ink on a light one kept by its top, the theme's on a cut-out; the whole view uncropped at the photo's own ratio with no surface around it, no gallery moved behind it, closed by Escape and its button, the focus given back.

### For Boutique

Re-add `gallery` and sync the tokens, then pass each photo's `fit` and `focus` from its definition (Boutique's framing of each image).

## 3.5.0 (2026-10-27)

The UDesign logo, as one component for every screen. Decided in `docs/v2/DECISIONS.md` round 21 (D-62). Kaleb approved it on 2026-10-27, with the name in ink and not the logo's tan: the rule it adds to `DESIGN.md` carries `APPROVED 2026-10-27`.

### Visible on upgrade

- **The reference screens draw the logo, not a typed name.** `examples/presentation-order.tsx`, `examples/operations-queue.tsx` and `examples/static-catalog.html` use the lockup where they typed "UDesign". A consumer that typed its own is not changed by this release: it moves when it adopts `Lockup` or `ud-lockup`.

### Additive

- **`Lockup`** (registry `lockup`, in `core`; D-62): the official logo as one SVG, the tile in the brand colour with black bars, the name outlined and filled with `currentColor`. It sizes by height (`h-8` by default), is an image named "UDesign" (`title=""` hides it), and `variant="mark"` is the tile alone.
- **`ud-lockup`** in `dist/tokens.css` and `dist/tokens-functional.css`: the static twin, 2rem high; the markup is in `examples/static-catalog.html`.
- **Tests.** In jsdom: the lockup's role and name, `title=""`, the mark's lack of the name, the height from `className`, axe. In Chromium: the reference screen finds the logo by its role and name.

## 3.4.0 (2026-10-27)

Boutique's move to v3.3.0: ChoiceGroup rows with a detail such as a price, one rule above the footer after a band, a card's gallery that loads its opening photo when near, and an unavailable choice named in one piece.

Decisions and measurements: `docs/v2/DECISIONS.md` round 20 (D-59 to D-61 and Δ-29), from the gaps Boutique found moving to v3.3.0. Kaleb approved D-59 to D-61 on 2026-10-27: the rules they add to `DESIGN.md` carry `APPROVED 2026-10-27` instead of `NEEDS-APPROVAL`.

### Visible on upgrade

- **A card's gallery loads its opening photo when it is near** (proposed, D-61). Without `priority`, every photo of the registry `Gallery` waits until it is near, the opening one too, so a page of cards no longer fetches every card's photo with the page. `priority` keeps the page's main image loading at once and fetched first. The square slide holds its room, so nothing moves when a photo arrives. A page whose main image is a `Gallery` without `priority` now loads it lazily: pass `priority` there. Re-add `gallery`. `dist/ud-gallery.js` and its markup do not change.
- **One rule above the footer** (proposed, D-60). After a band that ends the page, `ContactFooter` and `ud-contact-footer` draw no top rule of their own: the band's bottom border is the rule. The band ends `main` (UDesign Pages' condition), ends `main`'s last block, or sits right before the footer. `PageSection variant="band"` now writes `data-band`, which the footer reads. Any other shape, such as a band two blocks deep, keeps the footer's rule. A band in `main` is read through `:has()`, so a browser without it draws two rules there, as before; a band right before the footer is read without `:has()`, by either footer. Re-add `page-canvas` and sync the tokens.
- **An unavailable choice is named in one piece** (Δ-29): "S, Non disponible", where Chromium read "S , Non disponible". The struck-through label still shows, but leaves the accessibility tree, so the button's text content now holds the label twice (shown, then in the name); find a choice by its role and name. Re-add `choice-group`.
- **`dist/tokens.css`** adds the footer's rule after a band, which changes a page that already writes `ud-contact-footer` after a band (one rule where it drew two), and a rows group's sizing (`container-type: normal`), inert until used.

### Additive

- **`ChoiceGroup variant="rows"`** and a per-choice `detail` (proposed, D-59): options a person chooses by what each carries, such as each option's price. One row per choice at every width, drawn as Boutique's option rows were: the text of where it sits, a ring mark that thickens when chosen, a regular label at the start, wrapping inside its row, and the detail at the end, a short figure semibold in the numeric pair. A detail too long for its row moves under the label; `false`, `true`, `null`, a blank string and an empty list are no detail. The same keys and single Tab stop as the buttons, a choice that cannot be had dashed, struck through and said in words, and a name in one piece, "Broderie devant et dos, 79 $". A row presses with the subtle scale of a wide surface. The button grid stays for sizes, and D-49's "each button holds its label alone" stays for the buttons.
- **`DESIGN.md`**: rows in "Choosing one of a few", one rule above the footer in `contact-footer`, and a card's photos in "Showing photos".
- **Tests.** In jsdom: rows' names, Tab stop, keys, layout and axe, and a node, none and a falsy detail; the rows' CSS rule; an unavailable choice's name; the band's mark and the footer's classes; the opening photo's loading with and without `priority`. In Chromium: rows at 375px and 1280px (one row per choice, the detail at the row's end, a long label wrapping inside its row, no sideways scroll), their look against Boutique's numbers (text size and line, label and detail weight, the numeric pair and tabular figures, the mark, the long row's height at 375px), the detail edge cases at 375px, and rows in a table cell and an inline-block; every choice's name read from Chromium's own accessibility tree; the footer's rule for each way a page can end, registry and static, the field after a band included, in `main` and without it; and a card's gallery far below the screen that fetches nothing until it nears, while the main image loads at once, fetched first.

### For Boutique

Move to v3.4.0 (the `@udesign` tag in `components.json`, and the tokens), then re-add `choice-group`, `page-canvas` and `gallery`.

- Options: `OptionPicker` (`pickers.tsx`), Boutique's own rows since the move, becomes `<ChoiceGroup variant="rows">` with each option's price as its `detail` (a string: the row draws it semibold in the numeric pair), in the item view, the kit and organizer entry. Sizes stay buttons. The note with each price that its move report put to Kaleb is no longer needed. Measured against its picker in Chromium, the text, the mark, the price and every row's height and position match; six things still differ (D-59), four held by existing rules and two D-59's own:
  - a row presses to 0.995, not 0.97 (`--motion-press-scale-subtle`, the press of a wide surface);
  - a held group keeps the chosen row's look and dashes only a choice that cannot be had (D-49), where `OptionPicker` dashed every row and greyed all but the chosen one: a visible difference while a group is held;
  - a choice that cannot be had is struck through and said in words (D-49; its options had no such state);
  - with nothing chosen the first row is the Tab stop, and Home and End jump (D-49);
  - the name reads "Broderie devant et dos, 79 $", with a comma (D-59's own);
  - a price too long for its row moves under the label instead of squeezing it (D-59's own); its prices are short, so nothing moves.
- Footer: drop `ONE_RULE` and the `className` it passes to `ContactFooter` in `Frame.tsx`. Its bands' own `data-band=""` (`ItemView.tsx`, `KitForm.tsx`, `ShopHome.tsx`) can go: `PageSection variant="band"` writes it.
- Gallery: nothing to change. Its `Gallery` wrapper already passes `priority={eager}`, so the kit's later cards (`eager={first}`) load their photos when near again, and the item view's main gallery stays at once.
- Names: nothing to change; a test can expect the exact "S, Non disponible".

### For GlobalVision

- It pins v3.1.2, and nothing in this release touches its screens (no `ChoiceGroup`, `Gallery` or `ContactFooter`). When it moves, the 3.3.0 notes apply.

### For `udesignpages`

- Sync `dist/tokens.css` into a new `public/design-system/v3.4.0/`. A page that writes `ud-contact-footer` after a `main` that ends with `ud-page-section-band` now gets one rule from the tokens, by the condition UDesign Pages' own CSS uses for its footer. `dist/ud-gallery.js` and its markup do not change.

## 3.3.0 (2026-10-26)

Boutique's appearance findings ship: fluid page titles, a badge that wraps, a choice group, spacing on the roles with a checker rule, a header, a contact footer and a compact section edge for presentation pages, one gallery for React and static pages, a description list, a skeleton inside a button, and an Alert that announces only when asked.

Decisions and measurements: `docs/v2/DECISIONS.md` round 19 (D-46 to D-58), from Boutique's appearance findings, two items its builder added, and Kaleb's compact section edge. Kaleb approved all thirteen on 2026-10-26, with round 18's eight (D-38 to D-45, shipped in 3.2.0): the rules they add to `DESIGN.md` now carry `APPROVED 2026-10-26` instead of `NEEDS-APPROVAL`.

### Visible on upgrade

- **`Alert` is not a live region by default** (Kaleb, 2026-10-26: "alerts quiet", D-48). It rendered `role="status"`, so every banner shown with the page was announced. An alert whose appearance is the news passes `live` (`role="status"`) or `live="assertive"` (`role="alert"`); an explicit `role` still wins. Remove the `role="presentation"` that only kept an alert quiet. Re-add `alert` to pick it up (D-48).
- **Page titles follow the screen.** `.ud-display` and `.ud-h1` read `--text-display-fluid` and `--text-h1-fluid`: in `presentation`, 40px and 28px on a phone, 56px and 40px from 800px; `operations` does not move. A presentation page that uses either class without a size of its own gets the smaller title below 800px. To hold one title at its fixed size, set the role on the element: `[--text-h1-fluid:var(--text-h1)]` (D-46).
- **Headers space on the roles.** `DialogHeader`, `SheetHeader` and `CardHeader` put 8px between a title and its description (was 6px); a dialog's description still starts 4px under the close icon. Re-add `dialog`, `sheet` and `card` (D-50).
- **`udesign-check` flags spacing off the roles (`spacing-role`, ban 33).** From 8px up, a gap, a stack or a margin between the roles is a finding: 10px, 20px, 48px. Nothing under 8px is, whatever the utility (Kaleb, 2026-10-26: a stack's 2px or 6px, an icon beside its label, an icon's nudge), nor are padding, a negative margin, `var()` and the primitive folders. It reads class strings only, an HTML `class` or a JS string whose every word reads as a class: never copy, a URL or CSS (D-50).
- **An item that uses another takes it from your `@udesign` namespace.** `button`, `alert`, `icon-button`, `status-badge`, `metric-card` and `rolling-consistency-chip` named it by a URL pinned to v1.3.0, v1.3.1 or v1.5.0, so adding `alert` over a current `badge` put the v1.3.0 badge back (no `wrap`), and `icon-button` the v1.3.0 button (no `pending`, no spinner). They now name `@udesign/<name>`, the release `components.json` points at. Without that namespace, shadcn looks `@udesign` up in its public directory: where none is listed it stops before it writes a file, and where one is, it takes the dependency from that registry, whoever runs it, so set the namespace yourself. `core` and the items that use no other still install from their URL. Boutique and GlobalVision both set it.
- **`press-missing`** reads a primitive that wears `ud-btn`, `ud-pressable` or `ud-gallery-thumb`, the static classes of `dist/tokens.css` with a press of their own, as pressed. Any other `ud-` class lends none.
- **`dist/tokens.css` grows** by the gallery skin, `ud-page-header`, `ud-contact-footer`, the compact section edges, `ud-description-list`, and `ChoiceGroup`'s container queries: inert until used, except where `ud-gallery` already is. There the skin is the one its own `ud-gallery.css` drew, and the arrows stay centred while that file is still linked, before or after the tokens, so the tokens sync and the gallery swap can ship apart.
- **The reference screens.** The presentation one opens with `PageHeader` and one action (it had three navigation links), meets its first band at a compact edge, announces the proof's approval in a status after the action row, and ends with `ContactFooter`; the operations one renders no count for a section with none; the static one uses `ud-page-header` and `ud-contact-footer`.

### Additive

- **`choice-group`**, in `core`: one choice shown as buttons, for sizes, options and colour swatches (`variant="swatch"`). One Tab stop, arrow keys that move, choose and stop at the group, a choice that cannot be had saying so in words, a note under the group tied by `aria-describedby`, and explicit columns by container query: one row when every choice gets 4rem, otherwise rows of one count, the last at most one shorter, never one alone, unless that takes two rows more than filling them. A disabled group keeps its choice and its chosen look, and with `name` it posts as a native radio group does: the chosen value, or nothing. It takes its parent's width and wraps by the column rule, in a phone's grid, list item, `fieldset` or dialog too; where its parent's width comes from its content, it asks for three touch targets, 9.25rem (D-49).
- **`gallery`**, installed on its own (it adds `swiper@14.3.0`), and **`dist/ud-gallery.js`** for pages without React: one gallery, one skin (`ud-gallery` in the tokens) and one behaviour (`gallery-core.ts`). It keeps UDesign Pages' `ud-gallery.js` markup and API byte for byte. The arrow keys move only the gallery in focus or under the pointer, never one behind a modal, and Page Up and Page Down scroll the page (D-54, D-55).
- **`PageHeader`** and **`ContactFooter`**, in `page-canvas`, with `ud-page-header` and `ud-contact-footer`: the lockup and at most one action in one row a touch target high, and the public contact the page supplies (D-52, D-53).
- **`PageSection compact="top" | "bottom" | "both"`**, with `ud-page-section-compact-top` and `-bottom`: a short head and its first band meet at `--space-8` each, 64px at every width instead of 129px on a desktop (D-56).
- **`description-list`**, in `core`, with `ud-description-list`: labels beside their values, as UDesign Pages sets its specifications (D-57).
- **`Badge wrap`**, for a long label in a narrow container; one line stays the default (D-47). **`Skeleton asChild`**, for a placeholder where only phrasing content may go, such as a price inside a `Pressable` (D-58).
- **`DESIGN.md`**: the fluid title roles, a badge that wraps, choosing one of a few, the spacing roles and ban 33, nothing empty takes room (D-51), the page header and contact footer, compact section edges, showing photos, listing specifications, and the alert's live region.
- **Tests.** The fluid roles in every block and helper; the badge, alert, skeleton and description list in jsdom with the real utilities where it matters; `ChoiceGroup`'s column rule for every count to 40 in every range, its keys, note and swatches, a disabled group's look and form data, and what it asks for in a parent sized by its content; the checker's new rule and its calibration cases; the gallery's build, markup parity, API and key routing (a field inside a shadow root, a gallery behind a modal with no pointer event, a destroyed or unmounted gallery, a second `destroy()`), and `onShow` skipping the opening photo; the press classes in step with the stylesheet; the examples' client boundary; an untagged version's history snapshot; the clean install of the gallery, and of `alert`, `icon-button` and `metric-card` one by one over a current core, every file this release's, and, against stand-ins for shadcn's directory, an application without the namespace; and in Chromium: the titles, the badge in a narrow card, choice-group rows (at 375px in the parents a phone puts a group in, the registry's dialog included), both gallery builds (keys, behind an open modal and an arrow pressed the moment one opens, Page Down, copies and alt text, centred arrows whichever stylesheet loads last and with the old `ud-gallery.css` linked, motion, no layout shift, a drag), the description list, the header, footer and compact edge at 375, 600 and 1440px, and a nothing-empty audit of the reference screens.

### For Boutique

Each item replaces a bridge; move to v3.3.0, re-add the changed registry components (`alert`, `badge`, `card`, `dialog`, `sheet`, `skeleton`, `page-canvas`) and add the new ones (`choice-group`, `description-list`, `gallery`).

- Titles: drop `DISPLAY_SIZE` (`Frame.tsx`) and `NAME_SIZE` (`ItemView.tsx`); the opening skeleton can read `h-[var(--text-display-fluid)]`.
- Badge: replace `BADGE_WRAPS` (`src/app/lib/badge.ts`) with `<Badge wrap>`.
- Choices: replace `choiceClass` and `radioKeys` (`SizePicker.tsx`), the column part of `sizes.ts` (`FITS`, `sizeColumns`, `sizeColumnVars`) and `choices.css` with `ChoiceGroup`, passing `sizeNote(...)` as its `note`; `ColourPicker` becomes `variant="swatch"`. `sizeNote` and `surchargeOf` stay: they are Boutique's data.
- Spacing: B6 drops its dialog-header exemption. `udesign-check` reports its spacing off the roles from 8px up: two on `feat/appearance-standard` (`gap-5` in `Blocks.tsx` and `Organizers.tsx`), ten on `main`, eight of them on participant screens that branch already respaces (`docs/checker-rules.md`).
- Header and footer: `Header` and `Footer` in `Frame.tsx` become `PageHeader` (the lockup as children, "Ce n’est pas vous ?" as `action`) and `ContactFooter` fed by `contact.ts`.
- Compact edge: drop the local padding override between the head and the items band; `compact="bottom"` on the head (beside `FIRST_SECTION`) and `compact="top"` on the band.
- Gallery: drop `src/app/styles/ud-gallery.css`, its import, `tests/unit/gallery-copy.test.ts` with `scripts/lib/gallery-copy.ts`, and the Swiper code in `Gallery.tsx` (`SwipeGallery`, `speed`, `a11y`, the `keyboard` prop and `pageUpDown: false`); `Gallery.tsx` maps its slides onto the registry `Gallery`. Keep `@import "swiper/css/bundle"`.
- Alerts: drop `role="presentation"` on its 22 alerts; add `live` to `JoinForm.tsx`'s closed or unreachable notice, the one alert that relied on the old default.
- Specifications: `SpecsList`'s `dl` becomes `DescriptionList`.
- Price placeholder: the tile's `<Skeleton className="h-5 w-16" />`, a div inside a button, becomes `<Skeleton asChild><span className="inline-block h-5 w-16" /></Skeleton>`.
- Its appearance standard's rules marked "To move to DESIGN.md" (2, 6, 7, 10, 11 and 21) become pointers to `DESIGN.md`, and rule 16 points at the design system's gallery instead of UDesign Pages' README.

### For GlobalVision

- It pins v3.1.2, so nothing changes until it moves. Then `udesign-check` reports 16 `spacing-role` findings in `app`, `components`, `lib` and `hooks`, its only findings, from 10px to 80px (`space-y-5` 8, `gap-2.5` 3, `mt-5` 2, `space-y-10`, `mt-20`, `mb-10`); its 126 stacks spaced 2px or 6px pass (D-50, `docs/checker-rules.md`). Its `alert.tsx` is a local fork that defaults to `role="alert"`, and 33 of its 58 alerts rely on that default, 15 of them danger alerts shown on a failure. Before it re-adds `alert` or `core`, which replace the fork, it passes `live="assertive"` on those 33 (every `<Alert` with no `role` in `app`, `components`, `lib` and `hooks`), or they stop being announced and nothing fails. Kaleb kept the quiet default (D-48). `operations` titles do not move.

### For `udesignpages`

- Sync `dist/tokens.css` (and `tokens-functional.css`) into a new `public/design-system/v3.3.0/`. Its 1,500 or so product pages whose `.ud-h1` has no size of its own get the fluid title on phones; the 44 pages that set the clamp by hand see no change and can drop it.
- The gallery: copy `dist/ud-gallery.js` beside the tokens, drop the `ud-gallery.css` link (the skin is in the tokens) and point the script at the copy in `scrapers/shared/ud_gallery.py` `head()`, then regenerate. Keep `swiper-14.3.0/`. The markup does not change: `ud_gallery.gallery()` and `udGallery.markup()` already write what the new file reads.
- Optional, by hand: `ud-page-header`, `ud-contact-footer` and `ud-description-list` replace the header, footer and `.specs` CSS its generators write.

## 3.2.0 (2026-10-26)

Boutique's registry findings ship: a native select for long lists, dense grids and phones, dialogs and sheets that hold or drop their close button, a pending button that keeps its name, a press that eases under Tailwind 4, and a shell that keeps its toolbar height on a short phone page.

Decisions and measurements: `docs/v2/DECISIONS.md` round 18 (D-38 to D-45), from Boutique's registry findings (issue #1). Every rule they add to `DESIGN.md` carries `NEEDS-APPROVAL` until Kaleb answers.

### Visible changes

- **The press eases under Tailwind 4.** The nine press-scaled controls transitioned `transform` only, and Tailwind 4 compiles `scale-*` to the separate `scale` property, so the press jumped. They transition both now; re-add `button`, `checkbox`, `dialog`, `pressable`, `select`, `sheet`, `slider`, `switch` and `tabs` to pick it up (D-38).
- **A pending `Button` keeps its accessible name.** The label turns transparent instead of `visibility: hidden`, so it still holds the width and is still read. Remove any `aria-label` added only to name a pending button (D-39).
- **Dialog and sheet headers.** The close button's room moves from `DialogHeader` and `SheetHeader` to `DialogTitle` and `SheetTitle`, so the description and a block placed in it run out to the footer's edge. In `operations` a one-line title row is 9px taller, so the description starts below the button's icon (D-41).
- **`AppShell` below `md`.** The rows are `auto minmax(0, 1fr)` at every width, in `AppShell` and in `ud-app-shell`, so a short phone page no longer stretches the toolbar. Remove a `max-md:grid-rows-[auto_minmax(0,1fr)]` override (D-42).
- **Fields.** `SelectTrigger` answers hover with `--interactive-hover`. `Input`, `Textarea`, `SelectTrigger` and `NativeSelect` draw their border in `--tone-danger-foreground` under `aria-invalid="true"`, so a field already marked invalid now shows it (D-44).

### Additive

- **`native-select`**, in `core`: the platform's own select, dressed as `SelectTrigger`, for long lists, dense grids of many selects and phones. It changes nothing on `<body>` when it opens. `DESIGN.md` "Choosing a select" says when to use it over `Select` (D-43).
- **`closeDisabled` and `hideClose`** on `DialogContent` and `SheetContent`. Escape and a press outside still call `onOpenChange(false)`: the caller decides there (D-40).
- **`dist/tokens.css` registers `--removed-body-scroll-bar-size`** as a property that does not inherit, from the new source `css/registry.css`. A `Select` choice costs one full-page style pass less, three down to two (measured on a 4,146-element page); `Dialog` and `Sheet` share the same scroll lock. Read the property on `<body>` only; below it, it is now `0px` (D-45).
- **Tests.** A press-scale check over the registry, the examples and the static classes; the pending button's name asserted with the real utilities applied in jsdom and in Chromium; the held dialog, the title row's geometry and the native select's untouched `<body>` measured in the showcase; both shells measured on a short phone page; the invalid border's contrast on every field surface.

### For Boutique

- Remove the `aria-label` that only repeats a pending button's label, the DOM guard on the dialog's close button (`HeldDialog.tsx`, `SendDialog.tsx`: pass `closeDisabled={busy}`), the `AppShell` row override in `Shell.tsx`, and its own `@property` rule in `operations.css`.
- Re-add the registry components for the press transition. Its own `Gallery.tsx`, `KitProduct.tsx`, `pickers.tsx` and `SizePicker.tsx` press with a scale and transition `transform` only: add `scale` to each list.

### For GlobalVision

- It pins this package by tag, so nothing changes until it moves to v3.2.0. Its shadcn copies of `select`, `input` and `textarea` pick up the hover and invalid states only when re-added.

## 3.1.2 (2026-09-29)

The checker reads a primitive that renders through a sibling's variants helper as having that helper's press.

## 3.1.1 (2026-09-29)

The checker no longer flags linear in an infinite animation: a continuous loop has no other correct curve.

## 3.1.0 (2026-09-29)

Accent text and icons get their own role, --primary-text: the accent's darker shade in light themes and its lighter shade in dark. The checker names the replacement for every fill used as text.

## 3.0.0 (2026-09-29)

The brand and functional aliases are removed, and GlobalVision's recommendations ship: focus, hover and Switch states that meet their contrast rules, phone navigation in a sheet, compact desktop toolbars, composition bans 28 to 32 with new checker rules, and a measured layout audit.

Decisions and measurements: `docs/v2/DECISIONS.md` round 16 (D-33 to D-36, Δ-22 to Δ-28).

### Pairing

- `udesign-docs` needs its own release beside this one: `standards/design/udesign-contract.md` (ratified decision 1) and the GlobalVision overlay still say `data-design="functional"`. Move both pins in one change.

### Breaking or visible changes

- **Profile aliases removed.** `data-design="brand"` and `"functional"` select nothing; write `presentation` and `operations`. `udesign-check` flags a root still on the old names.
- **Phone navigation.** `AppShellSidebar` hides below `md`. Render the same nav in a `Sheet` (`side="left"`) opened from a menu `Button` first in the toolbar, as `examples/operations-queue.tsx` does. Static HTML: add `popover` and an `id` to `ud-app-shell-sidebar`, and a `ud-app-shell-menu` button with `popovertarget` (D-36).
- **Compact toolbars on a desktop mouse.** From `md` on a fine pointer, every control inside `AppShellToolbar` (and `ud-app-shell-toolbar`) is 36px; touch keeps 44px. Ban 20 is now a touch rule (D-33). Remove any per-route compact recipe.
- **Focus.** Light themes draw focus in the deep accent (`--interactive-focus`, `--ring`, `--sidebar-ring`): the accent base was 2.1 to 2.4:1. Fields ring inside their border; other controls draw an outline with a transparent gap instead of Tailwind's white ring offset.
- **Hover and pressed** step off the page floor, `--secondary` and each other in every profile and theme: operations light hover was invisible on the floor, presentation hover invisible on a secondary button.
- **Switch** off state: `--muted` track, `--muted-foreground` border and thumb. **Checkbox and Switch** change colour on press. **Tabs** no longer shift 2px on selection.
- **Select and Tooltip** float on `--shadow-3`, visible in `operations`. **`SheetContent`** is a flex column, so content starts at the top of a side sheet. **Dialog and Sheet headers** reserve the close button's space.
- **Button `size="compact"`** keeps its touch floor under Tailwind 3 too: `[@media(pointer:coarse)]:` replaces `pointer-coarse:`, which Tailwind 3 dropped.

### Additive

- **`--highlight`** marks matched text. Never a tone family.
- **`Card`** carries `data-slot="card"`. **`Slider`** forwards `aria-valuetext` to its thumbs. `closeLabel` and `scrollLabel` document their English defaults.
- **`DESIGN.md`**: fill and foreground roles, one `h1` per screen, "Containment" and "Card grids" promoted from GlobalVision, and bans 28 to 32 (D-35).
- **Checker**: `fill-as-text` (ban 28), `toolbar-wrap` (ban 30), `press-missing` (ban 16, primitive folders only); `raw-motion` also flags framer-motion literals, `delay-<n>`, `duration-[<n>]` and `--animate-*`; `div-onclick` covers `motion.div`; `em-dash` catches the `\u2014` escape.
- **`tests/e2e/layout-audit.spec.ts`** measures stretched cards, toolbar edges and phone overflow on the reference screens, served at `showcase/examples.html`.

### For GlobalVision

- Retire the workarounds for the toolbar tokens (`components/app-toolbar.tsx`), field rings (`input`, `textarea`, `select`, `input-group`, combobox), `switch.tsx`, `tabs.tsx`, `components/highlight-text.tsx` (use `--highlight`) and the Slider `aria-valuetext` forward. Its shadcn copies pick up the new `--ring` automatically.
- Expect about 180 `fill-as-text` findings, each a contrast failure in one theme, 1 `press-missing` (`toggle-group.tsx`) and 2 new `raw-motion`.

### For `udesignpages`

- Resync `dist/tokens.css`. Four page stylesheets use `color: var(--destructive)` or `color: var(--primary)` (ban 28).

## 2.1.0 (2026-09-26)

CardTitle takes an as prop for its heading level, the showcase shows the v2 type scale and compares v1 snapshots correctly, and line endings are pinned to LF.

## 2.0.0 (2026-09-26)

Two profiles that differ in structure, a merged ban list, a portable checker, static component classes, and reference screens.

Start at `AGENTS.md`: six rules, then the checker. Two profiles that differ in structure, not zoom: `presentation` in `PageCanvas`, `operations` in `AppShell`. A merged, numbered ban list in `DESIGN.md`. A portable checker (`npx udesign-check <paths>`). Static-HTML component classes inside `dist/tokens.css`. Reference screens in `examples/`: one per profile and one static page.

### Pairing

- `udesign-docs` `v0.9.0` pairs with this release. A product pinned below `v2.0.0` stays on `udesign-docs` `v0.8.0` or earlier; move both pins in one change. At `v0.9.0` the design contract no longer carries the ban list or the token vocabulary: they live here.

### Breaking or visible changes

- **Profile names.** `data-design` values are `presentation` and `operations`. `brand` and `functional` still resolve as aliases for this release; update before v3.
- **Type scale shape forks.** `presentation` headings gain contrast against the body, `operations` headings lose it and rank by weight. The scale is emitted as `--text-display`, `--text-h1`, `--text-h2`, `--text-h3`, `--text-body`. `CardTitle`, `DialogTitle`, `SheetTitle` read `--text-h3`: 20px in `presentation` (was 18px), 15px in `operations`. `.ud-display` is 56px in `presentation`, 24px in `operations`. Move hand-sized headings to `--text-*`.
- **Radius.** `operations` corners are 0px, not 2px; pills stay round. Registry components read `--radius*` instead of Tailwind's `rounded-sm/md/lg`, so `presentation` controls that were `rounded-md` move from Tailwind's 6px to the documented 10px. Re-add the components to pick it up. Consumers hard-coding radius should use `--radius-*`.
- **Elevation.** `presentation` cards float on `--shadow-2` (visible: a soft drop shadow on `Card` and `MetricCard`). `operations` resolves `--shadow-1` and `--shadow-2` to `none`.
- **Figures** resolve through `--font-numeric` and `--font-numeric-variant`. `presentation` metric values and ring labels move from JetBrains Mono to proportional Geist; `operations` keeps tabular mono. `TableHead` and `TableCell` gain a `numeric` prop.
- **Padding.** `Card`, `Dialog`, `Sheet`, and `TableCell` vertical padding read `--surface-padding`: 12px in `operations`, unchanged in `presentation`. A single `p-0` now wins completely, so a `p-0 sm:p-0 gap-0` workaround reduces to `p-0`. To get 24px back in `operations`, set `--surface-padding: 24px` on the root.
- **`DESIGN.md` component frontmatter** now matches the registry: `button-secondary` has no border, `button-outline` is a 1px `--border`, buttons use the body face (Geist 500), cards have 16px corners and `--surface-padding`.

### Additive

- **`PageCanvas` and `AppShell`** (registry `page-canvas`, `app-shell`, both in `core`). A screen composed outside its profile's shell does not conform (ban 27), and the checker says so.
- **Static-HTML component classes** in `dist/tokens.css` and `dist/tokens-functional.css`: `ud-btn` (primary, secondary, outline, ghost), `ud-card`, `ud-badge`, `ud-table`, `ud-table-scroll`, `ud-input`, `ud-empty-state`, `ud-pressable`, and the shell classes (`ud-page-canvas`, `ud-page-section`, `ud-app-shell` and its parts). Inert in a React consumer: no registry component uses a `ud-` class name.
- **The checker**, `bin/udesign-check.mjs`. What it flags and what it leaves to reading: `docs/checker-rules.md`.
- **`examples/`** ships in the package.

### Bans

- One numbered list in `DESIGN.md` "Banned design patterns". Bans 1-19 keep their numbers from the contract, so every existing citation still resolves; 20-27 are new.
- Ban 4 is scoped by profile: `presentation` may elevate cards, `operations` keeps shadows for true overlays (ban 21). Bans 1 and 2 lost wording that applied to one consumer only; the banned artifacts are unchanged.

### Documents that moved or changed in `udesign-docs`

- The motion reference moved into this repository as `docs/motion-contract.md`, with eleven values corrected to match `dist/tokens.css`. Code that matched `dist/tokens.css` was always right; code that matched the old document was not.
- `udesign-contract.md` lost about 70 lines of GlobalVision implementation detail. Recover them from the `udesign-docs` `v0.6.0` tag and re-home them in GlobalVision; its contract has a hole until it does.
- GlobalVision's own repin test will report its four documentation pins as changed.

### For `udesignpages`

- Sync `dist/tokens.css` byte-identically over `public/design-system/udesign-tokens.css` and assert identity. Syncing alone is nearly invisible but not a no-op: the layer's `min-height: 44px` reaches every `ud-btn` (38.5px to 44px), and the one `ud-badge` on `patterns.html` gains a 1px border. Then delete the inline `.ud-btn`, `.ud-badge`, card and swatch rules page by page, which removes their raw `100ms ease` transitions. Once deleted, `ud-btn-secondary` loses its hairline border, `ud-btn-outline` goes from a 1.5px ink border to 1px `--border`, and buttons take the body face. Rebuild cards as `ud-card`, clickable cards as `<a class="ud-pressable ud-card">`.
- `public/design-system/patterns.html` is superseded by the component layer; its `.ud-btn` has no pressed state (ban 16).

### For GlobalVision

- Its `components/ui/card.tsx` and `dialog.tsx` are local forks, not the registry versions, so the padding and radius fixes reach it only once it re-adds those components from the registry.
- The compiled token files grew by the component block. Nothing to do.

## 1.5.0 (2026-08-20)

Feedback floor: an open motion duration vocabulary, press and pending states on every interactive primitive, and spinner, skeleton, and pressable in core.

## 1.4.0 (2026-08-17)

Motion token layer, capped intensity scale, data-game gamification scoping, and three motion primitives (progress ring, rolling-consistency chip, moment)

## 1.3.1 (2026-07-18)

Patch registry button/checkbox/switch/dialog upstream bugs and add Slider primitive

## 1.3.0 (2026-07-15)

Expand semantic tokens and add the UDesign source registry.

## 1.2.0 (2026-07-14)

- Added the functional design profile with compact Geist typography, sharper geometry, stronger warm-stone borders, and flat operational surfaces.
- Compiled the brand and functional profiles into the combined token stylesheet and added a functional-only stylesheet.
- Added live brand and functional profile switching to the showcase.
- Updated release snapshots to preserve both combined and functional-only token output.
- Documented the dual-profile architecture, build process, and verification flow.

## 1.1.0 (2026-07-13)

- Added the canonical `DESIGN.md` specification and automated design-rule validation.
- Rebuilt the showcase as a React, Vite, TypeScript, and Tailwind application with interactive page and viewport previews.
- Added impactful and functional layout guidance plus standardized entity-color roles.
- Added release preflight checks, version history previews, and the reusable consumer handoff guide.

## 1.0.0 (2026-07-11)

Initial release. Ported from the udesignpages design system (Studio White + Cream Atelier): brand accent, warm-stone neutral scale, status colors, functional role aliases, Montserrat/JetBrains Mono type scale, radius/space/shadow scales.
