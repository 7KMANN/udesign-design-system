# Wave 1 plan: v4.0.0, "The look"

Status: proposal, plan only. Written 2026-12-12 for ECH-527 by the planner, from `roadmap.md`
(sections 2.1, 2.3, 3, 4.3, 5, 6 and 7.3), `proposals/a-quiet-canvas/` (README and tokens.css),
`proposals/a-opt-lines-tables` and `a-opt-density-toggle`, `wave-0-plan.md`, `wave-0-approval.md`
and the owner answers of 2026-12-11. Branch `feat/v4-waves`, on top of wave 0 (`3e85687`, v3.10.0,
unreleased) and the toolchain move (section 1.3), which lands in the working tree before slice 1.
Nothing in it is approved. Nothing is released, versioned, tagged, committed or pushed. Each
visible change is shown to Kaleb in the browser, both themes and 375px, before any `D-nn` becomes
`APPROVED` (roadmap 4.3, AGENTS.md "Changing this repository").

How the numbers were taken:

- Contrast: computed with the WCAG 2.x formula of `tests/contrast.test.mjs` from the hex values in
  `dist/tokens.css` and A's `tokens.css`. Scratch scripts, not in the repo:
  `C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w1/planner/`.
- Heights: computed from tokens, not measured. Each builder measures with the workbench's
  `measure=1` and the page tests.
- Sizes: **S** under 30 minutes, **M** 30 to 90 minutes, **L** more than 90 (it crosses a slice's
  cut line).
- "Kaleb" quotes his words. "Lead's reading" is the workflow lead's interpretation, a default
  stated as such. "Planner's reading" is this plan's own; each one is listed again in section 10.

---

## 0. The answers this wave builds

| Topic | Kaleb, 2026-12-11 | What wave 1 builds |
|---|---|---|
| The look | "the more im looking at it the more im liking the A So swithc to that" | A. Quiet Canvas becomes the operations base: D-69. |
| Library (Q1) | "Look first, then Base UI (Recommended)" | Wave 1 stays on Radix. |
| Cards (Q4) | "No border ever, tone in content (Recommended)" | D-71, section 3.6. |
| Control size | "32 everywhere on a mouse (Recommended)" | 32px on a fine pointer from md, toolbars and compact included; 44 on touch and below 768px; 40 on the floor. In D-69. |
| Row lines (Q6) | "Lists none, tables light (Recommended)" | D-70, section 3.4. |
| Density (Q7) | "44 default 36 toggle but this is a main GLOBALVISION setting for example or anywhere in a project settings not per page appearance mode is now more than just like or dark mode we have more options" | Lead's reading: an app-wide Appearance setting on the root. D-70, sections 3.2 and 3.3. |
| Contrast (wave 0) | "Yes, build all as proposed (Recommended)" | #8a8172 light and #786c5a dark field and checkbox borders in every profile. It is his later answer, so it wins over A's lighter `--input` in operations light (2.5). |
| Badges | "I really like B but having icons for each will be hard to maintain so A and B" | Lead's reading: the status pill with a dot goes away everywhere. A, a square tone tag, is the default; B, a tone icon plus text, is a variant with one fixed icon per tone. D-72, section 3.5. |
| Q2 rows, Q3 undo | "Title opens, controls work (Recommended)", "Apply now, 8s Annuler toast (Recommended)" | Later waves. Context only. |
| Overnight | "All of the waves" | Built on this branch, nothing released. |
| W0-Q6 (not asked) | none | v4.0.0 drops the React 18 and Tailwind 3 promise (Δ-58). The toolchain agent does it. |

---

## 1. Scope

### 1.1 In wave 1

- A's operations tokens into the base, with the fixes of section 2 (D-69).
- Row lines and the density Appearance setting (D-70), cards (D-71), badges A and B with Counter
  (D-72), Button pending keeping focus (D-73), the new static patterns of batch 1 (D-74).
- The roadmap's wave 1 components: Card (spec 1), Button (2), Table rows, header row, row lines,
  sort header, sticky header (3), NavItem, `AppShell`'s work panel, the sidebar on the canvas and its
  rail, the body size (8), Badge and Counter (10), field height and padding (15).
- What wave 0 put off to v4.0.0: hover on Checkbox, Switch and Tabs; lucide-react pinned; and four
  items it held for a decision, which A's specs now settle (2.12).
- Static batch 1 (roadmap 5), CSS only.
- Proposals retired, a compare view against v3.10.0, docs, records, CHANGELOG, roadmap section 6.

### 1.2 Not in wave 1

Base UI, Popover, Menu, Combobox, Toaster and undo (wave 2). ListRow, the selection model, DataTable,
a sticky first column, filter chips, React pagination and progress (wave 3). Peek, `AppShellHeader`,
breadcrumbs (wave 4).

