# Operations profile inventory: what the reskin has to change and what has to be re-decided

Files read (all under `C:/Users/Kaleb/WEBDEV/udesign-design-system/`): `dist/tokens.css`, `tokens/functional.tokens.json`, `tokens/udesign.tokens.json`, `scripts/build.mjs`, `css/components.css`, `registry/new-york/ui/*.tsx`, `DESIGN.md`, `AGENTS.md`, `docs/v2/DECISIONS.md`, `tests/*`, `bin/rules.mjs`, `showcase/src/App.tsx`, `examples/operations-queue.tsx`. Citations below are relative to that folder unless marked otherwise. Nothing was modified.

Two corrections to the brief: the compact control height is **36px**, not about 32px (`tokens/udesign.tokens.json:198`). Several light operations roles are not set in the operations block at all; they come from the presentation `:root` block.

---

## 1. The values that make the operations look

**Shape, depth, padding** (`dist/tokens.css:219-301`, source `tokens/functional.tokens.json`)
| Item | Operations | Presentation | Cite |
|---|---|---|---|
| Radius sm / base / lg / pill | 0 / 0 / 0 / 999px | 7 / 10 / 16 / 999px | tokens.css:270-273 vs 177-180; functional.json:73-80 |
| `--shadow-1`, `--shadow-2` | none | 1px soft / 8px 24px float | tokens.css:276-277 |
| `--shadow-3` (overlays only) | `0 12px 32px -8px rgba(27,27,27,.2)` | `0 24px 60px -34px rgba(.4)` | tokens.css:278 |
| `--surface-padding` | 12px | unset (Card 24px; Dialog/Sheet 16px on phones, 24px from sm; table cells 16px) | tokens.css:300; functional.json:83 |
| Space scale (shared) | 4/8/12/16/24/32 | same | tokens.css:183 |
| Touch floor / control / compact (shared) | 44 / 44 / 36px | same | tokens.css:210-212 |

**Colours, light** (operations block, then what it inherits from `:root`)
- background `--ud-panel` #f4f1ea; card, popover and sidebar #ffffff; secondary, muted, accent and sidebar-accent #efe9dd. Cite: tokens.css:221-247.
- Borders: `--border-color` is #d6cdb9 (presentation uses the lighter #e4ded0). `--border-strong` is #8a8172, `--input` and `--sidebar-border` are #d6cdb9. Cite: :236-249.
- Hover #e4ded0, pressed #d6cdb9 (:252-253). Note that pressed is the same colour as the border.
- muted-foreground #706759 (:233).
- Inherited from `:root`: selected #f3ead9 with border #9e7545, focus and ring #9e7545, disabled #efe9dd, surface-raised and overlay #fff, sunken #efe9dd (:145-156).

**Colours, dark** (`dist/tokens.css:432-559`)
- background #11100e; card and popover #191714; secondary, muted and accent #25211c; sidebar #13110f.
- border #524a3e (heavier than presentation dark #474036); border-strong and input #786c5a.
- hover #322d26, pressed #38322a, selected #382f25, focus #dec5a6.
- surface-raised #211e1a, so dialogs and sheets are lighter than cards. Overlay #2b2722.

**Type**
- Geist for display and body, JetBrains Mono for data (tokens.css:256-258).
- Figures: `--font-numeric: var(--font-data)` with `tabular-nums` (:259-260). AppShell applies tabular figures to the whole shell (`app-shell.tsx:19`, `css/components.css:310`).
- Scale: display 24px, h1 20px, h2 17px, h3 15px, body 14px. The fluid roles equal the fixed ones (:261-267).
- Helper classes: display and h1 at weight 700, h2 and h3 at 600; label 12px/500 muted; data 13px mono (:639-645).

