# Wave 0 plan: v3.10.0, "Ground"

Status: proposal, plan only. Written 2026-12-11 for ECH-527 from `roadmap.md` (sections 1, 3, 4.1 and
5), `workbench.md`, `inventory.md`, `foundations.md`, the component workbench and the registry
source on `feat/component-workbench` at `1d848ca` (with the working tree of that day). Nothing in it
is approved. Each visible fix is shown to Kaleb in the browser before it is recorded or released
(AGENTS.md "Changing this repository").

How the numbers were taken:

- Token pairs: computed from `dist/tokens.css` with the formula and opacity compositing of
  `tests/contrast.test.mjs`.
- Rendered values: read in Chromium from the workbench (`?component=<name>`), 1280px and 375px,
  current tokens unless a proposal is named.
- Sizes: **S** under an hour, **M** half a day, **L** a day or more.
- **Kaleb** says what each item needs: **Fix** (no visible change, or it restores what an approved
  rule already says; recorded as a derived entry) or **Decision** (a visible change or a new token;
  shown in the browser, both themes and 375px, then recorded). The questions are in section 7.

---

## 1. Scope and non-goals

**In wave 0:**

- Fixes to shipped code that breaks written rules: DESIGN.md "Contrast and accessibility",
  "Interaction states", "Registry components must", D-33, D-44 and ban 20.
- `data-slot` on every registry part.
- Hooks: the focus ring and border hooks get readers, plus two new hooks with defaults that change
  nothing.
- The portal `container` prop, the `Avatar` ref, and `StatusBadge` on `Spinner`.
- Tooling: the dev toolchain on React 19, Tailwind 4 and shadcn CLI 4.
- The Base UI spike.
- Browser tests for the task, print and ops pages, and the README and DESIGN.md item lists.

**Not in wave 0:**

- **A's look:** it ships in v4.0.0, together with the "32 everywhere on a mouse" heights, the row
  lines (Q6), the density (Q7), the card rule (Q4) and the panel ladder.
- **New components.** Base UI items stay out of the registry.
- **Static batch 1:** `ud-btn` destructive, link and pending, and the `ud-badge` tones. These
  belong to wave 1 (roadmap 5).
- **A toggle look for `Button aria-pressed`:** wave 3, with ToggleGroup (spec 17).
- **Hover on Checkbox, Switch and Tabs:** v4.0.0. "Hover is supplemental", so no rule asks for
  it today.
- **Pinning lucide-react:** v4.0.0. A pin can move a product's icons to another major.

**The rule for this wave:** no look change ships unless a fix needs one. Every such fix is listed
as a Decision and waits for Kaleb's browser approval.

**Already done, riding v3.10.0:**

- **Workbench steps 0 to 3 and the Card page (`1d848ca`).** `tests/e2e/workbench-coverage.spec.ts`
  fails when a registry item has no page.
- **Unreleased since v3.9.0, with no CHANGELOG lines yet:**
  - 23 token hooks under `tokens/udesign.tokens.json` `hook` (`06050cd`);
  - `data-slot` on AppShell, Table, Card, Button, Badge and Input;
  - the table hairlines drawn in `--border`.

---

## 2. Items

### 2.1 The reported defects, checked

Every claim from the workbench builders, checked against the code and measured.

**Confirmed: 26**

| # | Claim | Measured | Item |
|---|---|---|---|
| 1 | Accent hover 4.17, pressed 3.7, React and `ud-btn-primary` | 4.17 and 3.70 to 3.71 in both light quadrants; dark passes (8.59, 7.18) | W0-27 |
| 2 | Destructive pressed 4.11 | 4.10 to 4.12 in light; dark passes | W0-28 |
| 3 | Inactive Tab pressed and Pressable second line, 4.14 in presentation | 4.15 (axe rounds 4.14). Also operations light 3.52 on pressed and 4.15 on hover. The second line is the screen's own markup, so only a token fixes it | W0-14 |
| 4 | Table header row on hover 4.14 | operations light 4.15; presentation light passes (4.60). Cause: `TableRow` takes hover in `<thead>` | W0-10 |
| 5 | Checkbox empty border 1.15 to 2.18 | 1.15 to 2.18 in every quadrant | W0-16 |
| 6 | Indeterminate 1.04 to 1.10 in dark, drawn as checked | ratio confirmed, invisible in dark (screenshot). Corrected detail: no fill, the check glyph on an empty box | W0-16 |
| 7 | Field `--input` 1.35 to 2.87 | fails in three quadrants; operations dark passes (3.70 and 3.48) | W0-17 |
| 8 | ChoiceGroup border | `--border-strong` fails in presentation (1.35 and 1.58 light, 2.87 and 2.62 dark); operations passes (3.41 to 3.84) | W0-15 |
| 9 | Slider track and thumb | track 1.03 to 1.23; range 2.09 and 2.44 in light; thumb border against track 1.11 to 1.77 | W0-18 |
| 12 | Selected tab and chosen choice show no pressed change | fill stays `#f3ead9` and only scale 0.97 moves, which is 1 under reduced motion | W0-19 |
| 13 | Checked plus disabled keeps the fill | Checkbox `#c79f6b`, Switch `#c79f6b`, TaskCheck `#0f7a6c` | W0-20 |
| 14 | Disabled Tabs by opacity only | opacity 0.5. Same in SelectItem (0.5). FieldLabel's 0.6 is dead code (below) | W0-21 |
| 15 | Selected TableRow is a fill only; in operations light, hover is darker than selected | selected `#f3ead9` against page 1.02 in presentation light; hover `#e4ded0` | W0-22 |
| 16 | TableRow in the header takes hover | header row filled `#e4ded0` in the hover column; the static twin scopes hover to `tbody` | W0-10 |
| 18 | Disabled ghost and link gain a box | fill `#efe9dd` on both | W0-23 |
| 19 | Link ignores the size height (D-33) | link compact 44px at 1280 on a fine pointer, other variants 36. Cause: the link's unprefixed `min-h`; `cn` joins and does not merge. Its `px-1` never applies either (16px measured) | W0-24 |
| 20 | Default size sets no font size | true in code; renders 16px by inheritance | W0-11 |
| 21 | Static IconButton stand-in under 44 wide at 375 | 42 under A, 50 with current tokens | W0-26 |
| 24 | ud-btn hover not limited to hover devices | true, and React is not either under Tailwind 3. It becomes a drift with Tailwind 4 | W0-32 |
| 25 | ud-input `aria-invalid` draws nothing (D-44) | `#d6cdb9`, the empty colour; React `#8c2d26` | W0-12 |
| 26 | ud-input 16 against 14 | 16 against 14 at 1280 | W0-25 |
| 31 | Dialog, Sheet, Tooltip take no portal container | confirmed; SelectContent too | W0-07 |
| 33 | Avatar takes no ref | plain function | W0-08 |
| 34 | Overlays lack data-slot | none on any Dialog, Sheet, Select or Tooltip part | W0-01 |
| 35 | A's card rule wipes MetricCard's tone in the panel | true of the overlay, not of shipped code | W0-01 (`data-tone`); the rest wave 1, Q4 (a) |
| 36 | Static ud-table header 44 against React 36 under A | 36 and 44; the overlay targets `[data-slot]` only | W0-06 |

**Corrected: 6**

| # | Claim | Correction | Where it goes |
|---|---|---|---|
| 11 | Switch, Checkbox, Tabs and ChoiceGroup hover equals rest | True for Switch, Checkbox and Tabs. In ChoiceGroup only the chosen choice keeps its rest look; the others hover. No rule requires hover | v4.0.0 |
| 17 | Input, Textarea and ud-input have no pressed state | They have no `:active` rule, but a mouse press focuses the field and `:focus-visible` matches at once in Chromium. The 2px ring draws on press, which is a ruling, not a code change | W0-13 |
| 23 | ud-btn lacks destructive, link, compact, icon and pending | Confirmed, but wave 0 adds only the icon class. Destructive, link and pending are wave 1 static batch 1. Compact is dropped: "32 everywhere on a mouse" makes it equal default on a desk | W0-26 and wave 1 |
| 27 | ud-badge neutral only, and a weight drift | Neutral only: confirmed, wave 1. Weight: no drift today; both are 600 (token `--fw-semibold` against the literal `font-semibold`), so the risk is latent | wave 1, spec 10 `--badge-weight` |
| 28 | ud-table has no selected look and no data-slot | The selected look: confirmed. "No data-slot" does not apply, since static markup is reached by its class (section 4) | W0-22 |
| 30 | ud-btn focus ring outside against React inside | Wrong for shipped code: both draw 2px solid, 2px outside (measured). Under A, React draws 1px and static 2px, because A's rule 7 targets `[data-slot=button]` only. The cause: `--focus-ring-offset` and `--focus-ring-width` have no reader | W0-02 |

