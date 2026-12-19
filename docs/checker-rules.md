# Checker rules

Seed specification for the portable design checker. Moved from `udesign-docs`
`skills/interface-responsiveness/references/ENFORCEMENT.md` §1, because each rule names an
artifact this package publishes (token families, the `pending` prop, the primitive library).

Governing principle: see
[`ENFORCEMENT.md` line 5](https://github.com/7KMANN/udesign-docs/blob/v0.9.0/skills/interface-responsiveness/references/ENFORCEMENT.md)
(`udesign-docs@v0.9.0`, canonical). It applies to every rule below. Suppression discipline, gate
placement, browser checks, and review questions stay in that file.

Profiles: `presentation` and `operations`. The old names `brand` and `functional` were removed
in v3; `profile-pin` flags a root that still uses them.

---

## What `udesign-check` checks

`bin/udesign-check.mjs`, rules in `bin/rules.mjs`, tests in `tests/checker.test.mjs`. Every rule is a
cheap lexical check: it may miss exotic source, and it never needs judgement to be right. Each rule
was chosen by running the candidates over real consumer source first (S3 ledger, 2026-09-26).

| Rule | Cites | Flags | Does not flag |
|---|---|---|---|
| `accent-repeated` | ban 26 | HTML: two or more `ud-btn-primary` under the same ancestor path (tag and classes), which is a repeated block. React: a `<Button>` with no `variant`, or `variant="default"`, inside a `.map()` callback. | One accent in a hero and one in a footer: different paths. |
| `div-onclick` | `AGENTS.md` rule 2 | A JSX `<div>` or `<motion.div>` with `onClick`, whatever its `role` or `tabIndex`. The message names the fix: a clickable card or item is `Pressable`, and a row that holds controls is a `ListRow`, whose title is the one press, stretched over the row (D-86, proposed). | A handler that only calls `stopPropagation()`, which makes nothing clickable. |
| `raw-motion` | ban 19 | `duration-<n>`, `delay-<n>`, `duration-[<literal>]`, `delay-[<literal>]`, `ease-in`/`-out`/`-in-out`/`-linear`, `ease-[cubic-bezier(...)]`; a `transition`, `animation` or `--animate-*` declaration (CSS or a style object) whose value holds a non-zero literal time, an easing keyword, `cubic-bezier()` or `steps()`; a framer-motion `transition` object with a non-zero `duration` or `delay` number or a literal `ease`. | Anything inside `var()`; a zero duration; a duration read from a function call; `linear` in an `infinite` animation, since a loop has no other correct curve; `linear` in a declaration timed by `var(--task-undo-window)`, the task tool's countdown over its undo window (D-65), which is a hold and not motion. |
| `ud-primitive` | ban 1 | `var(--ud-*)`. | A synced copy of `dist/tokens.css`, recognized by its header. |
| `em-dash` | ban 14 | An em-dash (U+2014, `&mdash;`, `&#8212;`) in HTML markup or JS/TS source, including a lone placeholder (D-29), and its string escape (`\u2014`, `\u{2014}`). Developer-only strings (`console`, `Error`) too: ban 14 covers every string. | Comments, `<style>`, `<script>`. |
| `accent-colour-name` | `AGENTS.md` rule 5 | A declared identifier with `gold` as a word part (`GOLD`, `goldAccent`); a CSS custom property with one (`--brand-gold`). | A product colour in copy or data ("Athletic Gold"). |
| `profile-pin` | `AGENTS.md` rule 6 | `data-design` on any element but `<html>`; `dataset.design =`; `setAttribute("data-design", ...)`; a root still on `brand` or `functional`, removed in v3. | `[data-design=...]` selectors. |
| `fill-as-text` | ban 28 | A fill role (`primary`, `secondary`, `muted`, `destructive`, `accent`) as text: `text-destructive`, `text-[var(--primary)]`, `color: var(--muted)` in CSS or a style object. Measured on GlobalVision: 215 before its sweep, 194 after, each a contrast failure in one theme. The message names the replacement: `--primary-text`, `--tone-danger-foreground`, `--muted-foreground` (D-37). | The `-foreground` pair; the same role as a background or border. |
| `toolbar-wrap` | ban 30 | `<AppShellToolbar>` whose classes hold `flex-wrap` unprefixed or from a breakpoint up. Measured: 4 hits on GlobalVision's toolbars before its sweep, 0 after. | `max-md:flex-wrap` or `max-sm:flex-wrap`. |
| `press-missing` | ban 16 | Seed spec R7: a file in a primitive folder (`components/ui/`, `registry/*/ui/`) that renders `<button>`, `role="button"`, a Checkbox, Switch or Toggle root, a Radix or Base UI Trigger, Item, Close or Thumb, or a Base UI CheckboxItem, RadioItem, SubmenuTrigger or Option (W2-07), and holds no `active:` (`group-active:` counts) and no `:active`. | Application code, which gets its press from the primitives; an overlay's Trigger (Tooltip, Popover, PreviewCard, Dialog, menus, Base UI's `Menu` included), which wraps a Button through `asChild` (Radix) or `render` (Base UI); a Base UI part that renders a component (`render={<Button />}`, `render={(props) => <IconButton {...props} />}`), which takes that component's press, checked in its own file (a part rendering a bare element, `render={<div />}`, is still read); a primitive that imports a sibling's `*Variants` helper (`toggleVariants` from `./toggle`), which carries the press; a primitive that wears a static class of `dist/tokens.css` with an `:active` rule of its own (`ud-btn`, `ud-pressable`, `ud-gallery-thumb`, `ud-gallery-whole`, `ud-gallery-view-close`, the static batch 2 parts `ud-dialog-close`, `ud-choice` and `ud-checkbox`, and the alert's `ud-alert-dismiss` (W2-33): `PRESSED_CLASSES` in `bin/rules.mjs`, kept in step with `css/components.css` by a test), whose press that stylesheet carries and this repository tests; a plain `<button>` in a primitive that wears a class whose stylesheet presses the buttons it holds (`ud-pagination`, whose rule is `.ud-pagination > button:active`: `PRESSED_BUTTON_HOLDERS` in `bin/rules.mjs`, kept in step with `css/components.css` by a test; Δ-246), while a Trigger, an Item, a Root or a `role="button"` in that file still needs a press of its own. Any other `ud-` class, such as `ud-label`, lends none. |
| `shell` | ban 27 | HTML: an `operations` root with no `ud-app-shell`; a `presentation` root with one. React: an `operations` `<html>` with no `<AppShell>` anywhere in the scanned tree; a `presentation` one with any. An `operations` page that only mounts a script (a `<script type="module" src=...>` and no `ud-` class) joins the React tree's check: it is flagged only when no scanned file renders `<AppShell>` (Boutique's `operations.html`, the status page's `admin.html`; Δ-259). | A document with no `data-design`; a `presentation` page that only mounts a script, since the tree cannot tell which page an `<AppShell>` belongs to and the page holds no `ud-app-shell` (the status page's `index.html`, beside its admin). |
| `spacing-role` | ban 33 | In a class string, from 8px up: a gap, `space-*` or margin utility whose value is off the spacing roles (4, 8, 12, 16, 24, 32px), at any variant: `gap-5`, `space-y-2.5`, `md:gap-12`, `mt-[18px]`. A class string is an HTML `class`, or a JS/TS string whose every word reads as a class (a string chosen inside a template's `${}` included), and the utility is a whole word of it. The message gives the px and the roles (D-50). | 0, `px`, `auto`, the roles, any `var()`; anything under 8px, whatever the utility (Kaleb, 2026-10-26: the check watches the spacing between groups and sections): a stack's 2 or 6px (`space-y-1.5`, `grid gap-0.5`, `mt-0.5` under a line of text), a row's half step beside an icon (`flex items-center gap-1.5`, `mr-1.5`), an icon's nudge (`mt-0.5 size-4`), a margin on every side (`m-1.5`); a negative margin, which aligns an edge; padding, which also carries geometry (`pl-9` for an icon in a field, a list's `pl-5`); a primitive folder (`components/ui/`, `registry/*/ui/`), where a component's own geometry lives and this repository's tests hold its headers to the roles; copy, URLs, arbitrary values and comments. Never read: CSS, whether a stylesheet, `<style>`, `@apply`, a `style` attribute or a style object. |
| `tabs-as-choice` (warning) | D-92 | v5.2.0 (Q-03): a `<TabsList>` whose classes hold `grid-cols-*` or a background (`bg-*`), at any variant: a choice of a few views drawn as tabs. GlobalVision re-skinned several `TabsList`s so (`bg-muted/50 border w-full grid grid-cols-2`). The message names the fix: `ChoiceGroup variant="segmented"` for a few views, `TabsList variant="underline"` for the sections of a page. | `bg-transparent`, `bg-none`; a `TabsList` with no classes, or only width and spacing; `design-ok:`. |

**Scope.** `.html`, `.css`, `.js`, `.jsx`, `.ts`, `.tsx`, `.mjs`, `.cjs`. Skips `node_modules`, `.git`,
`.next`, `dist`, `build`, `out`, `coverage`, `__tests__`, `*.test.*`, `*.spec.*`, `*.min.*` and
`*.d.ts`: build output is not source, and test data is not interface copy.

**Suppression.** `design-ok: <reason>` on the flagged line or the line above, the convention ban 3
already defines. The reason is for the reviewer; the checker only looks for the marker.

**`spacing-role`, as calibrated (D-50, 2026-10-26).** Run read-only over real source before it
shipped. A first cut that read every spacing utility found 57 in Boutique and 498 in GlobalVision,
most of them geometry: padding (`pl-9` for a field's icon, `pl-5` for a list), an icon's 2px nudge
onto a line of text, an icon's 6px gap beside its label, negative margins. Leaving those out left
spacing between blocks, 2px and 6px stacks among it. Kaleb answered the open item on 2026-10-26,
"from 8px up": a stack under 8px no longer counts. Measured again with that rule, and with copy and
URLs no longer read as classes (review of PR 3); the counts before are the v3.3.0 release
candidate's rule:
- Boutique `main` (`src`, `7cf5954`; local `2a2c201` gives the same): 10, was 17. Eight on its
  participant screens (`mt-5` 4, in `Frame.tsx`, `KitForm.tsx` and `ShopHome.tsx`; `gap-5` in
  `JoinForm.tsx` and `KitProduct.tsx`; `gap-y-5` in `KitProduct.tsx`; `lg:gap-12` in
  `ItemView.tsx`) and two on its operations screens (`gap-5` in `Blocks.tsx` and `Organizers.tsx`).
- Boutique's `feat/appearance-standard` (`src`, `18ec230`), where its appearance work is committed:
  2, was 7: the two operations `gap-5`. The five stacks it loses were 2px and 6px.
- GlobalVision (`app`, `components`, `lib`, `hooks`, `8327d555`): 16, was 142, its only findings:
  `space-y-5` 8, `gap-2.5` 3, `mt-5` 2, `space-y-10`, `mt-20` and `mb-10`. The 126 it loses were 2px
  and 6px stacks (`gap-1.5` 34 in a grid or column, `space-y-1.5` 27, `space-y-0.5` 22, `mt-0.5` on
  text 20, `gap-0.5` 11, and 12 more).
- `udesignpages` (`1fbf7ae8`): 0, because nothing it holds is read. Its spacing lives in CSS: in
  `public`, 350 values off the roles, such as `gap: 11px` 83 times, `gap: 40px` 66 and
  `margin-top: 2px` 17. The rule reads no CSS, so its 0 is "not read", not "on the roles".
- `examples/presentation-order.tsx` before this release: 3 (`mt-5`, `gap-5`, `md:gap-12`), which
  consumers copied. Fixed with the rule.
No finding from 8px up was lost to the class-string reading in any of the four. Dropping the last
finding under 8px, a margin on every side (re-review N2), moved no count; the appearance branch at
`f95513e` still gives 2.

**Warnings.** A rule that marks a sign worth a look rather than a sure fault warns: the bin prints
`warning:` before its message and leaves the exit code alone, and the summary counts it apart
(`0 finding(s) and 1 warning(s)`). `design-ok:` suppresses a warning as it does a finding.

**Exit code.** 1 when a finding that is not a warning is found, 0 otherwise.

### The shells' static-HTML classes (Δ-14)

They ship in `dist/tokens.css` (S2, source `css/components.css`); the `shell` rule reads `ud-app-shell`. Each is `ud-` plus the React
component's name in kebab case, and a variant appends `-<variant>`, as `ud-btn-primary` does.

| React (registry) | Class |
|---|---|
| `PageCanvas` | `ud-page-canvas` |
| `PageSection`, `variant="band"` | `ud-page-section`, `ud-page-section-band` |
| `AppShell` | `ud-app-shell` |
| `AppShellSidebar` | `ud-app-shell-sidebar` |
| `AppShellToolbar` | `ud-app-shell-toolbar` |
| `AppShellPanes` | `ud-app-shell-panes` |
| `AppShellPane` | `ud-app-shell-pane` |

### Not shipped, and why

Fewer rules (plan 8, risk 3). Each can ship later with a form that needs no judgement.

- **Raw hex (ban 3).** 617 hits in `udesignpages` HTML, nearly all product swatch data, which ban 3
  permits. Telling data from styling needs judgement.
- **Colour-only status (ban 11).** Needs judgement.
- **`:focus` instead of `:focus-visible` (`AGENTS.md` rule 2).** `focus:outline-none` beside a
  `focus-visible:` ring is the safe pattern, and separating it from a real missing ring needs a
  per-element read.
- **Padding override on a breakpoint-padded component (Δ-07, plan rule 8).** Needs cross-file
  resolution of each component's base classes, and no ban or `AGENTS.md` rule covers it yet.
- **A class name built at runtime (Δ-07, plan rule 9).** A lexical match cannot tell class assembly
  from string handling (158 `.replace(` calls in GlobalVision), and no ban covers it yet.
- **`shadow-[var(...)]` (Δ-13).** Only a Tailwind 3 bug. Tailwind 4.1.13 compiles it as a real
  `box-shadow`, so in GlobalVision every hit would be false.
- **R2 to R6 below.** Seed specifications, not in the plan's list. R4 (ban 18) is the cheapest. R7 ships as `press-missing`.
- **Bans 29, 31 and 32** (containment, a stretched card, a `flex-1` scroll root). Each needs judgement: `h-full` on a card is right when a row aligns with `mt-auto`, and 9 GlobalVision cards survived its sweep that way. `tests/e2e/layout-audit.spec.ts` measures ban 31 on the reference screens instead, with the toolbar edge and phone overflow, and a consumer can port it.

---

## Seed specifications

Carried from `ENFORCEMENT.md`. R1 ships as `raw-motion`, without `transition-all`, which no ban names.

### R1 - `raw-motion-value` (lexical, zero ambiguity)

**Flags:** a hardcoded duration or easing in application code - `duration-<number>`, `ease-in`/`ease-out`/`ease-in-out`, `ease-[cubic-bezier(...)]`, `transition-all`, or a `transitionDuration`/`transitionTimingFunction` string literal.

**Requires:** `duration-[var(--motion-duration-*)]`, `ease-[var(--motion-easing-*)]`, or the token in a style object.

`transition-all` is included deliberately: it animates every animatable property including layout ones, which is D2 waiting to happen. Name the properties.

**Cost:** a regex. **False positives:** none.

### R2 - `internal-raw-anchor` (lexical + AST)

**Flags:** `<a href="/...">` or `<a href={someInternalPath}>` in application code.

**Requires:** the framework's `Link` component. Suppressible only for genuinely external URLs, with a reason.

**Why it matters more than it looks:** this single pattern converts every client transition into a full document reload, which disables every other feedback mechanism downstream. It is the highest-severity item on this list.

### R3 - `route-without-loading` (file existence, fail-closed manifest)

**Flags:** a `page.tsx` route segment with no sibling `loading.tsx` and no registered exemption.

**Manifest:** `interaction-surfaces.json` (or equivalent) lists routes explicitly exempted, each with a reason - "renders no server-awaited data" is the only legitimate one. A new route with no `loading.tsx` and no manifest entry **fails the gate**, exactly like a fail-closed coverage guard.

This is the pattern that makes the rule survive: it is not "remember to add a loading file", it is "the build refuses a route that has not answered the question".

**Cost:** a directory walk plus a JSON read.

### R4 - `null-suspense-fallback` (lexical)

**Flags:** `<Suspense fallback={null}>` and `fallback={undefined}`.

**Requires:** a real fallback, or removal of the boundary.

### R5 - `layout-animating-transition` (lexical)

**Flags:** `transition-[...]` / `transition-property` naming `width`, `height`, `top`, `left`, `right`, `bottom`, `margin`, or `padding`.

**Requires:** `transform`/`opacity`, or a `design-ok` reason where the platform genuinely requires it.

### R6 - `async-control-without-pending` (AST, scoped to the primitive)

**Flags:** a `<Button>` (or the project's equivalent primary control) whose `onClick`/`onSubmit` prop is an `async` arrow function or a function body containing `await` / `.then(`, and which passes none of `pending`, `loading`, `disabled`, or `aria-busy`.

**Scoping this to the known primitive by name is what keeps it accurate.** A general "any element with an async handler" rule produces too many false positives on wrappers and custom components, gets suppressed everywhere, and dies. Start with the one control that carries most of the traffic.

**Prerequisite:** the primitive must actually *have* a `pending` prop. Ship that first (see [`motion-contract.md`](motion-contract.md) §3) or the rule has no fix to point at.

### R7 - `press-feedback-required` (component-library scope only)

**Flags:** a file in the shared UI primitive directory that renders an interactive element (`<button>`, `role="button"`, a Radix `Trigger`/`Item`) and contains no `active:` treatment and no documented exemption.

**Scope this to the primitive library, not to application code.** Application code should get its press feedback by using the primitives; linting every call site is noise.