**Controls and shell** (registry)
- **Button:** default height 44px with `px-4 py-2`; compact 36px with `px-3 text-sm` on a fine pointer, 44px minimum on touch; icon 44×44 (`button.tsx:35-39`). Radius from `--radius`; focus is a 2px outline offset 2px (:51).
- **Input:** 44px, `px-3 py-2`, 16px text below md and 14px from md, inset 2px focus ring (`input.tsx:12`).
- **Select:** trigger 44px, `px-3`, `text-sm` (`select.tsx:18`). Menu has `p-1` and shadow-3; items 44px minimum (:47-71).
- **Tabs:** boxed segmented style. List 44px with `p-1` on muted; active trigger uses the selected fill plus a selected border (`tabs.tsx:11-16`).
- **Badge:** pill, 24px minimum height, `px-2.5`, 12px text, semibold (`badge.tsx:66`).
- **Card:** `--radius-lg` (0 in operations), 1px border, `--shadow-2` (none), 12px padding. Title reads `--text-h3` (15px) (`card.tsx:6-34`).
- **Dialog:** max width 32rem, `gap-4`, 12px padding, shadow-3, backdrop ink at 60% (`dialog.tsx:18,46`). **Sheet:** max width 28rem, `gap-4`, 12px padding (`sheet.tsx:40-53`).
- **Table:** text-sm. Head is 44px tall with `px-4`. Cells are 44px minimum with `px-4` and `py-[var(--surface-padding)]`, so 12 + 20 + 12 = 44px rows plus a 1px hairline. Row hover uses `--interactive-hover` (`table.tsx:13-51`).
- **AppShell:** sidebar 14rem (224px) from md (`app-shell.tsx:19`). The toolbar is `min-h-[var(--control-height)]` (44px), `px-4 gap-2`, card background, bottom border. On a fine pointer from md, its children are forced to 36px (:54). Panes meet on 1px borders (:80). On phones the nav sheet is `min(20rem, 85vw)` (`css/components.css:313`).

---

## 2. The decisions and bans that lock it

Marked **SUPERSEDE** (a softer, rounded, airier reskin has to replace it with a new D-nn), **RE-DECIDE** (the mechanism stays but the value changes) or **KEEP**.