**Dropped or moved: 4**

| # | Claim | Why |
|---|---|---|
| 10 | Button `aria-pressed` shows nothing | Confirmed, but Button is not documented as a toggle, so no shipped rule breaks. Moved to wave 3 with ToggleGroup (spec 17) |
| 22 | B2 compact row with a StatusBadge at 41 instead of 36 | Not reproduced. The row measures 36.5 to 37: a 24px badge, 6px padding each side and a 1px line. B2 is no longer the pick; density is Q7 |
| 29 | ud-app-shell-toolbar does not wrap below 768 | React does the same, and ban 30 lets the call site add `max-md:flex-wrap`. Not a twin drift |
| 32 | PageCanvas parts follow the page's profile | By rule, not a defect: D-08 pins the profile once, and the tokens scope only operations to a subtree |

**One correction to the roadmap's wave 0 row:** "the 7 unread hooks wired". Only four have a
registry part to read them today:

- `--focus-ring-width`
- `--focus-ring-offset`
- `--border-width`
- `--text-xs-leading`

The other three are already read by screens (`showcase/src/pages/ops/*`), and their registry parts
arrive later:

- `--nav-item-height`: NavItem, wave 1.
- `--content-max`: the record page, wave 4.
- `--peek-width`: Peek, wave 4.

W0-05 documents them and holds them with a test.

The items below are grouped by slice (section 3), in build order. The axe and target lists they
name are the "known defects" lists in the workbench specs; each one says "remove a line when it is
fixed".

### 2.2 Slice 1: no look change (v3.10.0)

#### W0-01 · `data-slot` on every registry part

- **Wrong:**
  - 20 of the 36 component files render no `data-slot` at all.
  - 4 more inherit one from the part they wrap: icon-button, status-badge,
    rolling-consistency-chip and metric-card.
  - 6 files that have slots miss some parts.
  - Full list in section 4.