The presentation profile keeps its look except where an answer reaches it: badges (both profiles by
Kaleb's answer), MetricCard's tone moving into its content (3.6), presentation dark pressed (2.4)
and the dark field border (2.6). Presentation controls stay 44px on a mouse (planner's reading:
"32 everywhere on a mouse" was asked about A, an operations look). Presentation cards keep their
neutral border (planner's reading: roadmap spec 1 writes `--card-border` "transparent in
operations").

### 1.3 What every slice assumes after the toolchain move

The toolchain agent (React 19, Tailwind 4 for the showcase, shadcn CLI 4, the README compatibility
target; wave-0-plan section 5) lands before slice 1. Do not plan or redo it. After it:

- The compatibility target from v4.0.0 is React 19 and Tailwind 4 (Δ-58). The test install fixtures
  install React 19 and Tailwind 4 consumers.
- Tailwind 4 syntax is allowed in `registry/`: the `bg-(--card)` variable shorthand, the
  `pointer-fine:` and `pointer-coarse:` variants, and `data-open:` twins beside
  `data-[state=open]:` (wave-0-plan 5.2). Use it in lines you write; do not rewrite untouched lines;
  keep one style per file. Tailwind 3 workarounds in lines you touch may go.
- `forwardRef` may stay. A new component follows the convention the toolchain agent applied (its
  CHANGELOG lines say which); if it applied none, use `forwardRef` like its neighbours.
- shadcn CLI 4 builds the registry: `npm run build:registry`. A `registry:hook` item is allowed if
  `scripts/test-registry.mjs` accepts it; if not, ship the hook as `registry:lib`.
- Slices never edit `package.json`, `package-lock.json`, `vite.config.ts`, the Tailwind config,
  `playwright.config.ts` or the showcase's Tailwind entry CSS. Page CSS such as
  `showcase/src/pages/ops/ops-queue.css` belongs to the slice that owns the page.
- Nothing is committed between slices: each slice works on top of the uncommitted working tree.
  Read `git status` and `git diff --stat` first. Never `git checkout --`, `git stash`, `git reset`,
  `git clean` or a branch switch.

---

## 2. The known issues, decided

### 2.1 Control corners: 6px

A's README table reads 4/6/10 and roadmap 2.1 says "Controls at 4 is open (7.3, item 17)"; A's
`tokens.css` builds `--radius-sm` 4, `--radius` 6, `--radius-lg` 10, and A's own departures say
"Controls are 6px, not 4". **Decision:** controls, nav items, filled rows, fields and task rows read
`--radius` (6px). `--radius-sm` (4px) is for small marks: the checkbox box, the badge tag, the
counter, keycaps. `--radius-lg` (10px) is for cards, the work panel, alerts, menus and dialogs.
**Why:** spec 2 (Button), spec 8 ("6px corners") and spec 15 (fields) say 6; the overlay Kaleb chose
by eye is 6; 4 would need a `--control-radius` split no spec asks for. Derived entry, part of D-69.

### 2.2 Group heading row: 44; column header row: 36

A's README says 36 for a group heading; A's `tokens.css`, roadmap 2.1 and spec 3 say "a row header
in the body, such as a group heading, stays a 44px row". **Decision:** the column header row is
`--table-head-height` (36 on a fine pointer, 3.2); a group heading in the body is a body row at
`--row-height` (44, 36 compact). **Why:** three sources against one, and a body row is something you
scan and, from wave 3, act on. Same derived entry as 2.1.

### 2.3 Operations dark: one distinct step each

A's dark `--muted`, `--canvas-hover` and `--panel-hover` are all #211e1a. A's pressed #25211c sits
1.027 above that hover, under the 1.03 ladder floor. Dark `--surface-raised` (Dialog, Sheet) is
#211e1a too, so a dialog's close button shows no hover. A's dark well #12100e is 1.00 against a card
in the panel (#11100e). **Proposed** (`PROPOSED`, derived entry):

| Operations dark role | A as built | Proposed | Ratios |
|---|---|---|---|
| `--background` (canvas) | #11100e | same | |
| `--card`, `--popover` (panel) | #191714 | same | |
| `--surface-raised` (Dialog, Sheet) | #211e1a | #191714, the panel; `--shadow-3`'s 1px rim separates it | hover on it 1.09 |
| `--muted` | #211e1a | #1e1b18 | 1.04 on the panel, 1.11 on the canvas |
| `--canvas-hover`, `--panel-hover` | #211e1a | #221f1b | 1.04 on muted, 1.09 on the panel, 1.16 on the canvas |
| `--canvas-pressed`, `--panel-pressed` | #25211c | #27231f | 1.05 on hover, 1.10 on muted |
| `--secondary` | #2b2722 | same | 1.05 above pressed |
| `--interactive-selected` | #382f25 | same | 1.19 on pressed, 1.25 on hover |
| `--surface-sunken` (the well) | #12100e | #0c0b0a | 1.03 on a card in the panel, 1.10 on the panel |

Text on the new steps: body #f4f1ea 13.83 or more, muted text #c4b9a8 8.06 or more, focus ring and
`--primary-text` #dec5a6 9.39 or more, danger #f0a59d 7.85 or more. The cost: dark muted fills
(Tabs list, Skeleton, table footer) sit 1.04 off the panel instead of 1.08.

Light has the same shape: `--muted` and `--panel-hover` are both #f4f1ea. It stays (light muted is
1.13 off the white panel, and Kaleb saw it), with one rule in both themes: a control on a muted fill
(a tab in the Tabs list, a segment) reads the canvas ladder, as a card in the panel does (A rule 4).
Light #efe9dd on #f4f1ea 1.08; dark #221f1b on #1e1b18 1.04.

### 2.4 Presentation dark pressed

Wave 0's #38322a is 1.04 from selected #382f25. **Proposed** #3e382f (`PROPOSED`, derived entry):
1.13 from selected, 1.18 from hover #322d26, 1.28 from secondary #2b2722; body text 10.28, muted text
5.99, focus ring 6.98, danger 5.84. Presentation light and operations sit at 1.12 or more already.

### 2.5 Operations light `--input`: #8a8172

A pins #d6cdb9. Kaleb's later contrast answer wins: `--input` stays #8a8172 (3.84 on white, 3.41 on
the canvas and on a card in the panel, 3.18 on canvas hover, 3.01 on secondary #e9e3d6). A's
override is not carried into the base.

### 2.6 #786c5a on dark muted fills: build #7c705e and ask

#786c5a is 2.89 on presentation dark `--muted` #2b2722, and 2.89 on operations dark `--secondary`
#2b2722 under A. #7c705e reaches 3.06 on both and 3.39 or more on every other dark surface.
**Decision:** build #7c705e for dark `--input` and `--border-strong` in both profiles, as a derived
entry marked `PROPOSED`, and ask Kaleb on the approval page: "Dark field borders one step lighter,
#786c5a to #7c705e, so a field on a muted fill reaches 3:1?" It keeps his intent, is 4 units
brighter, and reverts in one token. `KNOWN_BOUNDARY_GAPS['brand dark']` empties.

### 2.7 Operations light items wave 0 left under target

With A in the base they pass, and `PENDING_V4['functional light']` empties: muted text #685f52 on
canvas hover 5.19, panel hover 5.56, pressed 4.68, secondary 4.91, selected 5.25; the slider range
#9e7545 on its track (`--border`, now #e4ded0) 3.08; the selection bar #9e7545 on `--border` 3.08.

### 2.8 Row rules where A has none: static `ud-table`, task, record and floor rows

Wave 0 left these on the 1px `--border-width` line. Q6 decides them: data tables (React `Table`,
static `ud-table`) draw `--row-divider` under every body row but the last; lists (the queue, task
rows, the record's activity and property rows, the floor's job rows) draw none and separate by
space and hover. `--border-width` stays 1px everywhere: A's pane rule 2, which zeroed it, is not
carried, so keycaps, sticky edges and field boxes keep their line. Row lines read their own token.

### 2.9 Queue rows at 60px: intended

The 60 is the showcase page's own rule, `.oq-row { min-block-size: calc(var(--row-height) +
var(--space-4)) }`: a two-line row, title over meta, which Kaleb saw when he chose A. Keep it. A
two-line list row is `--row-height` plus 16 (60; 52 compact; 72 floor); a one-line list row is
`--row-height`. It stays page CSS, with that sentence as its comment, until ListRow (wave 3) makes it
a variant. Derived entry.

### 2.10 Cell padding follows the row

A's 8px block padding makes a row holding a 32px control 48 tall. **Decision:** `--cell-padding-y`
is `max(0px, (var(--row-height) - var(--control-height)) / 2)`: 6px default, 2px compact, 8px
floor, 0 on touch (row 44, control 44), 4px floor on touch. Ban 33 allows the 2px and 6px half
steps. The header row is `max(36px, var(--control-height))`: 36 on a mouse, 44 on touch, 40 on the
floor, 52 floor on touch, so a sort button always fits. Derived entry.

### 2.11 A card in a dialog

Spec 1 left open "a card inside a dialog, which is white on white in light". **Decision:** Dialog
and Sheet content scope the panel ladder as the panes do (A rules 1 and 4 apply to
`[data-slot=dialog-content]` and `[data-slot=sheet-content]`), so a card in a dialog takes
`--panel-card`. Part of D-71.

### 2.12 Wave 0's held items

- W0-09, StatusBadge on Spinner: taken in D-72. The Spinner's 2px ring is accepted.
- W0-11, the Button setting its own text size: taken. Spec 2 gives the label 14px weight 500, which
  is `--text-body` in operations; presentation buttons read their own `--text-body` (16px), so they
  do not move.
- W0-04's wrapped badge: taken in D-72, the tag reads `--text-xs-leading`.
- The React Table's scroll region focus ring: taken in W1-18, matching `ud-table-scroll`.
- W0-21's static label rule: stays held (no static page writes a label beside a `ud-input` yet).

---

## 3. Specs

### 3.1 The operations base after wave 1

A's values (roadmap 2.1, A's `tokens.css`) become the operations profile's own tokens in
`tokens/functional.tokens.json`, with the changes of section 2. The overlay's data-slot rules 1 to
8 become component code or tokens, never a global stylesheet of slot selectors (AGENTS.md: the
registry reads tokens; `css/registry.css` only where a rule has no component).

| Group | Light | Dark |
|---|---|---|
| Canvas `--background`, sidebar | #f4f1ea | #11100e |
| Panel `--card`, `--popover`, `--surface-raised`, `--shell-panel` (from md) | #ffffff | #191714 |
| `--shell-edge` (the panel's rim) | #e4ded0 | #2b2722 |
| `--sidebar-border` | transparent | transparent |
| Current nav item `--sidebar-accent` | the panel | the panel |
| `--border` (lines) | #e4ded0 | #474036 |
| `--border-strong`, `--input` | #8a8172 | #7c705e (2.6) |
| `--secondary` | #e9e3d6 | #2b2722 |
| `--secondary-hover`, `--secondary-pressed` | #e4ded0, #d6cdb9 | #322d26, #38322a |
| `--muted` | #f4f1ea | #1e1b18 |
| `--muted-foreground` | #685f52 | #c4b9a8 |
| `--canvas-hover`, `--canvas-pressed` | #efe9dd, #e4ded0 | #221f1b, #27231f |
| `--panel-hover`, `--panel-pressed` | #f4f1ea, #e4ded0 | #221f1b, #27231f |
| `--panel-card` (a card in the panel) | #f4f1ea | #11100e |
| `--interactive-selected`, its bar | #f3ead9, #9e7545 | #382f25, #dec5a6 |
| `--surface-sunken` | #efe9dd | #0c0b0a |
| `--row-divider`, `--row-divider-width` | #e4ded0, 1px | #474036, 1px |
| `--header-divider` | #e4ded0 | #474036 |
| `--card-border` | transparent | transparent |

Shape and type (both themes): radius 4/6/10 (2.1); `--surface-padding` 16 (20 floor); sidebar
`--sidebar-width` 15rem; `--shell-inset` 8px and `--shell-radius` 10px from md; `--toolbar-height`
44 (56 floor); `--control-padding-x` 12, compact 10; `--field-padding-x` 12; focus ring 2px at a 1px
offset; `--content-max` 64rem; `--peek-width` A's formula; type display 24 at -0.02em
(`--tracking-display`), h1 20, h2 16, h3 14, body 14/20 (`--text-body-leading`), secondary 13/18,
label 12/16, every title 600 (`--fw-heading`); `--font-numeric` is the body face (Geist tabular),
mono only for codes. Task scenario: `--task-radius` reads `--radius`, `--task-row-height` stays a
literal 44 (D-65 keeps compact out of the scenario).

Presentation: unchanged except `--secondary-hover` and `--secondary-pressed` (aliases of today's
hover and pressed, no visible change), dark pressed #3e382f (2.4), dark `--input` and
`--border-strong` #7c705e (2.6), and the badge hooks (3.5).

New hooks go into `HOOK_VAR` in `scripts/build.mjs` with their fallbacks, as wave 0 did.

### 3.2 Pointer and density

`data-density` sits on `<html>`, beside `data-design` and `data-theme`. Operations only;
presentation ignores it (planner's reading: no presentation screen has dense rows).

| Value | Who sets it | Rows | Header | Controls, nav items | Toolbar | Text, padding |
|---|---|---|---|---|---|---|
| absent or `default` | the default | 44 | 36 on a mouse | 32 on a mouse from md; 44 on touch and below 768 | 44 | body 14, padding 16 |
| `compact` | the user, in the product's settings | 36 on a mouse from md; 44 on touch and below 768 (ban 20) | 36 | as default | 44 | as default |
| `floor` | a floor product (Shop Floor, a press screen) | 56; 60 on touch | 40; 52 on touch | 40; 52 on touch (compact 48); touch target 48 on touch | 56 | body 16, secondary 14/20, h1 24, padding 20 |

- "A mouse from md" is `@media (min-width: 768px) and (pointer: fine)`; touch is
  `(pointer: coarse)`. Below 768 a fine pointer keeps 44 too.
- Tokens it moves: `--row-height`, `--table-head-height` (2.10), `--cell-padding-y` (2.10),
  `--control-height`, `--control-height-compact`, `--touch-target-min`, `--nav-item-height`,
  `--toolbar-height`, and on the floor `--surface-padding`, `--text-body`, `--text-sm`,
  `--text-sm-leading`, `--text-h1`, `--text-h1-fluid`. Compact moves `--row-height` only (the other
  values derive from it). Static `ud-*` classes read the same tokens, so static pages follow.
- Selectors, emitted by the build: `:root[data-design="operations"][data-density="X"]`,
  `:root[data-design="operations"] [data-density="X"]`, `.design-operations[data-density="X"]`,
  `.design-operations [data-density="X"]`. Products set the root only. The descendant forms are for
  documentation surfaces (showcase pages, workbench specimens), as rule 6 lets a documentation
  surface switch profile. No product puts a density switch on a table or a page.
- `comfortable` goes (it was never a token value; the workbench offered it). A `data-density`
  value the build does not know falls back to the default.
- Build: the media and density blocks come from a token group (for example
  `tokens/conditions.tokens.json`, one group per condition), emitted by new code in
  `scripts/build.mjs`, so `tests/token-contract.test.mjs` can read them. Not hand-written CSS.

### 3.3 The Appearance setting: theme and density

The design system ships the mechanism and a pattern products copy (lead's reading of Q7):

- **Hook** `use-appearance` (registry, 1.3): `useAppearance({ storageKey = "ud-appearance",
  defaultTheme = "system", defaultDensity = "default", initial, onChange })` returns `theme`
  (`light | dark | system`), `resolvedTheme`, `density` (`default | compact`), `setTheme`,
  `setDensity`. It writes `data-theme` and `data-density` on `document.documentElement`, follows
  `prefers-color-scheme` when the theme is `system`, stores the pair in `localStorage` by default,
  and calls `onChange` so a product with accounts (GlobalVision) saves it per user. `initial` takes
  the saved value from the server. `floor` is not a user choice: a floor product pins it on `<html>`.
- **Pre-paint script:** the same module exports `appearanceScript(storageKey)`, a string a product
  puts in `<head>` so the attributes are set before first paint (DESIGN.md "Theme behavior" already
  asks this for the theme).
- **Settings pattern:** `examples/appearance-settings.tsx`, a settings section "Apparence" with two
  `ChoiceGroup`s, fr-CA first: "Thème" (Clair, Sombre, Système) and "Densité" (Standard, 44px rows;
  Compacte, 36px rows on a computer). Documented in README "Appearance" and in DESIGN.md, where
  "Theme behavior" becomes "Appearance: theme and density".
- **Showcase:** a Density control beside the Theme toggle (Default, Compact, Floor), URL key
  `density=`, written on `<html>` and sent to compare frames with the theme. Floor is offered there
  only to review Shop Floor. The ops-floor page keeps `data-density="floor"` on its own shell, as
  Shop Floor sets it on `<html>`. Removed: `OpsTable`'s `DensitySwitch` ("Compact rows"), the
  `data-density-control` selects on the queue and table pages, and the `[data-big-table]` hook. The
  workbench `density=` parameter keeps `default | compact | floor`.

### 3.4 Row lines

- Tokens: `--row-divider` (`var(--border)`: #e4ded0 light, #474036 dark) and
  `--row-divider-width` (1px), plus `--header-divider` for the one line under the column header.
- Tables light: React `TableRow` in a body and `.ud-table tbody tr` draw
  `var(--row-divider-width) solid var(--row-divider)` under each row but the last. The line sits on
  the cells (`border-bottom` on `td` and `th`), so it shows with collapsed borders and with a sticky
  header (`a-opt-lines-tables` does the same). The header row keeps `--header-divider`.
- Lists none: list rows draw no line in any component or page. The queue, task, record and floor
  pages drop theirs (2.8).
- Not a contrast requirement: a divider carries no meaning on its own (WCAG 1.4.11 covers
  meaningful graphics). The rows' alignment and hover carry the structure. Measured, no threshold:
  1.34 on white, 1.19 on a card in the panel, 1.75 on the dark panel.

### 3.5 Badges: A the tag, B the icon

Lead's reading of Kaleb's answer: the status pill with a dot goes away everywhere (Badge and
StatusBadge, both profiles, React and the static `ud-badge`).

- **A, the default** (`variant="subtle"`, the name kept so call sites keep working): a square tag,
  tone fill (`--tone-X-surface`) and tone text (`--tone-X-foreground`), `--badge-radius` 4px, no
  dot, no border.
- **B, a variant** (`variant="icon"`): a small icon in the tone plus the word, no box. The icon is
  fixed per tone, chosen once in `badge.tsx`, so no status ever needs its own icon. Icon
  `aria-hidden`; the word carries the meaning; the icon's shape and the word mean B never relies on
  colour (ban 11).
- **`solid`** stays. **`outline`** goes (a bordered pill; breaking, maps to `subtle`).
- Tones: neutral, info, success, warning, danger, progress, brand.

| Tone | lucide-react icon (file) | Why this shape |
|---|---|---|
| neutral | `Circle` (circle.js) | an empty mark |
| info | `Info` (info.js) | the i |
| success | `CircleCheck` (circle-check.js) | done |
| warning | `TriangleAlert` (triangle-alert.js) | a triangle, unlike any circle |
| danger | `OctagonAlert` (octagon-alert.js) | an octagon, unlike the triangle |
| progress | `Contrast` (contrast.js) | a half-filled circle, under way |
| brand | `Star` (star.js) | the accent's highlight |

All seven exist in lucide-react 0.435.0, the version installed today. Pin lucide-react in
`registry.json`'s dependencies to the range that has these names (the toolchain agent may have
pinned it; check first).

| Size | Operations | Presentation |
|---|---|---|
| A: height, text, padding | 20px (`--badge-height`); 12/16; 2px block, 6px inline | 24px; 12/16; 4px block, 8px inline |
| A: weight (`--badge-weight`) | 500 (spec 10) | 600, as today |
| B: icon, gap, text | 14px, 6px, `--text-sm` in `--foreground` | 16px, 6px, `--text-sm` in `--foreground` |
| Wrapped (`wrap`) | `--text-xs-leading` per line (W0-04) | the same |

- **StatusBadge:** `<StatusBadge tone variant>` renders Badge; the `icon` prop is removed (B gives
  the icon). `busy` renders `Spinner` (W0-09): in A it sits before the word inside the tag at 12px;
  in B it replaces the tone icon at the icon size. `aria-busy` stays.
- **Counter** (new, spec 10): a count in the tag shape, neutral tone, tabular figures, height 18
  (operations) or 20 (presentation), min width equal to its height, renders nothing when the count
  is 0 or empty (planner's reading: the tag shape, not a pill, so pills stay for Switch, Avatar and
  the slider thumb only, ban 12).
- **Static:** `.ud-badge` is the neutral tag; `.ud-badge-info`, `-success`, `-warning`, `-danger`,
  `-progress`, `-brand`, `-neutral` set the tone; `.ud-badge-solid`; `.ud-badge-icon` (B) draws the
  tone's icon with `::before` and a CSS mask of the lucide SVG as a data URI, coloured
  `--tone-X-foreground`; `.ud-badge-wrap`; `.ud-badge[aria-busy="true"]` shows a `.ud-spinner`
  child instead; `.ud-counter`. The SVG paths carry lucide's ISC notice in a comment, and a test
  compares each mask's path data with lucide-react's own icon nodes so they cannot drift.
- **Contrast pairs** (added to `tests/contrast.test.mjs`, all four quadrants): tag text, tone
  foreground on tone surface, 4.5 (exists; lowest 5.86, brand light); B icon, tone foreground on
  every surface a badge sits on (background, card, popover, muted, secondary, canvas and panel hover
  and pressed, selected, panel card), 3:1 (lowest computed 5.21, brand light on pressed); B text,
  foreground on the same surfaces, 4.5.

### 3.6 Cards (Q4)

- No card has a border in operations: `--card-border` is transparent; presentation keeps its
  neutral border (1.2). Card and `ud-card` read `--card-border`, `--radius-lg`, `--surface-padding`;
  no shadow in operations (ban 21).
- A card is one tone step off what it sits on: white on the canvas; `--panel-card` inside the
  panes, a Dialog or a Sheet (2.11), where its fields turn white and the canvas ladder comes back.
- `CardHeader` gains an action slot (the title at left, one secondary or ghost action at right,
  never the accent).
- No card inside a card in operations: DESIGN.md says so, and the workbench shows a list or a rule
  instead.
- Tone lives in content: MetricCard drops its tone fill and tone border in both profiles (planner's
  reading: one component, one rule) and shows its change in the metric tone plus a sign and an arrow
  (`ArrowUp`, `ArrowDown`, `Minus`), so the change never relies on colour.

### 3.7 Button (spec 2)

One height (`--control-height`: 32 on a mouse from md, 44 touch and below 768, 40 floor); `compact`
keeps its name and only narrows padding (10); icon buttons square at the same height; label
`--text-body` weight 500 (W0-11). Secondary hover and pressed read `--secondary-hover` and
`--secondary-pressed`. Destructive hover reads a token, not `opacity-90` (add
`--destructive-hover` if it does not exist). Focus reads `--focus-ring-width` and
`--focus-ring-offset`. **Pending (D-73):** label transparent, Spinner after
`--motion-delay-indicator`, width kept, `aria-busy`, and focus stays: `aria-disabled="true"` instead
of `disabled`, with clicks and Enter ignored while pending. This amends AGENTS.md rule 3's wording
and DESIGN.md "Feedback primitives" ("disables it"); D-39 stays.

### 3.8 Table (spec 3, the wave 1 part)

Body rows `--row-height` with `--cell-padding-y` (2.10) and `--cell-padding-x` 12; the header row
`--table-head-height` with `--header-divider`; row lines (3.4); the selected row's fill and 2px bar
(wave 0); a group heading row (`TableRow` with `data-row="group"`, a `th scope="rowgroup"` spanning
the columns, label 12/16 600 muted, a body row's height, no collapse yet); the scroll region draws
the focus ring `ud-table-scroll` draws (2.12); `stickyHeader` on `Table` (the header cells stick, the
divider drawn as an inset shadow so it sticks with them); `TableHead` takes `sort`
(`ascending | descending | none`) and `onSort`, renders a ghost button with `ArrowUp`, `ArrowDown`
or `ChevronsUpDown`, and sets `aria-sort` on the `th`. A sticky first column is wave 3.

### 3.9 AppShell, NavItem and the rail (spec 8)

- **Work panel from md:** the toolbar and the panes form one panel: margin `--shell-inset` (top,
  right, bottom), `--shell-radius` corners, a 1px `--shell-edge` rim, the toolbar's bottom line
  `--header-divider`, the panes clip (`overflow: hidden`), fill `--shell-panel`. Inside the panel
  the ladder is the panel's (`--interactive-hover: var(--panel-hover)`, pressed likewise). Below
  768 the panes go full bleed in `--shell-panel` with no inset.
- **Sidebar** on the canvas, no edge, 15rem. **Body size:** `AppShell` sets `--text-body` and
  `--text-body-leading` on itself (A issue 7). **Toolbar:** 44 (56 floor); its children are no
  longer forced to the compact height (on a mouse every control is already 32).
- **NavItem** (new): height `--nav-item-height`, `--radius`, inline padding 8, icon 16, gap 8,
  label `--text-body`; current item (`current` gives `aria-current="page"`) is a tab of the panel
  (`--sidebar-accent`) with a 600 label; hover from the canvas ladder; a Counter slot at the end;
  `asChild` for router links. **NavGroup**: a 12/16 600 muted heading that is a disclosure button
  (`aria-expanded`), its items below.
- **Rail** (cut line, first to move to wave 4): `AppShell` with `data-sidebar="rail"` uses
  `--sidebar-rail-width` (4rem); NavItem labels become visually hidden with a Tooltip; counters hide.
- **Static:** `ud-app-shell` gets the same panel; `ud-nav`, `ud-nav-item` (`aria-current`),
  `ud-nav-group` as `<details><summary>`.

### 3.10 Fields (spec 15)

Input, Textarea, NativeSelect, the Select trigger: height `--control-height`, inline padding
`--field-padding-x` 12, `--radius`, border `--input` (2.5, 2.6), text one line and centred (A rule
6's `padding-block: 0` moves into NativeSelect); a one-line Textarea is as tall as an Input. The
Dialog and Sheet close button's room is recomputed for 32px controls (D-41, Δ-25). Static
`ud-input`, `ud-native-select` follow.

### 3.11 Static batch 1

Twins of React items approved in this wave (derived entries): the `ud-app-shell` work panel,
`ud-card` tokens, `ud-btn` height, destructive, link and pending, the `ud-badge` family and
`ud-counter`, `ud-nav-item` and `ud-nav-group`, `ud-native-select`, `ud-table` additions,
`ud-spinner`, `ud-skeleton`, `ud-alert` (spec 21). New static patterns, whose React twins come in
wave 3 (D-74, cut line, the first to move): `ud-search`, `ud-progress`, `ud-steps`,
`ud-pagination`, `ud-disclosure` (spec 22).

---

## 4. Items

Each item: size; what changes; files; the record; the test; where Kaleb sees it. Pages are showcase
addresses (`?page=...&design=operations&theme=light|dark&viewport=desktop|mobile`) or workbench
addresses (`?component=<name>&quadrants=1`). "Section" points to this plan.

### Slice 1: tokens, proposals, records

- **W1-01 · A's operations tokens into the base.** L. Section 3.1 light, shape and type; the
  typography helpers (`.ud-display` to `.ud-label`, weight 600, display tracking) in the build's
  helper block. Files: `tokens/functional.tokens.json`, `tokens/udesign.tokens.json` if a primitive
  is needed, `scripts/build.mjs`. Record: D-69, derived entry 2.1/2.2. Test:
  `tests/token-contract.test.mjs` (every value of 3.1 in the operations blocks; presentation
  unchanged but for 2.4 and 2.6). Shows on: every ops page, `task`, `print`.
- **W1-02 · Operations dark ladder, raised and well.** S. Section 2.3. Files: as W1-01. Record:
  derived entry. Test: contrast (W1-07). Shows on: ops pages dark; `?component=dialog`.
- **W1-03 · Presentation dark pressed #3e382f.** S. Section 2.4. Record: derived entry. Test:
  contrast. Shows on: `?component=button&quadrants=1` (Pressed column).
- **W1-04 · Dark `--input` and `--border-strong` #7c705e.** S. Section 2.6. Record: derived entry,
  asked. Test: contrast, `KNOWN_BOUNDARY_GAPS` emptied. Shows on: `?component=input&quadrants=1`.
- **W1-05 · New roles and hooks, values only.** S. Section 3.1 table rows from `--shell-edge` down,
  `--secondary-hover` and `--secondary-pressed`, `--badge-radius`, `--badge-height`,
  `--badge-weight`, `--fw-heading`, `--tracking-display`, `--text-body-leading`,
  `--sidebar-rail-width`, `--destructive-hover` if absent; `HOOK_VAR` gains the hooks. Components
  read them in later slices. Record: D-69 to D-72 as each uses them. Test: token-contract.
- **W1-06 · Pointer and density emission.** M. Section 3.2 and 2.10. Files: `scripts/build.mjs`, a
  token group for the conditions. Record: D-69 (control heights), D-70 (density). Test:
  token-contract reads each emitted block; a workbench spec measures a Button at 32 (mouse), 44
  (touch emulated, and 375), 40 (`density=floor`), a table row at 44 and 36 (`density=compact`).
  Shows on: `?component=table&density=compact`.
- **W1-07 · Contrast tests.** M. Sections 2.3 to 2.7, 3.5. Remove the emptied pending lists; add:
  muted on panel, canvas hover on background and on muted, panel hover on the panel, pressed on
  hover (both ladders), selected on pressed (1.10), secondary hover on secondary and pressed on
  secondary hover (1.03), sunken on panel card, hover on raised (1.03); muted text and body text on
  every new fill (4.5); `--input` on panel card, canvas hover and secondary (3). File:
  `tests/contrast.test.mjs`.
- **W1-08 · Proposals retired.** M. Section 5, first part. Files: `proposals/index.json`,
  `proposals/README.md`, `proposals/a-quiet-canvas/*`, `proposals/a-opt-*/*`, the one filter line
  in `showcase/src/App.tsx`, `tests/e2e/workbench.spec.ts` and `workbench-controls.spec.ts` (the
  `PICK` loops and `KNOWN_*[proposal]` keys collapse to the base), `tests/e2e/proposal-options.spec.ts`
  (deleted; its questions are answered), the 16 `*-a-quiet-canvas-win32.png` baselines (deleted with
  their loops). Record: derived entry. Test: a spec that the Proposal menu lists no retired slug and
  that `proposal=a-quiet-canvas` falls back to none.
- **W1-09 · Records skeleton.** M. Section 6. Files: `docs/v2/DECISIONS.md` (round 27, D-69 to D-74
  as `PROPOSED` with Kaleb's words, the derived entries of section 2), `CHANGELOG.md` (section 6.2),
  `docs/research/2026-12-components/roadmap.md` (header bullets and section 6, Q6 and Q7 answered).
  Test: `scripts/design-utils.mjs`'s em dash check passes on them.

### Slice 2: shell, navigation, Appearance

- **W1-10 · AppShell work panel, sidebar, body size, toolbar.** M. Section 3.9. Files:
  `registry/new-york/ui/app-shell.tsx`, `showcase/src/workbench/specs/app-shell.tsx`. Record: D-69
  (amends D-20). Test: a workbench spec measures the inset 8, the corners 10, the rim colour, the
  panes clipping, the sidebar without an edge, body 14/20, the toolbar 44 with 32px children on a
  mouse. Shows on: `ops-queue` at 1440 and 375, both themes.
- **W1-11 · NavItem, NavGroup, Counter.** L. Sections 3.9 and 3.5 (Counter). Files: new
  `registry/new-york/ui/nav-item.tsx` and `counter.tsx`, `registry.json`, new workbench specs
  `nav-item.tsx` and `counter.tsx`, the ops pages' sidebars use NavItem. Record: D-69 (NavItem),
  D-72 (Counter). Test: workbench matrix baselines for both (new), `aria-current`, the group's
  `aria-expanded`, Counter renders nothing at 0, heights 32/44/40. Shows on:
  `?component=nav-item&quadrants=1`, the ops pages' sidebar.
- **W1-12 · Sidebar rail.** M, cut line. Section 3.9. Files: `app-shell.tsx`, `nav-item.tsx`.
  Record: D-69. Test: width 64 and labels reachable by name. Shows on: `?component=app-shell`.
- **W1-13 · Static shell and navigation.** M. Section 3.9. Files: `css/components.css`
  (`ud-app-shell` panel, `ud-nav`, `ud-nav-item`, `ud-nav-group`, `ud-counter`),
  `examples/static-catalog.html`. Record: derived entry (twins). Test:
  `tests/component-css.test.mjs` (each class reads the same tokens as its React twin). Shows on: the
  workbench static rows for app-shell and nav-item.
- **W1-14 · `use-appearance` and the settings pattern.** M. Section 3.3. Files: new
  `registry/new-york/hooks/use-appearance.ts` (or `lib/`), `registry.json`,
  `examples/appearance-settings.tsx`, README "Appearance". Record: D-70. Test: a unit test of the
  hook in jsdom or the browser (writes both attributes, `system` follows the media query, storage,
  `onChange`), and `appearanceScript` sets the attributes before React mounts.
- **W1-15 · Showcase Appearance and compare.** M. Sections 3.3 and 5. Files:
  `showcase/src/App.tsx`, `showcase/src/workbench/params.ts`, `showcase/src/pages/ops/OpsTable.tsx`
  and `OpsQueue.tsx` (density controls removed), new `showcase/public/frozen/v3.10.0/tokens.css`.
  Record: D-70, the proposals derived entry. Test: `tests/e2e/showcase.spec.ts` (the density control
  writes `data-density` on `<html>` and the URL, a compare frame follows it, the Tokens picker lists
  v3.10.0 and loads the frozen file, the Proposal menu is hidden when no proposal is live).

### Slice 3: cards, tables, lists

- **W1-16 · Card.** M. Section 3.6 and 2.11. Files: `card.tsx`, `dialog.tsx` and `sheet.tsx` (the
  panel ladder scope on their content), `css/components.css` (`ud-card`), the card workbench spec.
  Record: D-71. Test: `tests/e2e/workbench-card.spec.ts` (no border in operations, a border in
  presentation, `--panel-card` in a pane and in a dialog, the action slot). Shows on:
  `?component=card&surface=panel&quadrants=1`, `ops-record`.
- **W1-17 · MetricCard: tone in content.** S. Section 3.6. Files: `metric-card.tsx`, its workbench
  spec, `showcase/src/pages/Dashboard.tsx` if it passes tone. Record: D-71. Test: the change shows a
  sign and an arrow; no tone fill or border. Shows on: `?component=metric-card&quadrants=1`.
- **W1-18 · Table.** L. Section 3.8. Files: `table.tsx`, the table workbench spec. Record: D-70
  (lines), D-69 (heights; supersedes D-28). Test: workbench measures rows 44 and 36, header 36,
  cell padding 6 and 2, a line under each body row but the last, `aria-sort`, the scroll region's
  focus ring, the sticky header staying visible on scroll. Shows on: `ops-table`,
  `?component=table&quadrants=1`.
- **W1-19 · Static `ud-table` additions.** M. Section 3.4 and 3.8. Files: `css/components.css`
  (`ud-table` row divider, header divider, `ud-table-sticky`, `ud-table-sort`, `ud-table-group`),
  `examples/static-catalog.html`. Record: derived entry (twins). Test: component-css.
- **W1-20 · Lists none.** S. Section 2.8 and 2.9. Files: `showcase/src/pages/ops/ops-queue.css`,
  `OpsQueue.tsx`, `OpsRecord.tsx`, `OpsFloor.tsx`, `showcase/src/pages/TaskTool.tsx` and
  `pages/task-tool/*` where a row draws a line. Record: D-70, the queue-row derived entry. Test:
  `tests/e2e/pages.spec.ts` asserts no list row has a bottom border; layout-audit stays clean.

### Slice 4: buttons, fields, badges

- **W1-21 · Button.** M. Section 3.7. Files: `button.tsx`, `icon-button.tsx`, `css/components.css`
  (`ud-btn` height, `ud-btn-destructive`, `ud-btn-link`, `ud-btn[aria-busy]`), the button spec.
  Record: D-69 (height), D-73 (pending). Test: `tests/e2e/workbench.spec.ts` (heights, a pending
  button keeps focus and ignores Enter and clicks, secondary steps), component-css. Shows on:
  `?component=button&quadrants=1`.
- **W1-22 · Fields and the close-button room.** M. Section 3.10. Files: `input.tsx`, `textarea.tsx`,
  `native-select.tsx`, `select.tsx`, `dialog.tsx`, `sheet.tsx`, `css/components.css` (`ud-input`,
  `ud-native-select`). Record: D-69 (amends D-41 and Δ-25), derived entry (twins). Test: workbench
  measures 32/44/40 and the one-line Textarea; text not clipped at 32. Shows on:
  `?component=input&quadrants=1`, `native-select`, `select`, `textarea`, `dialog`.
- **W1-23 · Hover on Checkbox, Switch, Tabs.** S. Section 2.3 (a control on a muted fill reads the
  canvas ladder). Files: `checkbox.tsx`, `switch.tsx`, `tabs.tsx`. Record: derived entry. Test: the
  forced-state matrices. Shows on: `?component=checkbox|switch|tabs&quadrants=1`.
- **W1-24 · Badge A and B, StatusBadge, busy, static badges.** L. Section 3.5. Files: `badge.tsx`,
  `status-badge.tsx`, `spinner.tsx` if a size is missing, `registry.json` (lucide pin),
  `css/components.css` (`ud-badge` family, `ud-spinner`), the badge and status-badge specs, call
  sites in the showcase that pass `icon` or `variant="outline"`. Record: D-72. Test: contrast pairs
  (3.5), component-css (the mask paths equal lucide-react's icon nodes), workbench matrices. Shows
  on: `?component=badge&quadrants=1`, `?component=status-badge&quadrants=1`, `ops-queue`,
  `ops-table`.

### Slice 5: static batch, docs, approval

- **W1-25 · The rest of static batch 1.** L, cut line on the new patterns. Section 3.11. Files:
  `css/components.css` (`ud-alert`, `ud-skeleton`, then `ud-search`, `ud-progress`, `ud-steps`,
  `ud-pagination`, `ud-disclosure`), `examples/static-catalog.html`, workbench static rows. Record:
  derived entry (twins), D-74 (new patterns). Test: component-css; axe on the static catalog.
- **W1-26 · Imitation pages from the registry.** M, cut line (roadmap 4.4). Rebuild `Login`,
  `Dashboard`, `Analytics` from registry parts so they show the new base. Record: none (showcase).
  Test: pages render, axe clean.
- **W1-27 · Docs.** M. Section 6.3. Files: `DESIGN.md`, `AGENTS.md` (rule 3), `README.md`.
- **W1-28 · Approval page and roadmap.** M. Files: new
  `docs/research/2026-12-components/wave-1-approval.md` (section 9), roadmap section 5's wave 1 row
  ("Built ... unreleased"), CHANGELOG final pass. Test: the full suite.

---

## 5. Proposals after A

- `proposals/a-quiet-canvas/tokens.css` becomes a comment only: "In the base since v4.0.0 (D-69).
  Empty so old links still load." Its README gains a first paragraph: built into the base in wave
  1; this file is the record of what A proposed; where the base differs, `wave-1-plan.md` section 2
  says why. The contrast table stays as history.
- The six `a-opt-*` overlays become comments only, the same way. Their READMEs stay as the record
  of what Kaleb compared.
- `b-clear-ledger`, `b2-ledger-quiet-cards`, `c-workshop`, `h-calm-workshop` stay as written, as
  history. They were overlays on the v3.10.0 base and no longer render as designed on v4.0.0;
  their READMEs say so in one line.
- `proposals/index.json`: each entry gains `"status"`: `"in-base"` (A, `a-opt-lines-tables`,
  `a-opt-density-toggle`, whose 44 and 36 were taken and whose switch moved to settings),
  `"answered"` (the other four options), `"archived"` (b, b2, c, h). `recommended` is false on all.
  `proposals/README.md` explains the three states and that a new proposal starts with no status.
- **The Proposal menu** lists only entries with no status. With none live it is hidden, and `[` and
  `]` do nothing; the code stays for later waves. An address naming a retired slug loads without an
  overlay.
- **Compare v3.10.0 against wave 1:** v3.10.0 is not released, so `history/v3.10.0` does not exist
  and slices must not create it. A frozen copy, `showcase/public/frozen/v3.10.0/tokens.css`, is
  taken with `git show 3e85687:dist/tokens.css` (LF). The Tokens picker lists it as "v3.10.0
  (frozen)" while `versions.js` does not list v3.10.0; once released, the picker uses `history/`
  and the frozen copy is deleted. Compare opens on `frames=v3.10.0:none,current:none`. Limit, as
  roadmap 4.4 says: release compare is tokens only, so the v3.10.0 frame draws today's components
  on v3.10.0 tokens. The page baselines' diffs are the component before and after.

---

## 6. Records

### 6.1 `docs/v2/DECISIONS.md`, round 27

Follow round 26's format: `## Round 27 - 2026-12-12 (wave 1, the look)`, then Evidence, Kaleb's
answers (quoted, section 0), Status, the D entries, then "### Derived in round 27, not asked". If
the toolchain agent opened round 27 or took Δ numbers, use the next free round and continue from
the file's "The next derived ID is" line. Every entry is `PROPOSED`; none is `APPROVED`.

- **D-69 · The operations archetype is A. Quiet Canvas.** Kaleb's words on the look and on control
  size. Supersedes D-19 items 2 and 4, D-27 items 1 and 2 (including "Rejected: 16px"; display
  stays 1.71x its body, inside the 1.8x contract test), D-28; amends D-20 (inset work panel,
  sidebar without an edge), D-33 and ban 20 (32 on a mouse from md, toolbars and compact included;
  44 on touch and below 768; 40 floor), D-22 ("control height stays 44px" goes), D-41 and Δ-25,
  D-65 departures 1, 5 and 11 into the base, the DESIGN.md "card" entry. Keeps D-02, D-07, D-08,
  D-09, D-21, D-23 with bans 7 and 10, D-35, D-36, D-42, D-50, bans 12 and 24, Δ-22, Δ-23 and every
  motion role. **D-11: `PROPOSED` superseded, pending Kaleb's own words.** D-11 is his dictated
  conviction ("UDesign values simplicity over minimalism"; "Density is not a fault in
  operations"); A's calmer screen departs from its consequences 1 and 2. Write the question for him;
  do not mark D-11 superseded.
- **D-70 · Row lines and density.** Kaleb's Q6 and Q7 words. Lists none, tables light (3.4); the
  Appearance setting with the lead's reading said as such (3.2, 3.3); no per-table or per-page
  switch.
- **D-71 · Cards carry no border; tone in content.** Kaleb's Q4 words. 3.6 and 2.11; the presentation
  border kept as the planner's reading.
- **D-72 · Badges: the tag and the icon.** Kaleb's words; the lead's reading (the pill with a dot
  goes away; B's icon fixed per tone). 3.5. Takes W0-09 and W0-04's wrap.
- **D-73 · A pending button keeps focus.** No owner words: roadmap spec 2. Amends AGENTS.md rule 3's
  wording and DESIGN.md "Feedback primitives".
- **D-74 · Static batch 1's new patterns.** `ud-search`, `ud-progress`, `ud-steps`,
  `ud-pagination`, `ud-disclosure`. Only if slice 5 builds them.
- **Derived, in this order:** corners 6 and the group heading 44 (2.1, 2.2); the operations dark
  ladder, raised and well (2.3); presentation dark pressed (2.4); dark field border #7c705e, asked
  (2.6); cell padding and header height derived (2.10); the two-line queue row (2.9); proposals
  retired and the frozen compare (5); static twins of this wave's React items (3.11); wave 0's held
  items taken (2.12); hover on Checkbox, Switch and Tabs; lucide-react pinned.

### 6.2 `CHANGELOG.md`

Nothing in `scripts/` parses "## Unreleased": `scripts/release-utils.mjs` checks only the
`# Changelog` header and `## <version> (` headings, and `scripts/design-utils.mjs` checks for em
dashes. So rename wave 0's "## Unreleased" to "## Unreleased: v3.10.0" and add "## Unreleased:
v4.0.0" above it, with `### Breaking`, `### Additive`, `### Fixed`, `### For GlobalVision`,
`### For Boutique`, `### For UDesign Pages`. If the toolchain agent already opened the v4.0.0
section, add to it. Every line names its D, derived entry or W1 id. At release the two sections are
folded into `## 4.0.0 (date)` by hand; that is Kaleb's release step.

### 6.3 DESIGN.md, AGENTS.md, README.md, roadmap.md

- **DESIGN.md:** the frontmatter (rounded, the component heights), "card", "badge" and
  "status-badge" entries, the responsive contract (32/44/40), "Theme behavior" becomes "Appearance:
  theme and density", the task scenario (6px and the Geist figures are now the base), bans 12, 20
  and 33 where their wording names a value, the static catalog list.
- **AGENTS.md:** rule 3's pending wording (D-73).
- **README.md:** an "Appearance" section; the hooks table (new hooks); the Showcase section (Density
  control, retired proposals, frozen v3.10.0, `density=` values). Never change a pinned version
  string: the release rewrites them and a test checks them (`What ships in`, `#v`, `/v` followed by
  a version). Describe v4.0.0 in plain prose without those patterns. The compatibility target is the
  toolchain agent's.
- **roadmap.md:** the header's "Row lines and density: open" bullet becomes two answered bullets
  with Kaleb's words; section 6: "**Q6 ...** Answered 2026-12-11: Lists none, tables light." with
  his words, and "**Q7 ...** Answered 2026-12-11." with his words verbatim and the lead's reading
  ("an app-wide Appearance setting on the document root beside light and dark: 44 default, 36
  compact, the floor 56; chosen in a product's settings; no per-table or per-page switch"), each
  pointing to D-70 and this plan; section 5's wave 1 row gains the built note at the end of the
  wave.

---

## 7. Consumer notes for v4.0.0

**For GlobalVision:**

- Needs React 19 and Tailwind 4 before the tag bump (the toolchain notes).
- Every operations screen changes: stone canvas with one white work panel, sidebar without an edge,
  32px controls on a mouse, 44px rows, 36px header rows, no card borders, type 24/20/16/14 all 600,
  Geist figures.
- Add an "Apparence" section to the user settings page (theme and density) from
  `examples/appearance-settings.tsx`; save it per user through `onChange`; put `appearanceScript`
  in the root layout's `<head>`. Remove any per-table density control.
- Badge: `variant="outline"` goes, use `subtle`; StatusBadge's `icon` prop goes, use
  `variant="icon"` for the icon look; nav counts use Counter.
- Button: the 172 local `sm` call sites map to `compact` (narrower padding) or the default; nothing
  renders 28. A pending button stays focusable; do not add your own `disabled` while pending.
- MetricCard: `tone` now colours the change and its arrow, not the card.
- Tables: drop local row borders; the table draws `--row-divider`. Lists: drop separators.

**For Boutique:**

- Organizer and staff screens (operations) take the new look; the density setting is optional in
  the organizer settings (default 44).
- Shopper screens (presentation): badges become tags; dark pressed and dark field borders move one
  step.
- Static `ud-*` markup: `ud-badge` is a tag now; `ud-card` has no border under operations.

**For UDesign Pages (static CSS):**

- Copy the new `dist/tokens.css`. `ud-badge ud-badge-success` stays valid and becomes a tag; the
  icon look is `ud-badge ud-badge-icon ud-badge-success`; a busy badge holds a `ud-spinner`.
- `ud-table` rows get light lines automatically; static list rows lose theirs.
- Admin pages under operations get the work panel if they use `ud-app-shell`. `data-density` on
  `<html>` only if a page wants compact rows.

**For Shop Floor:**

- Set `<html data-design="operations" data-density="floor">`. Drop the local extensions for 56px
  rows, 40px controls, the 56px toolbar and 16px body; touch gives 60px rows, 52px controls and 48px
  targets by itself.

### 7.1 Migration, in order

1. Move to React 19 and Tailwind 4.
2. Bump the pin to v4.0.0 and re-add the registry items you use (Badge, StatusBadge, Card,
   MetricCard, Table, Button, IconButton, AppShell, the fields, Dialog, Sheet) plus the new NavItem,
   Counter and `use-appearance`.
3. Replace: Badge `outline` with `subtle`; StatusBadge `icon` with `variant="icon"` or nothing;
   region `data-density` attributes with one on `<html>`.
4. Add `appearanceScript` and the Appearance settings section.
5. Remove local overrides that fought the old look: row and card borders, 36px toolbar control
   overrides, local floor sizes.
6. Check every changed screen in both themes and at 375px.

---

## 8. Slices

Five slices, run one after another; each builds on the last and leaves the build and the tests
green. Each about 45 to 90 minutes for one agent; past 90, stop at the cut line, write what is left
at the top of the slice's CHANGELOG lines as "Left for the next slice:", and hand over.

Common to every slice: read sections 1.3 and 6 first; after a registry edit run
`npm run build:registry`, after a token or CSS edit `npm run build`; never hand-edit `dist/` or
`public/r/`; keep each React component and its `ud-*` twin in the same change; no em dashes; LF;
run Vite on the slice's port in the background
(`npx vite --host 127.0.0.1 --port <port> --strictPort`) and stop it by PID; never touch port
3000; the Playwright suite with `E2E_PORT=<e2e port>`; regenerate a baseline only after reading its
diff and only for an intended change, and list each with its reason; screenshots and logs under
`C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w1/<slice name>/`; no
release, version bump, `history/` copy, tag, commit, push or branch switch.

| Slice | Items | Port, E2E | Baselines expected to change |
|---|---|---|---|
| 1. Tokens, proposals, records | W1-01 to W1-09 | 3162, 4192 | every operations page (ops-floor, ops-queue, ops-record, ops-table, task; 1440 and 375; light and dark: 20) and the three print operations shots; presentation dark pages where a field shows (W1-04); the workbench matrices' operations quadrants (button and the 15 control matrices); the 16 `-a-quiet-canvas` matrices deleted |
| 2. Shell, navigation, Appearance | W1-10 to W1-15 | 3163, 4193 | the operations pages at 1440 (panel) and 375 (full bleed, body size); new nav-item and counter matrices |
| 3. Cards, tables, lists | W1-16 to W1-20 | 3164, 4194 | ops-table, ops-record, ops-queue, ops-floor, task (operations, both widths and themes); presentation pages with a MetricCard (none baselined today) |
| 4. Buttons, fields, badges | W1-21 to W1-24 | 3165, 4195 | button, icon-button, input, native-select, select, textarea, checkbox, switch, tabs, badge, status-badge matrices; every page with a badge or a button, both profiles |
| 5. Static batch, docs, approval | W1-25 to W1-28 | 3166, 4196 | matrices whose static row gains a twin (alert, skeleton); none else expected |

Cut lines, first to move: W1-12 (the rail, to wave 4 with `AppShellHeader`), W1-26 (imitation
pages), then W1-25's new patterns (to wave 3 with their React twins; D-74 is then not written).

---

## 9. Approval checklist (for `wave-1-approval.md`)

Kaleb opens each in light and dark and at 375px:

1. `?page=ops-queue&design=operations&viewport=desktop`: the work panel, sidebar, NavItem, Counter,
   two-line rows without lines, badges A.
2. `?page=ops-table&design=operations`: header 36, light lines, sort header, sticky header; then
   the toolbar's Density control on Compact: 36px rows.
3. `?page=ops-record&design=operations`: cards without borders, a card in the panel, MetricCard.
4. `?page=ops-floor&design=operations`: the floor at 56/40/56, no row lines.
5. `?page=task&design=operations`: task rows at 6px corners and 44.
6. `?component=badge&quadrants=1` and `?component=status-badge&quadrants=1`: A and B, all seven
   tones, busy.
7. `?component=button&quadrants=1`: 32px, pending keeps focus, secondary steps, dark pressed.
8. `?component=input&quadrants=1`: dark field border #7c705e, the one question of 2.6.
9. `?page=ops-queue&compare=1&frames=v3.10.0:none,current:none`: before and after.
10. The examples' Appearance settings section and the static catalog.

Questions to put to him there: D-11 (his words to supersede it or not); #7c705e (2.6); the dark
ladder (2.3); the readings of section 10.

---

## 10. Open questions and readings to confirm

- D-11: does A's calmer operations screen supersede "Density is not a fault in operations", or
  amend it? Needs his words.
- #7c705e for dark field borders (2.6).
- The dark ladder values (2.3) and presentation dark pressed #3e382f (2.4).
- Planner's readings: presentation controls stay 44 on a mouse; presentation cards keep their
  border; MetricCard drops its tone fill in both profiles; Counter takes the tag shape, not a pill;
  density is operations only; the presentation badge keeps weight 600.
- Lead's readings, stated in D-70 and D-72: density as an app-wide Appearance setting; the pill with
  a dot going away; one fixed icon per tone.
- Release order: release v3.10.0 from the wave 0 state before v4.0.0, so `history/v3.10.0` holds
  wave 0 and the frozen copy can go. Kaleb's call.