| ID | The line that fixes it | Verdict |
|---|---|---|
| D-11 | "**Density is not a fault in `operations`.** A busy operational screen is correct" / "Any v2 prose that treats emptiness, whitespace, or element count as a virtue contradicts an approved conviction." (DECISIONS.md:261-266) | **SUPERSEDE.** This is Kaleb's own dictated position from 2026-09-01, and his new words reverse it. The same idea is repeated at DESIGN.md:121, :227, :447 and AGENTS.md:43. |
| D-19 item 2 | "operations draws it from structure: hairline grid, **0px radius** ... zero elevation, elements butting against each other" (:515-518) | **SUPERSEDE** the 0px radius. The butting panes can stay. |
| D-19 item 4 | "Every number in `operations` uses `--font-data` with `tabular-nums`" (:520-521) | **RE-DECIDE.** D-65 already moved counts to Geist with tabular figures. |
| D-19 item 1 / D-27 item 1 | "`operations` 1.71x / 1.43x / 1.21x / 1.07x on a 14px body (24 / 20 / 17 / 15px) ... hierarchy from weight (700, 700, 600, 600)" (:715-718) | **RE-DECIDE** the values. The fork from presentation is tested (section 3). |
| D-27 item 2 | "**Compact padding: 12px** for `Card`, `Dialog` and `Sheet`" / "**Rejected:** 16px compact padding" (:719, :724) | **SUPERSEDE.** 16px was explicitly rejected, so using it needs a new decision. |
| D-22 | "`Card`, `Dialog` and `Sheet` read their padding from one variable." (:599) | KEEP the mechanism; the value is the D-27 question. |
| D-28 | "TableCell vertical padding now reads `--surface-padding` ... so operations rows sit on the 44px floor" (:752-753) | **RE-DECIDE.** Rows grow with any padding change (16px gives 52px, the exact thing D-28 removed). A `--row-height` token may be needed. |
| DESIGN.md:137, :153 | "butting against each other on hairline borders with square corners and no elevation"; "square corners, stronger boundaries, flat surfaces, 12px padding ... tabular mono figures" | **SUPERSEDE.** This prose is the operations description. |
| DESIGN.md:355 | "`--surface-padding` sets 12px inside `Card`, `Dialog` and `Sheet`" | RE-DECIDE (value). |
| D-65 dep. 1, 5, 11 | "`--task-radius: 6px`", "Counts in Geist with tabular figures", "Comfortable density: 48 px rows, title at `--text-h3`" (:1666, :1674, :1684) | **AMEND.** If the new base adopts these, they stop being departures and ECHELON stops being the outlier. Keep the category hues, TaskCheck, undo window and two-control row. |
| D-33 / ban 20 | "on a fine pointer from `md`, a compact control may be `--control-height-compact`" (:899); ban 20 (DESIGN.md:606) | KEEP the rule. The 36px value is open. |
| D-23 / ban 4, ban 21 | "the overlays-only clause applies to `operations`" (:643-645); ban 21 (DESIGN.md:607) | KEEP, unless operations cards are to get elevation. |
| D-02 / ban 7, ban 10 | "**The profiles therefore cannot be differentiated through typographic treatment or palette temperature.**" (:55-57); DESIGN.md:590, :593 | KEEP. Linear's cool greys are banned, and `scripts/lint-design.mjs:200-206` scans the token JSON for slate hex codes. |
| D-05 remnant, ban 24 | "**motion does not fork**" (:128) | KEEP. |
| D-07, D-08 | Profile names; "One profile per document" (:167, :184) | KEEP. "functional" stays a removed alias that the checker flags. |
| D-09 | "the accent never appears in chrome, navigation, or any repeated block" (:211) | KEEP. |
| D-20 / ban 27 | "`AppShell` (persistent sidebar, fixed viewport, panes scroll rather than the page, toolbar)" (:548-549); DESIGN.md:619 | KEEP. It is the same layout type Linear and GitHub Projects use. |
| D-21, Δ-10 (radius), Δ-12, Δ-17 | Padding, radius and type scale as variables; "every difference between the profiles ... arrives through a variable" (:728-740, :857-860) | KEEP. This is what makes a token-only reskin possible. |
| D-35 / bans 28-32, D-36, D-42 | Containment, phone navigation sheet, shell rows | KEEP. |
| D-41 / Δ-25 | Close-button room on the title row (:1022; DESIGN.md:495) | KEEP the rule. Re-derive the calc in `dialog.tsx:80` and `sheet.tsx:85` if padding or the touch floor changes. |
| D-46 | "`operations`' flat scale ... its fluid roles are its fixed ones" (:1142) | KEEP, unless the new scale needs to step down on phones. |
| D-50 / ban 33 | Spacing roles 4/8/12/16/24/32 (DESIGN.md:351, :633) | KEEP, unless 20/40/48px gaps are wanted. Amend it in that case. |
| Δ-22, Δ-23, D-37 | Deep-accent focus ring, hover/pressed ladder, `--primary-text` (:910-916, :960) | KEEP and re-verify against new colours. |
| ban 12 | "`rounded-full` is for genuine pills" (DESIGN.md:595) | KEEP. A 6-8px radius does not conflict with it. |

Approval path, required before release: a showcase page, Kaleb's approval in a browser in both themes and at 375px, then `APPROVED D-67` in `docs/v2/DECISIONS.md` (AGENTS.md "Scenarios and changing the system"; DESIGN.md:206-212).

---

## 3. How a new look would be delivered

1. **Source.** `tokens/functional.tokens.json` (role colours :5-37, interactive :39-43, fonts :45-54, type :56-66, fluid :68-71, radius :73-80, surface-padding :82-84, shadows :86-91, dark :93-111) is deep-merged over `tokens/udesign.tokens.json`. Control heights and the touch floor live in the base file (:194-198), and so does the space scale (:461). Motion is read only from the base tree (`build.mjs:357-379`), by design.

2. **Build.** `npm run build` runs `scripts/build.mjs`. Style Dictionary is only the runner; two custom formats do the work:
   - `ud/css-dual` (:538-589) writes `dist/tokens.css`: the presentation `:root`, the operations block (:559), dark (:561), operations dark (:563-568), scenarios, typography helpers, then appends `css/components.css` and `css/registry.css`.
   - `ud/css-functional-only` (:591-619) writes the standalone `dist/tokens-functional.css`, titled "Brutalist Wire".

   **Gotcha:** CSS variable names come from explicit maps (:12-99). A new token such as `--sidebar-width`, `--row-height` or `--border-width` must be added to a map like `RESPONSIVE_VAR` (:88-97), or it is silently dropped. Also, the `.ud-h2`, `.ud-h3`, `.ud-body`, `.ud-label` and `.ud-data` helpers write literal rem values (:523). There is no `--text-label` or `--text-sm` variable that components could read.