- **Rule:**
  - roadmap 3.1 (shadcn's convention);
  - proposal A, README issue 11 (an overlay cannot reach dialogs, sheets and popovers);
  - DESIGN.md "Registry components must" (keep data attributes).
- **Files:** `registry/new-york/ui/*.tsx` (27 files), `scripts/test-registry.mjs`, then
  `npm run build:registry`.
- **Fix:**
  - Add `data-slot="<item>-<part>"` with the names in section 4, written before `{...props}` as
    `card.tsx` does, so a caller can still override it.
  - Parts that render no element get none: `Dialog`, `DialogPortal`, `Sheet`, `SheetPortal`,
    `Select`, `Tooltip`, `TooltipProvider`.
  - `MetricCard` keeps `card` on its root, so A's card rule still reaches it, and adds
    `data-tone={tone}`.
- **Kaleb:** Fix. No visible change.
- **Test:**
  - Replace the six-entry list at `scripts/test-registry.mjs` (the loop after "data-slot names a
    component's parts") with the full map from section 4.
  - Add a guard: every name in a file's `export { ... }` must be in the map or in a short "renders
    no element" list, so a new part without a slot fails.
- **Static twin:** none. Static markup is reached by its `ud-*` class (section 4).
- **Size:** L.

#### W0-02 · Focus ring width and offset read from the hooks

- **Wrong:**
  - `--focus-ring-width` and `--focus-ring-offset` are published with no reader.
  - Every focus outline is a literal: `focus-visible:outline-2 focus-visible:outline-offset-2` in
    React, `2px` in `css/components.css`.
  - Under A, React and static differ: 1px against 2px (measured).
- **Rule:** DESIGN.md "Interaction states" (2px outline with separation); roadmap 5, wave 0 row
  ("focus offset from tokens").
- **Files:**
  - React: button, pressable, checkbox, switch, slider (thumb), tabs (trigger and content),
    choice-group, select (trigger), native-select, task-check, dialog and sheet (close),
    table (scroll region).
  - Static `css/components.css`: `.ud-btn`, `.ud-pressable`, `.ud-table-scroll`, the gallery
    buttons.
- **Fix:**
  - React: `focus-visible:outline-[length:var(--focus-ring-width,2px)]
    focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)]`.
  - Static: `outline: var(--focus-ring-width, 2px) solid var(--interactive-focus);
    outline-offset: var(--focus-ring-offset, 2px)`.
  - Fields keep their inset ring (DESIGN.md: the field ring is drawn inside). They read only the
    width, `inset 0 0 0 var(--focus-ring-width, 2px)`.
- **Kaleb:** Fix. Defaults are today's 2px.
- **Test:**
  - New contract in `tests/component-css.test.mjs`: no `outline-offset-2` or `outline-2` literal
    left in `registry/new-york/ui`, and every `outline:` in `css/components.css` reads
    `--focus-ring-width`.
  - In the workbench e2e, add a style tag setting `--focus-ring-offset: 5px`, then read 5px on a
    React and a static focus cell.
- **Static twin:** in the same change.
- **Overlay note for A's owner:** rule 7 can then set the hooks only, instead of targeting
  `[data-slot=button]`.
- **Size:** M.

#### W0-03 · `--border-width` read by surface hairlines, never by control boundaries

- **Wrong:** the hook has no registry reader. A sets it to 0 inside panes to remove row lines,
  which only screens see today.
- **Rule:** DESIGN.md "Contrast and accessibility" (meaningful boundaries 3:1). A boundary that
  identifies a control must not be removable by a token, so fields, checkboxes, choices and switches
  keep a literal 1px.
- **Files:**
  - React: card, table (row, header and footer lines), alert, dialog and sheet edges, and
    description-list where it draws a line.
  - Static: `.ud-card`, `.ud-table`, and `.ud-description-list` where it draws a line.
- **Fix:**
  - React: `border` becomes `border-[length:var(--border-width,1px)]`; same for the side forms
    (`border-b-[...]`, `border-t-[...]`).
  - Static: `border-width: var(--border-width, 1px)`.
  - Write the rule in the hook's comment in `scripts/build.mjs` (`HOOK_VAR`): "surface hairlines
    only".
- **Kaleb:** Fix. Default 1px.
- **Test:** a contract that every `border` in the listed files reads the hook, and that none of
  checkbox, input, textarea, native-select, select trigger, choice-group or switch reads it.
- **Static twin:** same change.
- **Size:** M.

#### W0-04 · `--text-xs-leading` read by Badge

- **Wrong:** Badge sets `leading-none` (one line) or `leading-tight` (wrapped) next to
  `--text-xs`, and the leading hook is unread.
- **Rule:** roadmap 5, wave 0 row.
- **Files:** `badge.tsx`, `.ud-badge`.
- **Fix:** both forms read `leading-[var(--text-xs-leading,1rem)]`.
- **Kaleb:** Fix if the measure mode shows a one-line badge still 24px tall (expected: its
  `min-h-6` holds it). A wrapped badge gains about 1px a line: if that shows, it is a Decision in
  slice 2.
- **Test:** workbench badge page with `measure=1`: one-line height unchanged in all quadrants.
- **Static twin:** same change.
- **Size:** S.

#### W0-05 · Screen hooks named, and every hook has a reader

- **Wrong:** `--nav-item-height`, `--content-max` and `--peek-width` have no registry reader. Screens
  read them (OpsQueue, OpsRecord, OpsFloor, OpsTable).
- **Rule:** roadmap 5, wave 0 row (corrected in section 2.1).
- **Files:** `scripts/test-registry.mjs` or `tests/token-contract.test.mjs`; `README.md` (hook
  list).
- **Fix:** none in components. A contract: every key in `HOOK_VAR` has a `var(--<hook>` reader in
  `registry/new-york/ui` or `css/components.css`, except a `SCREEN_HOOKS` list of these three, each
  naming the wave that adds its part.
- **Kaleb:** Fix.
- **Test:** the contract itself.
- **Static twin:** none.
- **Size:** S.

#### W0-06 · Two new hooks: `--field-padding-y` and `--table-head-height`

- **Wrong:**
  - Fields hard-code `py-2`, so a 32px field can clip its value (A issue 3; spec 15).
  - Under A the header row is 36 in React and 44 static, because the overlay can reach the
    header only through `[data-slot]`.
- **Rule:** roadmap 5, wave 0 row ("field padding from tokens"); twin parity (roadmap 5: static
  rides with its React twin).
- **Files:**
  - `tokens/udesign.tokens.json` (`hook`), `scripts/build.mjs` (`HOOK_VAR`);
  - `input.tsx`, `textarea.tsx`, `native-select.tsx`, `select.tsx` (trigger), `table.tsx`
    (`TableHead`);
  - `.ud-input`, `.ud-table th`.
- **Fix:**
  - `--field-padding-y` defaults to `0.5rem`, read as `py-[var(--field-padding-y,0.5rem)]`.
  - `--table-head-height` defaults to `var(--row-height)`, read by `TableHead` and
    `.ud-table th`.
- **Kaleb:** Decision on the method only (question W0-Q4): new tokens with no visible change.
- **Test:**
  - `tests/token-contract.test.mjs` asserts both are emitted with these defaults.
  - Workbench `measure=1`: field and header heights unchanged.
  - Under A, once its owner moves rule 3 to the hook, React and static headers measure the same.
- **Static twin:** same change.
- **Size:** M.

#### W0-07 · A portal `container` prop on the overlay contents

- **Wrong:** `DialogContent`, `SheetContent`, `TooltipContent` and `SelectContent` render their own
  `Portal` to `<body>` and take no container. Open overlays cannot be drawn in a workbench cell.
- **Rule:** none broken. Needed by the workbench overlay frames (roadmap 4.2, item 4) and the Base
  UI spike.
- **Files:** `dialog.tsx`, `sheet.tsx`, `tooltip.tsx`, `select.tsx`.
- **Fix:**
  - Add `container?: HTMLElement | null` to each content's props and pass it to the Radix
    `Portal`.
  - For Dialog and Sheet, the overlay goes into the same container.
- **Kaleb:** Fix (additive API, minor).
- **Test:** vitest in `tests/components/registry-components.test.tsx`: an open Dialog, Sheet and
  Tooltip with a container render their content inside it.
- **Static twin:** none.
- **Also:** update the notes in `showcase/src/workbench/specs/dialog.tsx`, `sheet.tsx` and
  `tooltip.tsx`.
- **Size:** M.

#### W0-08 · `Avatar` forwards its ref

- **Wrong:** `avatar.tsx` is a plain function.
- **Rule:** DESIGN.md "Registry components must" (forward refs); spec 25.
- **Files:** `avatar.tsx`.
- **Fix:** `React.forwardRef<HTMLSpanElement, AvatarProps>`, the ref on the rendered span. When
  the name has no letter it still returns nothing (v3.7.1).
- **Kaleb:** Fix.
- **Test:** vitest: a ref reaches the span. The empty-name case still renders nothing.
- **Static twin:** none.
- **Size:** S.

#### W0-09 · `StatusBadge` uses `Spinner` when busy

- **Wrong:** `status-badge.tsx` draws its own spinner span (`size-3 rounded-full border ...`).
- **Rule:** spec 10; one spinner in the system.
- **Files:** `status-badge.tsx`, `registry.json` (`registryDependencies` adds `@udesign/spinner`).
- **Fix:** `<Spinner size="sm" aria-hidden="true" />`, with no label of its own. The badge keeps
  `aria-busy` and its word.
- **Kaleb:** Fix if the workbench shows the same 12px ring. Otherwise a Decision in slice 2.
- **Test:** vitest: a busy StatusBadge contains `[data-slot=spinner]` and no `role=status` of its
  own. Workbench screenshot baseline for status-badge unchanged.
- **Static twin:** none.
- **Size:** S.

#### W0-10 · `TableRow` takes hover in the body only

- **Wrong:** header rows take the hover fill. Header text on it is 4.15 in operations light.
- **Rule:** DESIGN.md "Contrast and accessibility" (4.5:1). A header row is not interactive, and
  the static twin already scopes hover to `tbody`.
- **Files:** `table.tsx`.
- **Fix:** `hover:bg-[var(--interactive-hover)]` becomes
  `[tbody>&]:hover:bg-[var(--interactive-hover)]`.
- **Kaleb:** Fix (header rows stop lighting on hover).
- **Test:** in `tests/e2e/workbench-coverage.spec.ts`, delete all six lines of `KNOWN_AXE_DEFECTS`
  (`table operations-light color-contrast react <example> hover`). The expected list becomes `[]`
  for current tokens too.
- **Static twin:** already right (`.ud-table tbody tr:hover`).
- **Size:** S.

#### W0-11 · Button default size sets its own text size

- **Wrong:** the default size has no font size and takes its parent's. It measured 16px in the
  workbench, but it would shrink in a 14px cell or grow in a larger heading row. Compact sets 14px.
- **Rule:** D-32 (the registry is the truth, so the registry must say it).
- **Files:** `button.tsx` (`buttonSizes.default`).
- **Fix:** `text-[length:var(--text-body,1rem)] leading-[var(--text-body-leading,1.5rem)]`.
  - Check the leading token's name in `dist/tokens.css` first.
  - If an operations reference screen measures a different size before and after, stop: it
    becomes a Decision.
- **Kaleb:** Fix when no reference screen changes.
- **Test:** workbench `measure=1` on the button page and the four ops pages, before and after.
- **Static twin:** `.ud-btn` reads the same token.
- **Size:** S. Optional, lowest priority in the slice.

#### W0-12 · `ud-input` shows invalid (D-44)

- **Wrong:** `.ud-input[aria-invalid="true"]` keeps the empty border `#d6cdb9`. React draws
  `#8c2d26`.
- **Rule:** D-44 (approved: every field shows when it is invalid).
- **Files:** `css/components.css`.
- **Fix:** `.ud-input[aria-invalid="true"] { border-color: var(--tone-danger-foreground); }`.
- **Kaleb:** Fix (it applies an approved decision to the static twin).
- **Test:** `tests/component-css.test.mjs` asserts the rule. In the workbench input page, the
  static invalid cell's border colour equals React's in every quadrant (a new assertion in the
  workbench e2e that opens the input page).
- **Static twin:** this is the twin.
- **Size:** S.

#### W0-13 · A text field's press is its focus ring (ruling)

- **Wrong (reported):** Input, Textarea and ud-input have no `:active` style.
- **Measured:** on mouse down, Chromium matches `:focus-visible` on a text input and draws the 2px
  inset ring before mouse up. The press shows.
- **Rule:** AGENTS.md rule 2 and ban 16 ("no pressed state"), read for text fields.
- **Files:** `docs/v2/DECISIONS.md` (derived entry), DESIGN.md "Interaction states" (one sentence).
- **Fix:** no code. Record: "a text field answers a press with its focus ring, which appears on
  pointer down".
- **Kaleb:** Fix (derived). The DESIGN.md sentence is shown with slice 2.
- **Test:** new e2e: mouse down, no mouse up, on Input, Textarea and `.ud-input`; the ring's
  box-shadow is present. Chromium is verified; Firefox and WebKit if installed.
- **Static twin:** covered by the same test.
- **Size:** S.

### 2.3 Slice 2: visible fixes, token values and classes only (v3.10.1, after Kaleb)

#### W0-14 · Muted text on hover and pressed fills

- **Wrong:** `--muted-foreground` `#706759` on `--interactive-pressed` is 4.15 in presentation
  light and 3.52 in operations light. On `--interactive-hover` it is 4.15 in operations light.
  It shows in:
  - the inactive Tabs trigger;
  - a pressed row's second line (markup the product writes, so only a token reaches it).
- **Rule:** DESIGN.md "Contrast and accessibility" (4.5:1).
- **Files:** `tabs.tsx`; `tokens/` (presentation light `--muted-foreground`).
- **Fix:**
  - Tabs: the trigger takes `active:text-[var(--foreground)]` (12.84 on pressed). This fixes
    tabs in all four quadrants.
  - Presentation light: `--muted-foreground` becomes `#685f52`, the value A uses: 4.68 on
    pressed, about 5.2 on the page.
  - Operations light: waits for v4.0.0. A's lighter ladder (pressed `#e4ded0`) and the same
    `#685f52` clear it. Today's operations pressed `#d6cdb9` would need `#5e5649` (4.58), a
    darker grey than any secondary text in the system.
- **Kaleb:** Decision, W0-Q1 (b).
- **Test:**
  - `tests/contrast.test.mjs` adds `--muted-foreground` on `--interactive-hover` and
    `--interactive-pressed` at 4.5:1 for presentation, both themes. Operations goes in a
    `PENDING_V4` list that fails if it starts passing early.
  - In `workbench-controls.spec.ts`, delete both `tabs` entries, so `""` and `[PICK]` become
    `{}`.
  - In `workbench-card.spec.ts` `knownDefects`: the `react tabs pressed` lines go everywhere,
    and the `row pressed` lines go for presentation. Keep the operations-light `row` hover and
    pressed lines for current tokens until v4.0.0.
- **Static twin:** the static row is consumer markup on `.ud-pressable`; the token reaches it.
- **Size:** M.

#### W0-15 · `--border-strong` at 3:1 in presentation

- **Wrong:** presentation `--border-strong` is `#d6cdb9` in light (1.35 on the page, 1.58 on a
  card) and `#695e4e` in dark (2.87 and 2.62). ChoiceGroup draws its borders and radio rings with
  it.
- **Rule:** DESIGN.md "Contrast and accessibility" (boundaries 3:1).
- **Files:** `tokens/` (presentation light and dark).
- **Fix:** presentation takes the operations values. These pass on every surface:

  | Theme | Value | Page | Card | Muted |
  |---|---|---|---|---|
  | Light | `--ud-muted` `#8a8172` | 3.28 | 3.84 | 3.18 |
  | Dark | `#786c5a` | 3.55 | 3.23 | |

  Also visible: the gallery's hover borders on UDesign Pages product pages.
- **Kaleb:** Decision, W0-Q1 (c).
- **Test:** `tests/contrast.test.mjs` adds `--border-strong` against background, card, muted and
  popover at 3:1 in all four quadrants. The new `tests/e2e/workbench-boundaries.spec.ts` (W0-16) reads the ChoiceGroup item border against its surface.
- **Static twin:** the gallery skin reads the token. No other twin.
- **Size:** S.

#### W0-16 · Checkbox: a 3:1 box and a dash for indeterminate

- **Wrong:**
  - The box border is `--border`: 1.15 to 2.18.
  - Indeterminate draws the check glyph on an empty box: 1.04 to 1.10 in dark, invisible
    (screenshot), and the same glyph as checked in light.
- **Rule:** DESIGN.md "Contrast and accessibility"; spec 16.
- **Files:** `checkbox.tsx`, `registry.json` (lucide `Minus`, already a dependency).
- **Fix:**
  - The box takes `border-[var(--border-strong)]` (W0-15 first).
  - Indeterminate fills like checked:
    `group-data-[state=indeterminate]:border-[var(--primary)]
    group-data-[state=indeterminate]:bg-[var(--primary)]`.
  - The Indicator holds both icons: `<Check className="size-4
    group-data-[state=indeterminate]:hidden" />` and `<Minus className="hidden size-4
    group-data-[state=indeterminate]:block" />`.
  - The dash is ink on the accent (7.05 light, 10.37 dark).
- **Kaleb:** Decision, W0-Q2.
- **Test:**
  - vitest: `checked="indeterminate"` shows `svg.lucide-minus`, and the check is hidden.
  - New `tests/e2e/workbench-boundaries.spec.ts`: for the Checkbox box, ChoiceGroup item, Input,
    Textarea, NativeSelect, SelectTrigger, Slider thumb and range, and `.ud-input`, it computes
    the border (or fill) colour against the surface behind it. 3:1 or more in all four quadrants
    and on each workbench surface. Axe does not check boundaries, so this spec is the proof for
    W0-15 to W0-18.
- **Static twin:** none (ban 9; a static checkbox is a wave 2 ruling).
- **Size:** M.

#### W0-17 · Field borders at 3:1

- **Wrong:** `--input` is 1.35 to 2.87 in three quadrants: presentation light and dark, operations
  light. Operations dark passes. A keeps `--input` unchanged, so v4.0.0 would not fix it.
- **Rule:** DESIGN.md "Contrast and accessibility" (boundaries 3:1).
- **Files:** `tokens/` (`--input` in presentation light, presentation dark and operations light).
- **Fix:** `--input` takes the W0-15 values: `#8a8172` light, `#786c5a` dark. It is drawn on
  every Input, Textarea, NativeSelect, SelectTrigger and `.ud-input`.
- **Kaleb:** Decision, W0-Q1 (c). Visible on every field in every product.
- **Test:** `tests/contrast.test.mjs` adds `--input` against background, card and muted at 3:1 in
  all quadrants; also `workbench-boundaries.spec.ts`.
- **Static twin:** `.ud-input` reads the token.
- **Size:** M (the review, not the code).

#### W0-18 · Slider parts at 3:1

- **Wrong:**
  - The track `--interactive-disabled` is 1.03 to 1.23.
  - The range `--primary` is 2.09 and 2.44 in light.
  - The thumb border `--border` against the track is 1.11 to 1.77.
- **Rule:** DESIGN.md "Contrast and accessibility".
- **Files:** `slider.tsx`.
- **Fix:**
  - Track: `bg-[var(--border)]`.
  - Range: `bg-[var(--interactive-selected-border)]`. In light it measures 3.08 on the track,
    3.53 on the page and 4.13 on a card; in dark 6.15 on the track.
  - Thumb: `border-[var(--muted-foreground)]`, as the Switch track does (4.15 on the track in
    light, 5.28 in dark).
- **Kaleb:** Decision, W0-Q2.
- **Test:** `workbench-boundaries.spec.ts` (range against track, thumb border against track).
- **Static twin:** none.
- **Size:** S.

#### W0-19 · A selected tab and a chosen choice show their press

- **Wrong:** the selected fill overrides `active:bg-[var(--interactive-pressed)]`. Only the 0.97
  scale moves, and that is 1 under reduced motion.
- **Rule:** AGENTS.md rule 2; ban 16; DESIGN.md "Interaction states" (hover and pressed differ
  from each other).
- **Files:** `tabs.tsx`, `choice-group.tsx` (`buttonClass`, `rowClass`).
- **Fix:**
  - Tabs: add `[&[data-state=active]:active]:bg-[var(--interactive-pressed)]`.
  - ChoiceGroup: add `[&[aria-checked=true]:active]:bg-[var(--interactive-pressed)]`.
  - These selectors outrank the selected ones. The selected text on pressed is 12.84 in
    presentation light and 11.23 in dark.
- **Kaleb:** Decision, W0-Q2.
- **Test:** an e2e assertion in `workbench-controls.spec.ts` with reduced motion emulated: the
  selected item's pressed fill differs from its rest fill, Tabs and ChoiceGroup, all quadrants.
- **Static twin:** none (no static tabs or choices yet).
- **Size:** S.

#### W0-20 · Checked and disabled use the disabled roles

- **Wrong:** a disabled checked Checkbox and Switch keep the accent `#c79f6b`, and TaskCheck keeps
  its hue `#0f7a6c`.
- **Rule:** DESIGN.md "Interaction states" ("Disabled controls use the disabled surface and
  foreground roles").
  - ChoiceGroup is exempt on purpose (D-49: the chosen look stays).
- **Files:** `checkbox.tsx`, `switch.tsx`, `task-check.tsx`.
- **Fix:**
  - Checkbox box: `[.group:disabled[data-state=checked]_&]:bg-[var(--interactive-disabled)]` and
    `[.group:disabled[data-state=checked]_&]:border-[var(--interactive-disabled-foreground)]`.
    Indeterminate takes the same pair.
  - Switch: `[&:disabled[data-state=checked]::after]:bg-[var(--interactive-disabled)]` and
    `[&:disabled[data-state=checked]::after]:border-[var(--interactive-disabled-foreground)]`.
    The thumb stays at the checked end.
  - TaskCheck: the same pattern on its box.
  - The state still reads from the glyph, the dash and the thumb's position.
- **Kaleb:** Decision, W0-Q2.
- **Test:** an e2e assertion: a checked disabled cell's fill equals `--interactive-disabled` in
  each quadrant, for all three.
- **Static twin:** none.
- **Size:** M.

#### W0-21 · Disabled without opacity: Tabs, SelectItem, FieldLabel

- **Wrong:**
  - Tabs `disabled:opacity-50` (0.5 measured) and SelectItem `data-[disabled]:opacity-50` use
    opacity only.
  - FieldLabel's `peer-disabled:opacity-60` is dead code: it needs the control before it with
    class `peer`, but `Input` has no `peer` class and the label comes first.
- **Rule:** DESIGN.md "Interaction states" ("Opacity alone is not a complete disabled
  treatment"); spec 15.
- **Files:** `tabs.tsx`, `select.tsx`, `field.tsx`.
- **Fix:**
  - Tabs: `disabled:text-[var(--interactive-disabled-foreground)]` and
    `[&:disabled[data-state=active]]:bg-[var(--interactive-disabled)]`, opacity removed.
  - SelectItem: `data-[disabled]:text-[var(--interactive-disabled-foreground)]`, opacity
    removed.
  - Field: `group/field` on the root. FieldLabel gets
    `group-has-[:disabled]/field:text-[var(--interactive-disabled-foreground)]
    group-has-[:disabled]/field:cursor-not-allowed`.
  - Every selector works in Tailwind 3.4 and 4.
- **Kaleb:** Decision, W0-Q2.
- **Test:** vitest: a `Field` with a disabled `Input` gives the label the disabled colour.
  Workbench: the disabled tab's computed opacity is 1.
- **Static twin:** `.ud-label` beside a disabled `.ud-input`. A sibling rule
  (`.ud-label:has(+ .ud-input:disabled)`) applies only if the static field markup puts the label
  first; check `examples/` before writing it.
- **Size:** M.

#### W0-22 · A selected table row: a leading bar, and hover never hides it

- **Wrong:**
  - The selected row is a fill only (1.02 against the page in presentation light).
  - In operations light, hover `#e4ded0` is darker than selected `#f3ead9`, so the cursor hides
    the selection.
  - `ud-table` has no selected look.
- **Rule:** DESIGN.md "Interaction states" ("Selected state needs more than a subtle color shift");
  roadmap 5, wave 0 row (TableRow selected bar).
- **Files:** `table.tsx`, `css/components.css`.
- **Fix:**
  - React: `TableRow` adds `[&[data-state=selected]>:first-child]:shadow-[inset_2px_0_0_var(--interactive-selected-border)]`
    and `data-[state=selected]:hover:bg-[var(--interactive-selected)]`.
  - Static: `.ud-table tbody tr[data-state="selected"] { background: var(--interactive-selected) }`,
    `... > :first-child { box-shadow: inset 2px 0 0 var(--interactive-selected-border) }`.
  - The bar is 3.46 on the selected fill in light, 7.89 in dark. A box-shadow moves no layout.
- **Kaleb:** Decision, W0-Q2.
- **Test:** an e2e assertion on the workbench table page: the selected row's first cell has the
  2px inset shadow, React and static, and its hover fill equals its rest fill.
- **Static twin:** in the same change.
- **Size:** M.

#### W0-23 · Disabled ghost and link draw no box

- **Wrong:** the base `disabled:bg-[var(--interactive-disabled)]` puts a `#efe9dd` box on ghost and
  link, which have no fill at rest.
- **Rule:** DESIGN.md "Interaction states" (disabled roles; the box is not one of them for a
  control with no surface). Taste: a link that grows a box when disabled reads as a different
  control.
- **Files:** `button.tsx`.
- **Fix:** the `ghost` and `link` variants add `disabled:bg-transparent`. They keep the disabled
  text colour.
- **Kaleb:** Decision, W0-Q2.
- **Test:** an e2e assertion on the button page: the disabled ghost and link background is
  transparent.
- **Static twin:** `.ud-btn-ghost:disabled { background: transparent }`.
- **Size:** S.

#### W0-24 · The link button's height follows its size (D-33)

- **Wrong:** link compact is 44px on a desktop fine pointer, where other variants are 36. The
  link variant's own `h-auto min-h-[var(--touch-target-min)] px-1` stays in the class list, and
  its `px-1` never wins (16px measured).
- **Rule:** D-33 (compact on a fine pointer from md); ban 20 still holds through the sizes'
  touch rules.
- **Files:** `button.tsx` (`buttonVariants.link`).
- **Fix:** remove `h-auto min-h-[var(--touch-target-min)] px-1` from the link variant. The size
  sets height, touch minimum and padding.
- **Kaleb:** Decision, W0-Q2 (a compact link gets 8px shorter on desktop).
- **Test:** an e2e assertion at 1280: link compact is 36. At 375, every link is 44 or taller
  (the existing touch target test).
- **Static twin:** none (no `ud-btn-link` until wave 1).
- **Size:** S.

#### W0-25 · `ud-input` text matches `Input`

- **Wrong:** `.ud-input` inherits 16px at every width. `Input` is 16px below 768 (so iOS does not
  zoom) and 14px from md.
- **Rule:** twin parity (roadmap 5); D-43's 16px rule for phones.
- **Files:** `css/components.css`.
- **Fix:** `.ud-input { font-size: 1rem }` and, from 768px,
  `font-size: var(--text-sm, 0.875rem); line-height: var(--text-sm-leading, 1.25rem)`.
- **Kaleb:** Decision, W0-Q2 (UDesign Pages forms get 14px text on desktop).
- **Test:** an e2e assertion on the input page: static and React font sizes are equal at 1280
  and at 375.
- **Static twin:** this is the twin.
- **Size:** S.

#### W0-26 · `ud-btn-icon` for the static icon button

- **Wrong:** the static stand-in, a `ud-btn` with an `aria-label`, has a min-height but no
  min-width. It is 42px wide at 375 under A and 50 with current tokens; React IconButton is 44.
- **Rule:** ban 20.
- **Files:** `css/components.css`, `tests/component-css.test.mjs`, the icon-button workbench spec
  and the static example.
- **Fix:** `.ud-btn-icon { inline-size: var(--touch-target-min); padding-inline: 0; }`, the twin of
  React `size="icon"`. The stand-in and `examples/` use it.
- **Kaleb:** Decision, W0-Q2 (a 50 by 44 static icon button becomes a 44 square).
- **Test:** in `workbench-controls.spec.ts`, delete the `[PICK]` entry `"icon-button": 4 * 5` from
  `KNOWN_SMALL_TARGETS`, so the list becomes `{}`. `tests/component-css.test.mjs` asserts the
  class.
- **Static twin:** this is the twin.
- **Size:** S.

### 2.4 Slice 3: new tokens for the solid buttons (v3.11.0, after Kaleb)

#### W0-27 · Accent button hover and pressed at 4.5:1

- **Wrong:**
  - Hover: ink `#1b1b1b` on `--primary-hover` `#9e7545` is 4.17 in both light quadrants.
  - Pressed: `active:opacity-90` lifts the fill to 3.70 to 3.71.
  - Both apply to React `default` and `.ud-btn-primary`.
- **Rule:**
  - DESIGN.md "Contrast and accessibility" (4.5:1).
  - DESIGN.md "Interaction states": "Hover and pressed each differ ... from each other", so
    dropping the opacity alone would make pressed equal hover under reduced motion.
- **Files:** `tokens/` (light `--primary-hover`, new `--primary-pressed` in all four quadrants),
  `button.tsx`, `css/components.css`, `tailwind.config.js` (`primary.pressed`), the README token
  list.
- **Fix:** three steps on the accent, every one at 4.5:1 or more:

  | Theme | Step | Value | Ink contrast | Step from the one before |
  |---|---|---|---|---|
  | Light | Rest | `#c79f6b` | 7.05 | |
  | Light | Hover | `#b38a58` | 5.49 | 1.28 |
  | Light | Pressed | `#a67d4d` | 4.64 | 1.18 |
  | Dark | Hover | `#d2b289` (kept) | | |
  | Dark | Pressed | `#c4a275` | 7.19 | 1.19 |

  - Leave `--ud-accent-deep` (`#9e7545`) alone: it is the focus ring and the selected border
    (D-37 holds).
  - React: `active:bg-[var(--primary-pressed)]`, with `active:opacity-90` removed.
  - Static: `.ud-btn-primary:active { background: var(--primary-pressed) }`, with the opacity
    removed.
  - Other `--primary-hover` readers that change with it: the Switch checked press and the
    Checkbox, which hold no text.
- **Kaleb:** Decision, W0-Q1 (a): a new token, recorded as a D.
- **Test:**
  - `tests/contrast.test.mjs` adds ink on `--primary-hover` and on `--primary-pressed` at 4.5:1,
    and rest to hover to pressed at 1.03 or more each step, all quadrants.
  - Delete from `tests/e2e/workbench.spec.ts` `KNOWN_AXE_DEFECTS` every `react default <size>
    hover|pressed` and `static default default hover|pressed` line.
  - Delete from `workbench-card.spec.ts` the `accent` hover and pressed lines (react and static).
- **Static twin:** in the same change.
- **Size:** M.

#### W0-28 · Destructive pressed at 4.5:1

- **Wrong:** `active:opacity-80` fades the fill to 4.10 to 4.12 under white text in light. Hover
  (opacity 0.9) passes at 4.93 to 4.98.
- **Rule:** DESIGN.md "Contrast and accessibility"; "Interaction states" (pressed differs from
  hover).
- **Files:** `tokens/` (new `--destructive-pressed`), `button.tsx`.
- **Fix:** pressed darkens instead of fading:
  - `--destructive-pressed` is `#9d342a` in light (7.10) and `#8e3830` in dark (7.61);
  - React: `active:bg-[var(--destructive-pressed)] active:opacity-100`;
  - hover keeps opacity 0.9.
- **Kaleb:** Decision, W0-Q1 (a).
- **Test:**
  - `tests/contrast.test.mjs`: white on `--destructive-pressed` at 4.5:1.
  - Delete `react destructive <size> pressed` from `workbench.spec.ts` and the `destructive
    pressed` lines from `workbench-card.spec.ts`. With W0-27, `workbench.spec.ts`'s list becomes
    `[]`, and so does the card list for `[PICK]` in operations.
- **Static twin:** none until `ud-btn-destructive` (wave 1), which then reads the token.
- **Size:** S.

### 2.5 Slice 4: toolchain (v3.11.1 for the shipped parts)

W0-29 to W0-32 are in section 5.

### 2.6 Slice 5: tests, docs, spike, records (no release of their own)

#### W0-33 · Browser tests for the task, print and ops pages

- **Wrong:** `tests/e2e/showcase.spec.ts` loops over `system`, `login`, `dashboard` and
  `analytics` only. `task`, `print`, `ops-queue`, `ops-record`, `ops-table` and `ops-floor` have no
  test with current tokens; `proposal-options.spec.ts` covers two of them under proposals.
- **Rule:** roadmap 5, wave 0 row.
- **Files:** `tests/e2e/showcase.spec.ts`, or a new `tests/e2e/pages.spec.ts`.
- **Fix:** for each page, in all four quadrants at 1440 and 375:
  - axe with no violations;
  - no horizontal overflow;
  - every control 44px or more at 375;
  - a screenshot baseline.

  Print is light only, with the print media emulated as well.
- **Kaleb:** Fix.
- **Test:** itself.
- **Static twin:** the static example page is already covered.
- **Size:** M.

#### W0-34 · README and DESIGN.md item lists completed

- **Wrong (by a name search; the builder confirms):**
  - README's "Available" lists miss `progress-ring`, `moment`, `avatar`, `task-check` and
    `lockup`.
  - DESIGN.md "Components" has no entry for `checkbox`, `switch`, `slider`, `tooltip`, `tabs`,
    `table`, `icon-button`, `metric-card`, `empty-state` or `responsive-collection`.
- **Rule:** roadmap 5, wave 0 row.
- **Files:** `README.md`, `DESIGN.md`.
- **Fix:** one line per item, saying what it is for, from its `registry.json` description. No new
  rule.
- **Kaleb:** Fix.
- **Test:** a contract: every `registry.json` item name appears in README, and every
  `registry:ui` or `registry:component` item appears in DESIGN.md "Components".
- **Size:** S.

#### W0-35 · The Base UI spike

See section 6.

- **Size:** L (a 2-day timebox).

#### W0-36 · Decision records

- **What:**
  - One derived entry per Fix, from Δ-30 on (`docs/v2/DECISIONS.md` says the next derived ID is
    Δ-30).
  - One `APPROVED D-nn` for the new tokens (W0-27, W0-28) and the token value changes (W0-14,
    W0-15, W0-17), once Kaleb approves them in the browser.
  - Q5 recorded as a new D (roadmap 5).
- **Note:** recording these before wave 1 shifts the roadmap's reserved D-67 and D-68 by however
  many D numbers wave 0 takes. Update `roadmap.md` in the same step.
- **Size:** S.

---

## 3. Slices and releases

Semantic versioning as `README.md` "Versioning and release" defines it: patch for fixes that keep
meaning and APIs, minor for additive tokens, components, variants or compatible behaviour.

| Slice | Release | Items | Bump, and why | Gate |
|---|---|---|---|---|
| 1 | v3.10.0 | W0-01 to W0-13, with the branch's unreleased hooks, slots and table hairline | minor: new hooks, new props, new `data-slot` attributes | `npm test`; `npm run validate`; workbench known lists trimmed; W0-Q4 answered (compare v3.9.0 against current, no change) |
| 2 | v3.10.1 | W0-14 to W0-26 | patch: token values and classes, no new token, no API change | Kaleb's browser approval (W0-Q1 (b) and (c), W0-Q2); derived entries written |
| 3 | v3.11.0 | W0-27, W0-28 | minor: `--primary-pressed` and `--destructive-pressed` are new tokens | W0-Q1 (a) approved; D-nn recorded |
| 4 | v3.11.1 | W0-32 and the source fixes from W0-30's audit | patch: the static hover rule and explicit class values | the two-build check in section 5 |
| 5 | rides the next release | W0-33 to W0-36 | none of its own | |

If Kaleb approves W0-Q1 and W0-Q2 before slice 1 is cut, slices 1 to 3 merge into one v3.10.0
(minor). That is the roadmap's single wave 0 release.

**For every release:**

- Run `npm run release -- <patch|minor> "<one line>"` (`scripts/release.mjs`). It runs
  `npm run validate`, bumps `package.json`, prepends the CHANGELOG heading and line, and copies
  `history/<version>/`.
- Then add by hand under that line, as earlier entries do: `### Additive`, `### Fixed`, and one
  `### For GlobalVision`, `### For Boutique` and `### For UDesign Pages` section each. Every
  visible fix names its Δ or D.
- A person tags and pushes. The release needs a clean tree and a reachable `origin`.
- After any registry edit, run `npm run build:registry`. Never hand-edit `dist/` or `public/r/`.

**For consumers, each release:**

- **GlobalVision** (pinned at v3.8.0): repin, sync the tokens, and re-add the changed items by
  name. Its own `components/ui` copies are not registry items, so it gets the token changes
  (W0-14, 15, 17, 27, 28) through the tokens and the component fixes only where it installs the
  item.
- **Boutique** (pinned at v3.7.1): the same. Avatar (W0-08), ChoiceGroup (W0-15, W0-19) and the
  field borders (W0-17) are the visible ones there.
- **UDesign Pages** (copies files): copy `dist/tokens.css`. It gets W0-12, W0-15 (the gallery
  hover border), W0-17, W0-22, W0-25, W0-26 and W0-32.

---

## 4. `data-slot` everywhere

The current state of the 36 component files in `registry/new-york/ui`, read from each file:

- **No slot at all: 20 components.** avatar, checkbox, dialog, empty-state, field, lockup,
  page-canvas, pressable, progress-ring, responsive-collection, select, sheet, skeleton, slider,
  spinner, switch, tabs, task-check, textarea, tooltip.
- **A slot only through the part they wrap: 4.** icon-button (`button`), status-badge and
  rolling-consistency-chip (`badge`), metric-card (`card`).
- **Some parts covered: 6.** alert, card, choice-group, description-list, native-select, table.
- **Complete: 6.** app-shell, badge, button, gallery, input, moment.

Names to add (`item-part`, written before `{...props}`):

| File | Add |
|---|---|
| alert | `alert-title`, `alert-description` |
| avatar | `avatar` |
| card | `card-description` |
| checkbox | `checkbox` (root), `checkbox-box`, `checkbox-indicator` |
| choice-group | `choice-group-item` (each `role="radio"`), `choice-group-mark` (the radio ring) |
| description-list | `description-term`, `description-details` |
| dialog | `dialog-trigger`, `dialog-overlay`, `dialog-content`, `dialog-header`, `dialog-footer`, `dialog-title`, `dialog-description`, `dialog-close`, `dialog-close-room` (if it renders an element) |
| empty-state | `empty-state`, and one per inner element it renders (`empty-state-title`, `-description`, `-action`) |
| field | `field`, `field-label`, `field-description`, `field-error` |
| lockup | `lockup` |
| metric-card | root stays `card` and adds `data-tone`; `metric-card-label`, `metric-card-value`, `metric-card-detail` |
| native-select | `native-select-control` (the `<select>`), `native-select-icon` |
| page-canvas | `page-canvas`, `page-section`, `page-header`, `contact-footer` |
| pressable | `pressable` (through `Slot` when `asChild`) |
| progress-ring | `progress-ring` |
| responsive-collection | `responsive-collection` |
| select | `select-trigger`, `select-value`, `select-content`, `select-viewport`, `select-group`, `select-label`, `select-item`, `select-item-indicator`, `select-separator`, `select-scroll-up-button`, `select-scroll-down-button` |
| sheet | the dialog list with `sheet-` in front |
| skeleton | `skeleton` |
| slider | `slider`, `slider-track`, `slider-range`, `slider-thumb` |
| spinner | `spinner` |
| switch | `switch`, `switch-thumb` |
| table | `table-container` (the scroll region), `table-footer`, `table-caption` |
| tabs | `tabs`, `tabs-list`, `tabs-trigger`, `tabs-content` |
| task-check | `task-check`, `task-check-box` |
| textarea | `textarea` |
| tooltip | `tooltip-trigger`, `tooltip-content` |

icon-button, status-badge and rolling-consistency-chip keep the slot of the part they render: they
are that part.

**Static classes.** 39 `ud-*` classes in `css/components.css`. None carries a `data-slot`, and none
should:

- the class is the static API (D-31), and static markup is written by people and generators;
- an overlay that targets `[data-slot=x]` must also name the twin class `.ud-x`, or better, set a
  hook both read. A's header rule shows the cost: React 36 against static 44 (W0-06).

**What keeps it that way:**

- The map and the export guard in `scripts/test-registry.mjs` (W0-01).
- A contract in `tests/component-css.test.mjs`, optional and S, run over `proposals/*/tokens.css`:
  a rule whose selector names a slot that has a static twin must also name the twin. Proposals
  are not released code, so this only keeps the previews honest.

---

## 5. Toolchain (W0-29 to W0-32)

### 5.1 Versions

| Package | Today (`package.json`) | Target | Products today (`foundations.md` 5.1) |
|---|---|---|---|
| react, react-dom | ^18.3.1 | ^19.2 | GlobalVision 19.2.8, Boutique 19.3.1 |
| @types/react, @types/react-dom | ^18.3.3, ^18.3.0 | ^19 | |
| tailwindcss | ^3.4.10 (with postcss and autoprefixer) | ^4.3 with `@tailwindcss/vite` | GlobalVision 4, Boutique 4.3.3; latest 4.3.5 |
| shadcn (CLI) | ^3.5.0 | ^4.24 | Boutique 4.22.1; latest 4.24.1 |
| lucide-react (dev only) | ^0.435.0 | a version whose peer range lists React 19 | products 0.542 to 1.61 |
| @radix-ui/* (8 packages) | as is | as is | check the peer ranges at install |
| vite, vitest, playwright, swiper, style-dictionary | 8.1.4, 4.1.10, 1.61.1, 14.3.0, 4.0.1 | unchanged | |

### 5.2 Facts that shape the plan

- **README "Compatibility target" promises React 18 and 19, and Tailwind 3.4 and 4.x.** Dropping
  either is a break, so a major release.
  - **v3.x:** the shipped source stays valid in both. `forwardRef` stays; it still works in React
    19. No Tailwind 4 only syntax (`(--x)` shorthand, `@custom-variant`, `data-open:`) goes into
    `registry/`.
  - **v4.0.0:** the conventions move (no `forwardRef`, twin state variants). W0-Q6.
- **The products already compile this source with Tailwind 4.** Every difference between Tailwind
  3 and 4 already shows in GlobalVision and Boutique, but not in our showcase or tests. The move
  makes the tests see what products see.
- **The release pipeline** compiles against React 18 and Tailwind 3, with a shadcn 3.5 clean
  install (README). Keep that check and add a second one.

### 5.3 Steps

1. **W0-29, React 19 (M).**
   - Bump react, react-dom and the types. Bump lucide-react to a version that lists React 19.
   - Run `npm run typecheck:registry`, `npm run test:components` and `npm run build-showcase`.
   - Fix the type errors in place (for example the global `JSX` namespace becomes `React.JSX`).
   - Keep `forwardRef`.
   - `scripts/test-registry-install.mjs` keeps its React 18 fixture and gains a React 19 one.
2. **W0-30, Tailwind 4 (L).**
   - Do not run `@tailwindcss/upgrade` on `registry/`: its renames would break Tailwind 3.
   - Move only the showcase: `tailwind.config.js` becomes `@theme` in the showcase CSS, with
     `@tailwindcss/vite` in `vite.config.ts`, and postcss and autoprefixer removed.
   - The spacing remap (1, 2, 3, 4, 6, 8 to `--space-*`) equals Tailwind's defaults (0.25rem to
     2rem), so it can go.
   - The radius remap does not: bare `rounded` means `--radius` in our showcase and 0.25rem in a
     product today.
   - Then audit the source for utilities that differ between 3 and 4. Counted in
     `registry/new-york/ui`; confirm each against Tailwind's upgrade guide at build time:

     | Utility | Count | Difference | Fix |
     |---|---|---|---|
     | bare `border` | 23 uses | the default colour changes | each needs an explicit `border-[var(--...)]` on the same element; extend the table hairline contract in `scripts/test-registry.mjs` to every file |
     | `outline-none` | 8 uses | changes meaning in 4 (focus vanishes in forced colours) | replace with `[outline:2px_solid_transparent]` |
     | bare `ring` and `ring-1`, `ring-2` | 5 bare uses | default width and colour change | give each an explicit width and a token colour |
     | bare `rounded` | 1 use | as above | becomes `rounded-[var(--radius)]` |
     | `hover:` | all | wrapped in `@media (hover: hover)` in 4 | the forced-state engine already rewrites rules inside `@media`; at 375 with touch emulated, hover cells show rest, which is correct |
     | `scale-*` | all | compiles to `scale` | D-38 already lists both in transitions; `tests/motion-adoption.test.mjs` holds it |
     | button cursor | | Tailwind 4's preflight sets `default` | decide nothing; note it |

   - **Proof:** take the workbench screenshot baselines on the Tailwind 3 build, then compare on
     the Tailwind 4 build. Each diff is either a source fix from the audit or a Tailwind 4
     difference products already have.
3. **W0-31, shadcn CLI 4 (M).**
   - Bump the CLI, run `npm run build:registry`, and diff `public/r/` (the format may gain
     fields).
   - `scripts/test-registry-install.mjs` runs its namespaced clean install with CLI 4 against
     the React 19 and Tailwind 4 fixture, and keeps CLI 3.5 against the React 18 and Tailwind 3
     fixture.
   - Update README's "The release pipeline compiles ..." paragraph.
4. **W0-32, static hover only where the pointer hovers (S).**
   - Wrap every `ud-*:hover` rule in `css/components.css` in `@media (hover: hover)`, to match
     React under Tailwind 4.
   - Test: a contract in `tests/component-css.test.mjs` that no `:hover` sits outside that
     media.

### 5.4 Risks

- **The two-build period:**
  - the showcase is built with Tailwind 4 while `npm run validate` still compiles the source
    against Tailwind 3;
  - a class that works in only one of them must fail a test, not reach a product.
- **`hover:` on touch:** no sticky hover after a tap. Any test that taps and then expects the
  hover fill must change.
- **`node_modules/.vite` is shared by parallel agents:** do the toolchain move on its own branch
  and worktree, with no other agent running Vite on it.

### 5.5 Consumers

- **GlobalVision and Boutique:** nothing changes for them; they are on React 19 and Tailwind 4
  already. The source fixes from the audit make their builds match the showcase.
- **UDesign Pages:** only W0-32.
- **Nobody on React 18 or Tailwind 3 is known**, so W0-Q6 is safe to answer yes.

---

## 6. The Base UI spike (W0-35)

**Question:** can a Base UI Menu and a Base UI Combobox open inside today's Radix `Dialog` and
`Sheet`, and work by mouse, keyboard and touch, with no change to the Radix parts?

**Where:**

- a showcase page, `?spike=base-ui`;
- `@base-ui/react` as a devDependency only, never in `registry.json`;
- a Playwright spec, `tests/e2e/spike-base-ui.spec.ts`;
- the result written to `docs/research/2026-12-components/base-ui-spike.md`.

**Two setups:** the Base UI popup portalled to `<body>` (its default), and portalled into
`DialogContent` through Base UI's portal `container`.

**Checks, each in both setups, at 1280 with a mouse and at 375 with touch emulated:**

| # | Check | Pass when |
|---|---|---|
| 1 | Focus | Opening the menu moves focus into it. Closing it returns focus to its trigger inside the dialog. Tab never leaves the dialog. |
| 2 | Outside click | A click on a menu item does not close the dialog. Radix's outside-pointer handler sees a popup portalled to `<body>` as outside. A click in the dialog outside the menu closes the menu only. |
| 3 | Escape | The first Escape closes the menu, the second the dialog. |
| 4 | Scroll lock | The combobox list scrolls with the wheel and by touch. Radix's `react-remove-scroll` blocks wheel events outside the dialog, and a body-portalled list is outside. |
| 5 | Accessibility tree | While the dialog is open, the listbox and its options are in Playwright's accessibility snapshot. Radix hides the dialog's siblings with `aria-hidden`. |
| 6 | Axe | No new violation. |
| 7 | Console | No errors. |
| 8 | Weight | The gzip size of the spike's chunk is recorded, for roadmap 3.4. |

**Exit criteria:**

- **Pass:** checks 1 to 7 pass in Chromium in at least one setup, and in Firefox and WebKit when
  they are installed. Wave 2 builds new overlays on Base UI and keeps Radix Dialog and Sheet
  (roadmap 3.2 step 3), using the setup that passed, written as a rule for every new overlay.
- **Fail:** any of checks 1 to 5 fails in both setups without patching Radix. Roadmap 3.2 step 3
  applies: `Dialog`, `Sheet`, `Select` and `Tooltip` move to Base UI in wave 2, which becomes
  v5.0.0.
- **Also answered:** whether one class list can serve both bases without a consumer CSS change,
  by writing `data-[state=open]:x data-open:x` side by side (valid in Tailwind 4; the second form
  is ignored by Tailwind 3). The answer feeds v4.0.0's conventions.

**Timebox:** 2 days. At the end the result file is written, even if it says "not settled".

---

## 7. Questions for Kaleb

Two browser sessions on the workbench and four short answers. The workbench shows today's look; a
builder adds each fix in a proposal overlay (`proposals/wave-0-fixes/`) so Kaleb can compare
before and after in one page.

**W0-Q1. Colour changes that fix contrast (one session).**

- (a) The accent button gets three steps: hover `#b38a58`, pressed `#a67d4d` (new token), dark
  pressed `#c4a275`. Destructive pressed darkens to `#9d342a` (new token) instead of fading.
- (b) Presentation secondary text goes from `#706759` to `#685f52`, the value A uses. Operations
  waits for v4.0.0.
- (c) Boundaries reach 3:1: presentation `--border-strong`, and every field border in all four
  quadrants, take `#8a8172` in light and `#786c5a` in dark. Every field in every product gets a
  visibly darker outline.

**Recommendation:** yes to all three.

- (a) is the only way to keep three distinct steps at 4.5:1.
- (b) matches A.
- (c) is not fixed by A at all.

**W0-Q2. Control state fixes (one session).**

- The checkbox: darker box and a dash for "some".
- A checked or on control that is disabled greys out.
- Disabled tabs, menu items and labels without the faded look.
- A selected tab or choice shows the press.
- A selected table row gets a 2px bar at its start, and hover no longer hides it.
- Disabled ghost and link buttons without a box.
- A compact link 36px tall on a desk.
- The slider in stronger colours.
- Static pages: 14px field text on a desk, and a square 44px icon button.

**Recommendation:** approve as one batch; each is recorded as a derived entry.

**W0-Q3. A checked checkbox stays accent for now?**

Spec 16 and roadmap 7.1 ask whether a checked box should fill with ink, since a selection column
puts the accent on every selected row.

**Recommendation:** keep the accent in wave 0, and show the ink fill beside it in wave 1, when
selection columns arrive.

**W0-Q4. Tokens that change nothing on screen.**

25 hooks in all: the 23 already on the branch, and `--field-padding-y` and
`--table-head-height`. Their defaults reproduce today's look.

**Recommendation:** approve them by one compare page, v3.9.0 against the branch, showing no
change. Record them as derived entries, not one D each.

**W0-Q5. The specimen grid (roadmap Q5).**

May a labelled specimen grid in the preview tool show the accent button many times?

**Recommendation:** (a) yes, as the workbench already does.

**W0-Q6. React 18 and Tailwind 3.**

README promises both. Our products run React 19 and Tailwind 4.

**Recommendation:** keep the promise through v3.x and drop it in v4.0.0, already a breaking
release.

---

## 8. Estimate and order

| Slice | Items | Build time |
|---|---|---|
| 1 | 13 items: 1 L, 4 M, 8 S | about 4 days |
| 2 | 13 items: 6 M, 7 S | about 4 days, plus Kaleb's sessions for W0-Q1 and W0-Q2 |
| 3 | 2 items: 1 M, 1 S | about 1 day |
| 4 | 4 items: 1 L, 2 M, 1 S | about 3 to 4 days |
| 5 | 4 items: 1 L (timeboxed), 1 M, 2 S | about 3 days |

**Total:**

- 36 items: 19 S, 14 M, 3 L.
- About 115 hours, so about 15 working days for one builder.
- Kaleb's two browser sessions are the limit on the calendar, not the code.

**By kind:**

| Kind | Count | Items |
|---|---|---|
| Text contrast | 4 | W0-10, 14, 27, 28 |
| Boundaries | 4 | W0-15 to 18 |
| Interaction states | 6 | W0-13, 19 to 23 |
| Sizing | 3 | W0-11, 24, 26 |
| Static twins | 3 | W0-12, 25, 32 |
| Parts and API | 4 | W0-01, 07, 08, 09 |
| Hooks | 5 | W0-02 to 06 |
| Toolchain | 3 | W0-29 to 31 |
| Tests, docs, spike, records | 4 | W0-33 to 36 |

**Order:**

1. **Slice 1.** No approval is needed beyond W0-Q4.
2. **In parallel, start W0-35 (the spike) and W0-33.**
3. **Slice 2, then slice 3,** after Kaleb's two sessions. The fix overlay
   `proposals/wave-0-fixes/` is built during slice 1 so the sessions can happen early.
4. **Slice 4** last, on its own branch. The screenshot baselines from slices 1 to 3 are its
   proof, so it must not start before they settle.
5. **W0-34 and W0-36** with the release that closes the wave.