3. **Registry.** Components read tokens through Tailwind arbitrary values such as `rounded-[var(--radius)]`, `p-[var(--surface-padding,…)]` and `[box-shadow:var(--shadow-2)]`. `registry.json` has 0 `cssVars`, so every value comes from `dist/tokens.css`. A token-only reskin therefore needs no component source changes. Anything in section 4 does, followed by `npm run build:registry` to regenerate `public/r/`.

4. **Consumers.**
   - The package is pinned as a git dependency, `github:7KMANN/udesign-design-system#vX.Y.Z`, and consumers import `dist/tokens.css`. Bumping the tag brings token changes.
   - Component source is copied into each app (source-owned, DESIGN.md:637). It updates only by re-running `npx shadcn@latest add @udesign/<name>` against the tag-pinned registry URL in `components.json`, then merging local edits back in.
   - Current pins:
     - **GlobalVision:** v3.8.0 (`globalvision/package.json:124`, `globalvision/components.json:23`). Operations is pinned at `app/[lang]/layout.tsx:82`, and it has 56 files in `components/ui`. Its Tailwind radius aliases already map to the tokens (`app/globals.css:43-52`).
     - **Boutique:** v3.7.1 (`package.json:45`). Its `operations.html:2` uses the operations profile.
     - **downpage:** v1.3.1.
     - **udesignpages:** 4 pages vendor `tokens-functional.css` at v3.6.0 and still use `data-design="functional"` (for example `udesignpages/public/5417491f-…/index.html:2,14`).

5. **Release.** `npm run release -- <minor|major> "desc"` (`scripts/release.mjs`) bumps the version, CHANGELOG and `history/vX` snapshot, then you tag and push. `npm run validate` runs the whole pipeline.

6. **Showcase.**
   - `npm run dev` serves on port 3000 (`vite.config.ts:60-61`).
   - Pages are defined at `App.tsx:9`, with the profile toggle at :87 and viewports 1200/768/375 at :128-131.
   - A stylesheet picker (:138-140) loads the current worktree or `history/<version>/tokens.css`, so old and new can be compared side by side.

7. **Tests that break.** These are ordered by when they fail:
   - `tests/token-contract.test.mjs:198-205` asserts radius sm/base/lg are exactly `0px` and shadow-1/2 are `none`, in both operations stylesheets. It fails on any rounding.
   - The same file at :185-196 requires operations display ≤ 1.8× body and every step more than 5% from presentation. At :207-215, padding must be px and under 24px (16 passes, 24 fails). At :217-224, `--font-numeric` must be `var(--font-data)` with tabular figures. At :233-241, the operations `.ud-body` must be `0.875rem`. At :132-151, the 44px floor is checked per block. At :405-460, the task scenario values.
   - `tests/contrast.test.mjs:56-159` recomputes from the token JSON: 4.5:1 text, 3:1 focus, and a hover/pressed ladder of at least 1.03:1. Task hues are measured on operations surfaces (:161-189).
   - `tests/e2e/layout-audit.spec.ts:295-310` expects the operations h1 at 20px. Its toolbar-edge check (:44-57) needs compact height below control height.
   - `tests/e2e/showcase.spec.ts:119-160` checks the dialog title and close-button room.
   - `tests/components/registry-components.test.tsx:176` has the close-room class literal.
   - `scripts/test-registry.mjs:63-84, 126-158` requires the `rounded-[var(--radius*)]` form, forbids `shadow-[var()]`, and asserts class literals for the compact button and AppShell `pointer:fine` rule.

8. **Checker.** `bin/udesign-check.mjs` with rules in `bin/rules.mjs` has no rule on radius, padding or font size. Only `spacing-role` hardcodes `[0,4,8,12,16,24,32]` (`rules.mjs:112`). A values-only reskin needs no checker change.

---

## 4. Geometry the registry hardcodes instead of reading a token

The good news first: there are no `rounded-none`, `h-9` or `text-[13px]` literals. Every radius reads a token except deliberate `rounded-full` pills (badge :66, status-badge :15, avatar :33, switch :12/15, slider, spinner, choice-group, the empty-state icon disc). The rest:

- **Table border colour (a real bug).** `table.tsx:20, :30, :37` use a bare `border-b`/`border-t`, so the colour comes from the consumer.
  - This repo's showcase uses Tailwind 3, and its compiled preflight sets `border:0 solid #e5e7eb`. That is Tailwind's cool grey, which ban 10 forbids.
  - GlobalVision only gets `--border` because it adds `@apply border-border` (`app/globals.css:140-142`).
  - The static twin already uses `var(--border)` (`css/components.css:138-140`).
- **Shell:**
  - Sidebar `14rem` (`app-shell.tsx:19`, `css/components.css:331`).
  - Toolbar `px-4 gap-2`, with its height tied to `--control-height` and no toolbar token of its own (`app-shell.tsx:54`).
  - Phone nav `min(20rem,85vw)` (`css/components.css:313`).
- **Control padding:**
  - Button: `px-4 py-2` default, `px-3` compact, `px-1` link (`button.tsx:32, :36, :37`).
  - Fields: `input.tsx:12` and `textarea.tsx:11` use `px-3 py-2`; `native-select.tsx:34` uses `pl-3 pr-9`; `select.tsx:18` uses `px-3`.
  - Select menu: `p-1` viewport, `px-2 py-1.5` label, `py-2 pl-8 pr-2` items (`select.tsx:54, :63, :71`).
  - Tabs: `p-1` list, `px-3 py-1.5` trigger (`tabs.tsx:11, :16`).
  - Tooltip `px-3 py-2` (`tooltip.tsx:18`); badge `min-h-6 px-2.5 py-0.5` (`badge.tsx:66`).
- **Table:** head and cell `px-4` (`table.tsx:46, :51`); only the cells' vertical padding reads the token.
- **Surfaces that ignore `--surface-padding`:**
  - Alert `p-4`, plus `left-4 top-4 pl-7` for its icon (`alert.tsx:36`). It stays at 16px in operations while cards are 12px.
  - Empty state `p-6 min-h-48`, with its title at `text-base` instead of `--text-h3` (`empty-state.tsx:14, :16`).
  - Metric card `pb-2`, and its value at `text-2xl`, a literal 24px (`metric-card.tsx:24, :26`).
  - Dialog `max-w-lg gap-4`, close button at `right-2 top-2` (`dialog.tsx:46, :55`). Sheet `sm:max-w-md gap-4` (`sheet.tsx:42, :44, :53`).
  - Close-room math `calc(2.125rem - padding)` plus `pr-10` (`dialog.tsx:80`, `sheet.tsx:85`).
  - Card header `gap-2` (`card.tsx:11`).
- **Text sizes.** All of these are Tailwind literals, so changing `--text-body` reaches none of them; only the Card, Dialog and Sheet titles read `--text-h3`:
  - `text-xs`: badge.tsx:66.
  - `text-sm`: button.tsx:36; card.tsx:24; dialog.tsx:91; sheet.tsx:96; field.tsx:11, :16, :21; select.tsx:18, :63, :71; tabs.tsx:16; tooltip.tsx:18; table.tsx:13, :56; alert.tsx:49; metric-card.tsx:24, :27; empty-state.tsx:17.
  - `text-base md:text-sm` (16px below md, 14px from md): input, textarea, native-select.
- **Fixed sizes:**
  - Switch: `w-12`, `after:h-6 after:w-11`, thumb `size-5` (`switch.tsx:12, :15`). Checkbox box `size-5` (`checkbox.tsx:16`).
  - Borders are always a literal 1px and focus rings a literal 2px, everywhere. There are no tokens for either.
- **Reference screen agents copy** (`examples/operations-queue.tsx`): nav `px-4` (:71), sidebar header `px-4` (:93) with `Lockup h-6` (:94), search `sm:w-56` (:112), detail pane `md:grid-cols-[minmax(0,1fr)_20rem]` (:121), size grid `px-2 py-1` (:188), history rows `py-1.5` (:205).

Tokens a reskin will probably need, none of which exist yet: `--sidebar-width`, `--toolbar-height`, `--row-height` (only `--task-row-height` exists, inside the scenario), `--control-padding-x`, a small or label text role, `--border-width` and `--focus-ring-width`. Each needs a map entry in `build.mjs` and a contract test.