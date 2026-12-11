# Component inventory

ECH-527, components phase. Written 2026-12-11 on branch `feat/ops-reskin-proposals` (HEAD
`06050cd`), one commit past release v3.9.0. Research, not a decision: nothing here is approved or
released.

What it is: a map of everything the design system ships today, component by component, judged
against the owner's pick for the operations profile: **B. Clear Ledger with A. Quiet Canvas's
cards** (white page, light dividers, 32px controls on a mouse and 44 on touch, Geist with tabular
figures, 6px corners, density compact 36 / default 44 / comfortable 48 / floor 56, and cards with
no border and no header band, one tone step off what they sit on).

Sources are files in this repository unless a line says otherwise. Paths are relative to the
repository root. An overlay for the pick is being drafted by another agent at
`proposals/b2-ledger-quiet-cards/tokens.css`; it is read here only where it shows what the cards
need.

## The five findings that matter most

1. **Card is the biggest gap for the target look.** Today `Card` draws a 1px `--border`, a
   `--shadow-2`, and `--radius-lg`, and nothing inside it changes the interaction ladder. A's card
   (no border, one tone step off the page) needs a card border token and a card-scoped surface: the
   draft B2 overlay has to remap six tokens (`--card`, `--secondary`, `--muted`,
   `--interactive-hover`, `--interactive-pressed`, `--muted-foreground`) through
   `[data-slot="card"]` selectors because the component offers no hook.
2. **The operations screens the owner liked are built from page-local parts, not registry
   components.** The showcase ops pages build navigation three times, a due date three times (the
   queue marks a late job "Overdue" in the warning tone, the table marks it "Late" in the danger
   tone), a status dot twice, a hand-built menu, an undo toast, a keyboard hint, a side peek, a sort
   header and group rows. GlobalVision carries 28 files in `components/ui` whose names match no
   registry item (dropdown menu, popover, command, toggle group, toast, alert dialog and more). The
   registry has no menu, popover, command palette, toast, nav item, segmented control, kbd or peek.
3. **Most of the geometry the target changes is still literal.** The token hooks added on this
   branch reach heights and padding, but not: the focus offset (`outline-offset-2` in 9 files),
   field block padding (`py-2`), the one `--radius` shared by controls, nav items and chips, the
   one `--radius-lg` shared by cards and dialogs, badge shape and weight, or row dividers. Seven
   published hooks (`--focus-ring-offset`, `--focus-ring-width`, `--border-width`,
   `--nav-item-height`, `--peek-width`, `--content-max`, `--text-xs-leading`) have no reader in the
   registry or the static twin. 20 of 36 components mark no `data-slot`, Dialog, Sheet, Select,
   Tooltip and Pressable among them, and neither does the table's scroll container.
4. **Shipped code breaks a few written rules.** Checkbox draws its box in `--border`, 1.58:1 on white
   today, under the 3:1 boundary floor (B's README). `TableRow`'s selected state is a background
   alone, where DESIGN.md "Interaction states" asks for more than a colour shift. Tabs, SelectItem
   and FieldLabel show disabled by opacity alone, which the same section calls incomplete. Checkbox
   draws the same check for checked and indeterminate. `Avatar` does not forward a ref.
5. **Docs and twins drift.** The static `ud-badge` has the neutral tone only, and `ud-btn` has no
   destructive, link or compact class. The static twin reads `--radius-pill` and `--fw-semibold`
   where the React Badge uses `rounded-full` and `font-semibold` literals, so a token overlay moves
   one and not the other. The showcase's "Every shipped component" section omits 9 items, and its
   Login, Dashboard and Analytics pages still render showcase-only Button, Card and Badge
   (`showcase/src/components/`, styled by `ud-button` rules in `showcase/src/index.css`). README and
   DESIGN.md item lists omit `lockup` (README also omits `avatar` and `task-check`). The browser
   axe and overflow matrix covers four showcase pages; the ops and task pages, where the target is
   being judged, have no browser test.

## Legend for the table

**Kind.** `primitive` is a base control or surface (`registry:ui`). `pattern` composes primitives or
solves one job (`registry:component`). `shell` is a page shell. `motion` is a motion primitive.
`scenario` renders only inside a ratified scenario. `bundle` is an install set.

**Tokens.** Names are written without the leading `--`. Shorthands:

- `ia` = `interactive-hover`, `-pressed`, `-selected`, `-selected-foreground`, `-selected-border`,
  `-focus`, `-disabled`, `-disabled-foreground` (only the ones a component reads are listed).
- `tone7` = `tone-{neutral, info, success, warning, danger, progress, brand}-*`.
- `motion` = `motion-duration-instant` and `motion-easing-standard`; `press` = `motion-press-scale`,
  `press-subtle` = `motion-press-scale-subtle`.
- `hook:` marks a token hook added on this branch (ECH-527, `tokens/udesign.tokens.json` group
  `hook`, unreleased). Every hook read carries today's value as its fallback.

**Tests.**

| Code | File | What it is |
|---|---|---|
| U | `tests/components/registry-components.test.tsx` | Vitest and jsdom, axe where noted |
| O | `tests/components/<name>.test.tsx` | The component's own Vitest file (choice-group, gallery, task-check) |
| X | `tests/components/examples.test.tsx` | The reference screens in `examples/` |
| R | `scripts/test-registry.mjs` | Source assertions on the registry files and `public/r/` freshness |
| M | `tests/motion-adoption.test.mjs` | Every registry file: no raw duration, a press on anything clickable, focus-visible only |
| C | `tests/component-css.test.mjs` | The static twin in `css/components.css` |
| I | `scripts/test-registry-install.mjs` | shadcn 3.5 clean install of `core` plus `alert`, `icon-button`, `metric-card` |
| E | `tests/e2e/components.spec.ts` | Playwright, component behaviour in a browser |
| S | `tests/e2e/showcase.spec.ts` | Playwright: axe and no overflow on 4 pages x 4 combinations x 3 widths, plus targeted checks |
| L | `tests/e2e/layout-audit.spec.ts` | Playwright layout audit of shells and reference screens |
| K | `tests/contrast.test.mjs` | Token pairs a component relies on (focus, ladder, invalid border) |

M covers every item and is not repeated in each row. S's matrix covers every component rendered
on the System page (`KitchenSink.tsx`).

## The 37 items

| # | Item | Kind | Wraps | Variants, sizes and props | Tokens and hooks | data-slot | Tests | Static twin (`css/components.css`) |
|---|---|---|---|---|---|---|---|---|
| 1 | `button` | primitive | `<button>`; Radix Slot for `asChild`; `Spinner` | `variant`: `default` (the accent), `secondary`, `outline`, `ghost`, `destructive`, `link`. `size`: `compact`, `default`, `icon`. `pending`, `asChild`. Exports `buttonVariants`, `buttonSizes` | primary, primary-foreground, primary-hover, secondary, secondary-foreground, destructive, destructive-foreground, background, foreground, border, radius; ia hover, pressed, focus, disabled; motion, press. hook: control-height, control-height-compact, touch-target-min, control-padding-x, control-padding-x-compact, text-sm, text-sm-leading | `button` | U (pending: busy, width, name, no click), R, I, S (pending name), K | `ud-btn`, `ud-btn-primary`, `-secondary`, `-outline`, `-ghost`. No destructive, link, compact or pending |
| 2 | `badge` | primitive | `<span>`; Radix Slot | `tone`: neutral, info, success, warning, danger, progress, brand. `variant`: `subtle`, `solid`, `outline`. `wrap`, `asChild`. Exports `toneClasses`, type `UDesignTone` | tone7 border, surface, foreground, solid, solid-foreground; font-numeric-variant. Literals: `rounded-full`, `font-semibold`, `min-h-6`. hook: text-xs | `badge` | U (wrap), R, S (wrap in a card) | `ud-badge`, neutral tone only |
| 3 | `alert` | primitive | `<div>` | `tone` (7). `live`: `true` or `"polite"` (role status), `"assertive"` (role alert). `AlertTitle`, `AlertDescription` | tone7 border, surface, foreground; radius-lg. hook: text-sm | `alert` (root only) | U (live roles) | None: "no generator wrote one" |
| 4 | `card` | primitive | `<div>` | No variants. `CardHeader`, `CardTitle` (`as`: h2, h3, h4; h3 default), `CardDescription`, `CardContent`, `CardFooter` | card, card-foreground, border, radius-lg, shadow-2, font-display, text-h3, muted-foreground, surface-padding (24px fallback). hook: text-sm | `card`, `card-header`, `card-title`, `card-content`, `card-footer` (not the description) | U (title level), R (padding, shadow, slots) | `ud-card` |
| 5 | `input` | primitive | `<input>` | HTML props only | input, background, foreground, radius, muted-foreground; ia focus, disabled; tone-danger-foreground (invalid). Literal `py-2`. hook: control-height, touch-target-min, field-padding-x, text-sm | `input` | U (invalid), R, K (invalid border) | `ud-input` |
| 6 | `textarea` | primitive | `<textarea>` | HTML props only; `min-h-24` | As Input, without the height. hook: field-padding-x, text-sm | none | U (invalid), R, K | `ud-input` (shared with input) |
| 7 | `select` | primitive | `@radix-ui/react-select`; lucide icons | `Select`, `SelectGroup`, `SelectValue`, `SelectTrigger`, `SelectContent` (`position`, default `popper`), `SelectLabel`, `SelectItem`, `SelectSeparator`, `SelectScrollUpButton`, `SelectScrollDownButton` | input, background, foreground, popover, popover-foreground, border, radius, radius-sm, shadow-3; ia hover, pressed, selected, selected-foreground, focus, disabled; tone-danger-foreground; motion, press. hook: control-height, touch-target-min, field-padding-x, text-sm | none | U (invalid), R (44px scroll buttons), S (open list axe, body restyle), K | None: "Radix behaviour, and a native `<select>` is ban 9" |
| 8 | `native-select` | primitive | Native `<select>` in a wrapper `<div>`; lucide chevron | HTML props minus `multiple` and `size`. `className` and `style` land on the wrapper, the ref on the select | As SelectTrigger, plus popover and popover-foreground for options. hook: control-height, touch-target-min, field-padding-x, text-sm | `native-select` (wrapper) | U (ref, className, parity with SelectTrigger, invalid, axe), R, S (body untouched) | None: "no static page has needed a select yet" (FUTURE-WORK.md) |
| 9 | `choice-group` | primitive | Plain buttons as `role="radio"` in a `role="radiogroup"`; container queries in `css/registry.css` | `variant`: `button`, `swatch`, `rows`. `choices` [{`value`, `label`, `disabled`, `swatch`, `detail`}], `value`, `defaultValue`, `onValueChange`, `note`, `unavailableLabel`, `disabled`, `name`. Exports `choiceColumns`, `CHOICE_RANGES` | border-strong, card, card-foreground, muted-foreground, font-numeric, font-numeric-variant, radius; ia hover, pressed, selected, selected-border, selected-foreground, focus, disabled; motion, press, press-subtle. hook: control-height, touch-target-min, text-sm. Writes `--choice-columns-N`, `--choice-intrinsic`, `--choice-swatch` | `choice-group`, `choice-group-items`, `choice-group-note`, `choice-label`, `choice-detail` | O (axe), E (columns at widths, rows, held state, in a dialog), R | None: "needs script for roving focus, the arrow keys and the column count" |
| 10 | `checkbox` | primitive | `@radix-ui/react-checkbox`; lucide Check | Radix props only | background, border (the box), primary, primary-foreground, primary-hover, radius, radius-sm; ia pressed, focus, disabled; motion, press. hook: touch-target-min | none | U (keyboard, axe), R (44px root), I | None: "Radix behaviour, and a native checkbox is ban 9" |
| 11 | `switch` | primitive | `@radix-ui/react-switch` | Radix props only | muted, muted-foreground, primary, primary-hover, background, border, shadow-1; ia pressed, focus, disabled; motion, motion-duration-fast, press. hook: touch-target-min | none | U (keyboard, axe), R (44px), K (track boundary 3:1) | None: "Radix behaviour; no generator wrote one" |
| 12 | `slider` | primitive | `@radix-ui/react-slider` | Radix props; one thumb per value | primary, background, border, shadow-1; ia pressed, focus, disabled; motion, press. hook: touch-target-min | none | U (44px thumb, keyboard), R | None: "Radix behaviour, and a native range is ban 9" |
| 13 | `field` | primitive | `<div>`, `<label>`, `<p>` | `Field`, `FieldLabel`, `FieldDescription`, `FieldError` (`role="alert"` by default) | muted-foreground, tone-danger-foreground. hook: text-sm, text-sm-leading | none | None direct; S (rendered on System) | None: "no generator wrote a label, hint and error group; `.ud-label` covers the label" |
| 14 | `description-list` | primitive | `<dl>`, `<dt>`, `<dd>` | `DescriptionList`, `DescriptionTerm`, `DescriptionDetails`; a pair may sit in a `<div>` | muted-foreground. Gaps on the spacing roles (`gap-x-4 gap-y-3`), `max-w-[72ch]` | `description-list` | U (pairs, axe), E (phone) | `ud-description-list` |
| 15 | `dialog` | primitive | `@radix-ui/react-dialog`; lucide X | `Dialog`, `DialogTrigger`, `DialogPortal`, `DialogClose`, `DialogOverlay`, `DialogContent` (`closeLabel`, `closeDisabled`, `hideClose`), `DialogHeader`, `DialogFooter`, `DialogTitle`, `DialogDescription` | backdrop, surface-raised, surface-raised-foreground, border, radius-lg, shadow-3, content-gutter-mobile, dialog-inline-size-mobile, dialog-block-size-max, font-display, text-h3, muted-foreground, foreground, radius, surface-padding; ia hover, pressed, focus, disabled; motion, press. hook: touch-target-min, text-sm | none | U (p-0, close held, hidden, title room), R, S (held close, Escape), E (choice group inside) | None: "needs script for focus trap and dismissal" |
| 16 | `sheet` | primitive | `@radix-ui/react-dialog`; lucide X | As Dialog, plus `side`: `top`, `right` (default), `bottom`, `left` | As Dialog, plus safe-area-bottom; no radius | none | U (p-0, close), R, S (open sheet axe), L (phone nav in a sheet) | None: "needs script for focus trap and dismissal" |
| 17 | `tooltip` | primitive | `@radix-ui/react-tooltip` | `TooltipProvider`, `Tooltip`, `TooltipTrigger`, `TooltipContent` (`sideOffset` 6) | border, popover, popover-foreground, radius, shadow-3. hook: text-sm | none | U (opens on keyboard focus), R | None: "needs script for positioning" |
| 18 | `tabs` | primitive | `@radix-ui/react-tabs` | `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`. One look: a filled segmented list | muted, muted-foreground, radius, radius-sm; ia pressed, selected, selected-border, selected-foreground, focus; motion, press. hook: touch-target-min, text-sm | none | U (keyboard, axe), R (44px triggers) | None: "needs script for roving focus" |
| 19 | `table` | primitive | `<table>` in a focusable `role="region"` scroll `<div>` | `Table` (`scrollLabel`), `TableHeader`, `TableBody`, `TableFooter`, `TableRow` (no press by rule), `TableHead` and `TableCell` (`numeric`), `TableCaption` | border, muted, muted-foreground, font-numeric, font-numeric-variant, surface-padding; ia hover, selected; motion. hook: row-height, cell-padding-x, cell-padding-y, touch-target-min, text-sm | `table`, `table-header`, `table-body`, `table-row`, `table-head`, `table-cell` (not the scroll container, footer or caption) | U (region name, slots, numeric), R (border role, hooks) | `ud-table`, `ud-table-scroll`, `ud-table-numeric` |
| 20 | `icon-button` | pattern | `Button` with `size="icon"` | `icon`, `label` (required, becomes `aria-label`); every Button prop but `size` and `children` | Button's. hook: touch-target-min | `button` (from Button) | U (name, 44px, axe), R, I | None: "a `.ud-btn` with an `aria-label` covers it" |
| 21 | `gallery` | pattern | Swiper 14.3.0 (Navigation, Pagination, A11y); behaviour in `gallery-core.ts`, shared with `dist/ud-gallery.js` | `photos` [{`src`, `srcSet`, `alt`, `thumb`, `label`, `fit`, `focus`}], `start`, `sizes`, `priority`, `messages`, `onShow` | Wears the static skin `ud-gallery` (motion-duration-standard, on-dark-photo, on-light-photo, backdrop and more, in `css/components.css`) | `gallery` | O (copies, alt, keys, tone, whole photo), E (both builds: keys, modal, Page Down, skin, no shift, cover, tone, whole), R | `ud-gallery`, `-main`, `-thumbs`, `-thumb`, `-whole`, `-view`, `-view-close`, plus `dist/ud-gallery.js` |
| 22 | `progress-ring` | motion | SVG | `completed`, `total`, `label` (required), `size` (px number, 40 default) | surface-sunken, tone-progress-solid, foreground, font-numeric, font-numeric-variant, motion-duration-fast | none | U (readout, total 0), R | None: "motion primitive, renders computed values" |
| 23 | `rolling-consistency-chip` | motion | `Badge` (neutral, fixed) | `count`, `window`, `label` | Badge's | `badge` | U (tone stable) | None: "motion primitive over Badge" |
| 24 | `moment` | motion | `<span>` wrapper | `intensity`: 1 or 2. `active`, `children` | moment-intensity-1-scale, moment-intensity-2-scale (only under `data-game="on"`), motion-duration-fast, motion-duration-emphasis, motion-easing-fast, motion-easing-emphasis | `moment` | U (inline, inert before active), S (inert without data-game, reduced motion) | None: "gamification, gated behind data-game" |
| 25 | `status-badge` | pattern | `Badge` | `tone` (required), `icon`, `busy`; Badge's other props | Badge's, plus motion-loop-spin | `badge` | U (busy, axe), R | None: "`.ud-badge` covers the labels generators wrote" |
| 26 | `avatar` | pattern | `<span>`; plain function, no ref | `name` (required), `size`: `md` (32px), `lg` (40px), `className` | tone-brand-surface, tone-brand-border, tone-brand-foreground. hook: text-sm | none | U (initial, hidden, sizes, empty name), R, C | `ud-avatar`, `ud-avatar-lg` |
| 27 | `task-check` | scenario (D-65) | `@radix-ui/react-checkbox` | `checked`, `onCheckedChange`, `hue`: `day`, `business`, `ideas`, `dev`; `aria-label` required | task-cat-day, -business, -ideas, -dev, task-cat-on, task-box, task-hit, task-row-height, task-radius, task-hold; ia pressed, focus, disabled; motion, press | none (`data-hue`) | O, X, R | None: "scenario-only (D-65), no static use" |
| 28 | `metric-card` | pattern | `Card`, `CardHeader`, `CardContent` | `label`, `value`, `detail`, `tone`: `positive`, `negative`, `neutral` | metric-{positive, negative, neutral}-{border, surface, foreground}, font-numeric, font-numeric-variant; Card's. Literal `text-2xl`. hook: text-sm | Card's | R (numeric, props), I, S (System) | None: "no generator wrote one" |
| 29 | `empty-state` | pattern | `<div>` with an `<h3>` | `title` (required), `description`, `icon`, `action` | border (dashed), surface-sunken, surface-sunken-foreground, radius-lg, font-display, muted-foreground, tone-neutral-surface, tone-neutral-foreground. Literals `min-h-48`, `p-6`, `text-base`. hook: touch-target-min, text-sm | none | S (System) | `ud-empty-state` |
| 30 | `responsive-collection` | pattern | Two `<div>`s, one hidden by breakpoint | `desktop`, `mobile` (both rendered, `md` switches) | none | none | U (both slots), R | None: "a show/hide wrapper with no surface of its own" |
| 31 | `spinner` | primitive | `<span>` ring | `size`: `sm`, `default`. `label` (makes it `role="status"`) | motion-loop-spin | none | R (stops under reduced motion); via Button's pending tests | None: "a static page has nothing in flight" |
| 32 | `skeleton` | primitive | `<div>`; Radix Slot for `asChild` | `asChild` (D-58) | muted, radius, motion-duration-ambient | none | U (span inside a button), R | None: "a static page has nothing loading" |
| 33 | `pressable` | primitive | `<button>`; Radix Slot for `asChild` | `asChild`; Button HTML props | ia hover, pressed, focus, disabled; motion, press-subtle. hook: touch-target-min | none | U (with Skeleton), R | `ud-pressable` |
| 34 | `lockup` | pattern | Inline SVG of `UDesignText.svg` | `variant`: `full`, `mark`. `title` (`""` hides it) | None: the tile's hex is the logo's own (D-62); the name is `currentColor` | none | U (name, hidden, mark), R, L | `ud-lockup` |
| 35 | `page-canvas` | shell (presentation) | `<div>`, `<section>`, `<header>`, `<footer>` | `PageCanvas`; `PageSection` (`variant`: `canvas`, `band`; `compact`: `top`, `bottom`, `both`); `PageHeader` (`action`); `ContactFooter` (`address`, `phone`, `email`) | background, foreground, card, border, content-gutter-mobile, space-4, space-6, space-8, radius-sm, touch-target-min; ia pressed, focus; motion | none (`data-band` on a band) | U (column, compact edges, header row, footer, band rule), L (header row, footer rule, compact edges, title size), E | `ud-page-canvas`, `ud-page-section`, `-band`, `-compact-top`, `-compact-bottom`, `ud-page-header`, `ud-contact-footer` |
| 36 | `app-shell` | shell (operations) | `<div>`, `<aside>`, `<header>`, `<main>`, `<section>` | `AppShell`, `AppShellSidebar`, `AppShellToolbar`, `AppShellPanes`, `AppShellPane`. No props of their own | background, foreground, card, border, sidebar, sidebar-foreground, sidebar-border, font-numeric-variant. hook: sidebar-width, sidebar-border-width, toolbar-height, toolbar-padding-x, shell-inset, shell-radius, shell-panel (the last three from md only), control-height, control-height-compact | `app-shell`, `app-shell-sidebar`, `app-shell-toolbar`, `app-shell-panes`, `app-shell-pane` | U (viewport, rows, slots and hooks, phone scroll, axe), R, L (phone nav sheet, short page, desktop mouse) | `ud-app-shell`, `-sidebar`, `-toolbar`, `-panes`, `-pane`, `-menu` |
| 37 | `core` | bundle | 30 source files | Everything above except `gallery`, `progress-ring`, `rolling-consistency-chip`, `moment`, `avatar`, `task-check` | n/a | n/a | R (30 files), I | None: "a bundle, not a component" |

Counts: 23 `registry:ui`, 13 `registry:component`, 1 `registry:item`. 14 items have a static twin,
22 skip it with a reason, and `core` is a bundle. 16 components mark at least one `data-slot`
(four of them only through the Button, Badge or Card they wrap); 20 mark none.

## What is weak or missing, per component

Judged against the target look. Each item from the proposals' "Needs a component change" sections
sits under the component it belongs to: `[B4]` is item 4 of `proposals/b-clear-ledger/README.md`,
`[A3]` item 3 of `proposals/a-quiet-canvas/README.md`. `[inv]` is found by this inventory. The
target keeps A's cards, so B's labelled box header (its `--box-header-fill`, "Becomes a token at
release" table) is not wanted and is not listed as a gap.

### Primitives

- **Button.** [B9] No `size="large"`: 40px exists only inside the proposals' `floor` density.
  [B3, A4] The focus offset is a literal `outline-offset-2`; an overlay reaches it only through a
  `data-slot` rule. [A2] Reads `--radius`, the same token as nav items and chips; A wants a
  `--control-radius`. [inv] Default size keeps a literal `py-2`. No slot for a keyboard shortcut,
  which the queue page draws by hand (`ShortcutHint`, `OpsQueue.tsx`).
- **Badge.** [A5] Shape is a `rounded-full` literal; A wants 6px chips. [inv] Weight is a
  `font-semibold` literal; B wants 500 (`--badge-weight` in B's "Becomes a token" table). The static
  twin reads `--radius-pill` and `--fw-semibold` instead, so an overlay changes only the static
  one. Static `ud-badge` has no tone or solid classes. No dot or icon-plus-word variant: both ops
  pages pass the same hand-made dot to StatusBadge (`JobStatus`, `StatusChip`).
- **Alert.** [B2, related] Reads `--radius-lg`, so it moves with cards. [inv] Literal `p-4`; no
  `data-slot` on title or description; no slot for an action or a dismiss.
- **Card.** The target's key component. [inv] Draws `border border-[var(--border)]` and
  `--shadow-2` with no token for the border; A's "Becomes a token" table names `--card-border` and a
  `--card-on-panel` surface role with its own hover and field tokens; the B2 draft remaps six
  tokens through `[data-slot="card"]` (finding 1). [B2] Shares `--radius-lg` with Dialog: boxes
  want 6, overlays 12. [B7] Card padding and pane padding are one token, `--surface-padding`, so a
  24px page gutter from 1280px widens every card. [B8] No `bleed` option to run edge to edge under
  544px. [inv] `CardHeader` has no action slot (title left, action right); `CardDescription` has no
  `data-slot`; `CardTitle` is `--font-display` at `--text-h3`.
- **Input.** [A3, B5] Literal `py-2`: wanted `--field-padding-y`. [A2] Shares `--radius`. [inv] No
  leading or trailing icon slot, such as a search field; GlobalVision keeps its own
  `input-group.tsx`.
- **Textarea.** [A3, B5, A2] As Input. [inv] No `data-slot`.
- **Select.** [B2] `SelectContent` reads `--radius`; B wants `--radius-overlay`. [A11] No
  `data-slot` on trigger, content or items, so the list keeps the canvas ladder. [B5]
  `SelectTrigger` keeps `py-2`. [inv] `SelectItem` shows disabled by `opacity-50` alone. No open or
  close motion: `--motion-duration-standard` is exempt in `tests/motion-adoption.test.mjs` as "not
  wired in the registry yet".
- **NativeSelect.** [A3, B5] `py-2` clipped the value at 28 to 32px until the overlays zeroed it
  through `[data-slot="native-select"] > select`. No static twin.
- **ChoiceGroup.** [B3] Literal focus offset (two places). [inv] Otherwise sound; its `rows`
  variant is the closest the registry has to an option list.
- **Checkbox.** [B1] The empty box is drawn in `--border`: 1.34:1 on white under B's divider, and
  today's 1.58:1 already fails the 3:1 boundary. It should read `--border-strong`. [B3] Literal
  focus offset. [inv] Indeterminate draws the same check icon as checked (the Radix indicator shows
  `Check` for both), so a "select all" header cannot show a partial selection. No `data-slot`.
- **Switch.** [B3] Literal focus offset. [inv] Track size literal (`w-12`, `h-6 w-11`); the thumb
  reads `--shadow-1`, which is `none` in operations.
- **Slider.** [B3] Literal focus offset. [inv] Track `h-1.5` literal.
- **Field.** [inv] No `data-slot`. Ids are wired by hand (`htmlFor`, `aria-describedby`).
  `FieldLabel` shows disabled by `opacity-60` alone. No unit test.
- **DescriptionList.** [inv] Fits the record page's details. No `data-slot` on `dt` and `dd`.
- **Dialog.** [B2] Reads `--radius-lg`; should read `--radius-overlay`. [A11] No `data-slot`.
  [A, "Amends" D-41] The close button's title room is computed from a 44px target
  (`calc(2.125rem - padding)`); A recomputes it for 32px controls. [inv] No enter or exit motion.
  No confirm or alert-dialog form; GlobalVision keeps `alert-dialog.tsx` and `confirm-dialog.tsx`.
- **Sheet.** [A11] No `data-slot`. [A, "Amends" D-41] Same close-button room. [inv] No motion. It
  is the only panel below `md`; the desktop side peek is page code (see AppShell).
- **Tooltip.** [B2] Reads `--radius`. [A11] No `data-slot`. [inv] No ops page uses it; icon buttons
  there carry an `aria-label` and no visible hint.
- **Tabs.** [B3, A4] Literal focus offset (trigger and content). [inv] One look only, a filled
  segmented list on `--muted`; no underline form for page tabs. Disabled is `opacity-50` alone.
- **Table.** [B4] The scroll container has no `data-slot`, so a standalone table cannot become a
  6px box. [A1] Row dividers have no token of their own (`border-b border-[var(--border)]`, 1px);
  wanted `--row-divider`, `--row-divider-width`. [B, "Becomes a token"] Header fill and height
  (`--table-head-fill`, `--row-height-head`) and inner cell padding (`--cell-padding-x-inner`) are
  overlay rules today. [inv] `TableRow` selected is `--interactive-selected` as a background only:
  DESIGN.md asks for a boundary, marker or text state too. No sanctioned clickable row (a
  `<tr>` takes no press by rule, and a Pressable cannot wrap one), no sort header, no group row, no
  sticky header, no selection column: `OpsTable.tsx` builds `SortHead` and `GroupToggle` itself.
  `data-density` is defined only in the proposal overlays. `TableFooter` and `TableCaption` have no
  `data-slot`.
- **Spinner.** [inv] Sound. StatusBadge draws its own copy instead of using it.
- **Skeleton.** [inv] Sound. No `data-slot`; no ops page uses it.
- **Pressable.** [A4, B3] Literal focus offset. [A6] No row radius or inset (A wants Linear's inset
  hover pill, `--row-radius`). [inv] No selected state: the queue page styles `data-selected` with
  its own `::before` bar in `ops-queue.css`. No `data-slot`, so an overlay cannot reach rows. The
  one-Tab-stop list with J and K keys is page code (`JobRow`, `OpsQueue.tsx`).

### Patterns

- **IconButton.** [B3] Inherits Button's literal offset. [inv] No built-in tooltip.
- **StatusBadge.** [A5] Inherits the pill. [inv] Busy draws its own spinner span. No dot variant
  (see Badge).
- **Avatar.** [inv] Not a `forwardRef` component, against DESIGN.md "Registry components must
  forward refs". No `data-slot`. Two sizes, 32 and 40px: a 32px avatar leaves 2px in a 36px
  compact row. Not in `core`, though both ops list pages use it.
- **MetricCard.** [inv] Fills the whole card with the metric tone's surface and border, a loud
  block next to A's quiet cards. The value is a literal `text-2xl`, not a `--text-*` role. [A13,
  B12] are showcase-only: the dashboard's own metric figures read `--font-data`.
- **EmptyState.** [inv] A dashed border on a sunken well with `--radius-lg`: the last outlined box
  in a pane once cards lose their border. Title fixed at `h3`; literals `min-h-48`, `p-6`,
  `text-base`. Used on four ops pages.
- **ResponsiveCollection.** [inv] Mounts both trees and hides one with CSS, so a list renders
  twice. Fine for short lists.
- **Gallery.** No change for the target; presentation work. The one component whose React and
  static builds share code (`gallery-core.ts`) instead of matching by hand.
- **Lockup.** [A10] Showcase only: the sidebar's lockup row sits 4px above the toolbar title when
  the shell is inset.
- **ProgressRing, RollingConsistencyChip, Moment.** No change for the target. ProgressRing's `size`
  is a pixel number, not a token. The task tool's project view builds its own `Progress` and
  GlobalVision keeps `progress.tsx`: there is no linear progress bar.

### Shells and scenario

- **AppShell.** [A7] Sets no body size: queue titles render at the browser's 16px unless the page
  sets `--text-body`. [A12] Should own the work panel's rim and clipping. [A9, B10] The sidebar does
  not collapse, resize or become an icon rail. [B6] `AppShellToolbar` forces its children to
  `--control-height-compact`; a 48px toolbar wants 32px controls through a
  `--toolbar-control-height`. [B7] Pane padding is `--surface-padding`, shared with cards. [B11] No
  NavItem: three pages build their own nav (`OpsNav`, and `Nav` in `OpsFloor.tsx` and
  `OpsTable.tsx`), and the selected item has no marker bar. [A8] The peek needs progressive
  disclosure, not just a width. [inv] No peek pane: `--peek-width`, `--content-max` and
  `--nav-item-height` are published hooks no component reads.
- **PageCanvas.** Presentation; outside the target.
- **TaskCheck.** B sets `--task-radius` to `var(--radius)`, makes 48px rows the comfortable density
  and keeps `--task-hit` at 44px so the tick column does not shift. A folds the radius in and uses
  44px rows.
- **core.** [inv] 30 files. Leaves out `avatar`, which the ops screens use.

### Not in the registry

What the target screens need and the registry does not ship. "Built in" names the page-local code.

| Missing | Built in today | Also in GlobalVision `components/ui` |
|---|---|---|
| Menu (dropdown, row actions) | `Menu` in `showcase/src/pages/task-tool/parts.tsx`, hand-built | `dropdown-menu.tsx` |
| Popover | none | `popover.tsx` |
| Command palette, combobox | none | `command.tsx`, `suggest-combobox.tsx` |
| Toast | `UndoToast` in `task-tool/parts.tsx` | `sonner.tsx` |
| Nav item and nav group | `OpsNav`, `Nav` x2 | `sidebar.tsx` |
| Side peek pane | `JobPeek` in `OpsQueue.tsx` | not checked |
| Segmented control or toggle group | `ScopeSwitch` in `TodayView.tsx`, `ViewControls` in `OpsTable.tsx` | `toggle.tsx`, `toggle-group.tsx` |
| Keyboard key (`kbd`) | `ShortcutHint` with `.oq-kbd` | not checked |
| Due date and overdue mark | `DueDate`, `Due`, `DueMark` (three, and they disagree: warning "Overdue" vs danger "Late") | not checked |
| Person (avatar plus name) | `Person` in `OpsQueue.tsx` | not checked |
| Activity thread, file list | `ActivityThread`, `FileList` in `OpsRecord.tsx` | `attachment.tsx`, `bubble.tsx` |
| Sort header, group row, selection column | `SortHead`, `GroupToggle` in `OpsTable.tsx` | not checked |
| Linear progress bar | `Progress` in `ProjectsView.tsx` | `progress.tsx` |
| Disclosure (accordion, collapsible) | none | `accordion.tsx`, `collapsible.tsx` |
| Separator, scroll area, breadcrumb | none | `separator.tsx`, `scroll-area.tsx`, `breadcrumb.tsx` |
| Date and time pickers | none | `calendar.tsx`, `date-picker.tsx`, `time-picker.tsx` |

GlobalVision's column lists file names only; their contents were not read. Its 28 files whose names
match no registry item: accordion, alert-dialog, attachment, breadcrumb, bubble, calendar, chart,
collapsible, command, committed-input, committed-input-state, confirm-dialog, date-picker,
dropdown-menu, input-group, input-otp, label, minimal-tiptap-editor, popover, progress, scroll-area,
separator, sidebar, sonner, suggest-combobox, time-picker, toggle, toggle-group. Boutique's 32 copies
all match registry items.

## How components ship

Short answer to "is it still shadcn": yes. The React components are a shadcn registry: their source
is copied into each app, which then owns it. Two other paths carry the same design to places
without React: a tokens stylesheet, and for UDesign Pages a static copy of that stylesheet with
plain CSS component classes and the photo gallery (the carousel) as a plain script.

### The three paths

1. **Registry (React apps).** `registry.json` lists 37 items whose source lives in
   `registry/new-york/ui/`. `npm run build:registry` (shadcn build) writes one JSON file per item to
   `public/r/`. An app adds the namespace once in `components.json`, pinned to a release tag:
   `"@udesign": "https://raw.githubusercontent.com/7KMANN/udesign-design-system/v3.9.0/public/r/{name}.json"`,
   then runs `npx shadcn@latest add @udesign/core` or `@udesign/<item>`. shadcn copies the `.tsx`
   files into the app's `components/ui/` and installs their npm dependencies (Radix packages,
   lucide-react, swiper for the gallery). An item that uses another names it as `@udesign/<name>`, so
   both come from the same tag. After install the code is the app's: an upgrade is a re-add and a
   merge, by hand (DESIGN.md "Known limits").
2. **Tokens package (every app).** `npm run build` compiles `tokens/udesign.tokens.json` and
   `tokens/functional.tokens.json` with Style Dictionary into `dist/tokens.css` (both profiles) and
   `dist/tokens-functional.css` (operations only), and appends `css/registry.css` (what the React
   components need from CSS: the scroll-lock property, ChoiceGroup's container queries) and
   `css/components.css` (the static classes). An app depends on the repository at a tag
   (`"udesign-design-system": "github:7KMANN/udesign-design-system#v3.9.0"`), imports
   `dist/tokens.css` once, and pins `data-design` and `data-theme` on `<html>`. The registry
   components read only these variables, so tokens and components must come from the same tag.
3. **Static twin plus gallery (UDesign Pages and other pages without a build).** The same
   `dist/tokens.css` carries `ud-*` classes (`ud-btn`, `ud-card`, `ud-app-shell`, `ud-gallery` and
   the rest, 14 items mirrored). A page copies the file byte for byte and asserts the copy matches
   (UDesign Pages' `tools/sync-canon.mjs`, per README). For photos it also links Swiper 14.3.0 and
   `dist/ud-gallery.js`, built by `scripts/build-gallery.mjs` from `js/ud-gallery.ts` and the
   registry's own `gallery-core.ts`, so the static carousel and the React `Gallery` run one
   behaviour and wear one skin. Components that need script (dialog, tabs, select and others) have
   no static class; `tests/component-css.test.mjs` holds the reason for each.

A fourth, separate path: the print kit (`print/udprint`, Python) is copied to `dist/print/udprint`
by `npm run build` and vendored by a skill at a tag. See "Print kit" below.

```text
  SOURCE (one tag)                 BUILD                           DELIVERY                CONSUMER, pin today
  ----------------                 -----                           --------                -------------------
  tokens/*.tokens.json --+
  css/registry.css     --+--> npm run build ---> dist/tokens.css ---+--> (2) Git dependency --> GlobalVision v3.8.0
  css/components.css   --+                       dist/tokens-       |       "#vX.Y.Z"           Boutique v3.7.1
                                                 functional.css     |
                                                                    +--> (3) byte copy -------> UDesign Pages v3.6.0
  js/ud-gallery.ts     --+--> npm run build ---> dist/ud-gallery.js -+                          Shop Floor (inlined v3.9.0)
  gallery-core.ts      --+
         ^ shared with the React Gallery
  registry/new-york/ui ---> npm run build:registry -> public/r/*.json -> (1) shadcn add -----> GlobalVision, Boutique
                                                                        @udesign/<item>        (copied to components/ui)
  print/udprint        ---> npm run build ---> dist/print/udprint ----> (4) vendored -------> UDesign skills (PDFs)
```

### Who uses which

| Consumer | Stack | Paths | Pin | Note |
|---|---|---|---|---|
| GlobalVision | Next 16, React 19, Tailwind 4 | 1 and 2 | v3.8.0 in `package.json` and `components.json` | 55 files in `components/ui`, 28 of its own (above) |
| Boutique (organizer, staff, participant) | Vite, React 19, Tailwind 4 | 1 and 2 | v3.7.1 | 32 registry copies |
| UDesign Pages (catalogues, admin console, Selection runner) | Static HTML, Python generators | 3 | copy of v3.6.0 | Some older pages still link a v1.5 stylesheet |
| Shop Floor | One Claude artifact | 2, inlined | v3.9.0 | Set to `presentation`, an operations screen by the profile question |

Source: `docs/research/2026-12-ops-reskin/consumers.md` (pins and sizes), plus the two
`components.json` files read for this inventory.

### How a release flows

1. A change to a token, variant, scenario or rule starts as a showcase page, is shown to Kaleb in
   both themes and at 375px, and is recorded as `APPROVED D-nn` in `docs/v2/DECISIONS.md` only
   after he approves it in the browser (AGENTS.md).
2. `npm run release -- <patch|minor|major> "what changed and why"` (`scripts/release.mjs`):
   - checks that the current version's tag is an ancestor of HEAD with a matching `package.json`,
     and that the next tag is not on origin;
   - deletes `dist/`, `public/r/` and `dist-showcase/` and runs `npm run validate` from clean:
     build, `lint-design`, `build:registry`, the contract tests, the registry type check, the
     component tests, the shadcn clean install, the showcase build and Playwright. On failure it
     restores the generated folders and stops;
   - bumps `package.json` and the lock file, pins every README URL to the new tag, copies
     `dist/tokens.css` and `dist/tokens-functional.css` to `history/vX.Y.Z/`, prepends the
     `CHANGELOG.md` entry, and rewrites `showcase/public/versions.js` (the showcase's release
     picker).
3. A person tags and pushes: `git tag vX.Y.Z`, `git push origin master --tags`. The tag is what
   every consumer pins: the Git dependency, the registry URL, the byte copy.

`history/` keeps the token stylesheets only. An older release's registry JSON is reached through
its tag URL. `dist/` and `public/r/` are never edited by hand; the registry test fails on stale
`public/r/` output.

### What the checker enforces

`udesign-check` (`bin/udesign-check.mjs`, rules in `bin/rules.mjs`, spec in
`docs/checker-rules.md`) runs in a consumer: `npx udesign-check <paths>` where the package is
installed, `npx --yes github:7KMANN/udesign-design-system#<tag> <paths>` where it is not. It reads
`.html`, `.css`, `.js`, `.jsx`, `.ts`, `.tsx`, `.mjs` and `.cjs`, skips build output and tests,
prints one line per finding with its citation, and exits 1 if there is any. `design-ok: <reason>` on
or above a line suppresses it. Its 12 rules are lexical and never need judgement:

| Rule | Cites | Catches |
|---|---|---|
| `accent-repeated` | ban 26 | More than one `ud-btn-primary` in a repeated block; an accent Button inside `.map()` |
| `div-onclick` | AGENTS.md rule 2 | A `<div>` with `onClick` (use Pressable) |
| `raw-motion` | ban 19 | Literal durations, delays and easings |
| `ud-primitive` | ban 1 | `var(--ud-*)` in consumer code |
| `em-dash` | ban 14 | Em dashes in markup and strings |
| `accent-colour-name` | AGENTS.md rule 5 | Names such as `gold` for the accent |
| `profile-pin` | AGENTS.md rule 6 | `data-design` off `<html>`, set at runtime, or the removed `brand` and `functional` |
| `shell` | ban 27 | An operations page without `AppShell` or `ud-app-shell`, or presentation with one |
| `fill-as-text` | ban 28 | A fill role used as text colour, with the replacement named |
| `toolbar-wrap` | ban 30 | `flex-wrap` on `AppShellToolbar` from `md` up |
| `press-missing` | ban 16 | A primitive in `components/ui` that renders something clickable with no `:active` |
| `spacing-role` | ban 33 | Gaps and margins off the spacing roles, from 8px up |

The rest of the bans are audited by reading (`docs/checker-rules.md`). Inside this repository the
tests hold the registry to more than the checker does (table "Tests" above);
`scripts/lint-design.mjs` validates `DESIGN.md` itself and is not shipped.

## Reference screens (`examples/`)

Four files a builder copies from, one per profile, one static page and one per ratified scenario:
`operations-queue.tsx` (a production queue in `AppShell`: sidebar, toolbar filter, metric cards, a
table, the phone nav in a Sheet), `presentation-order.tsx` (a client's order in `PageCanvas` with
`PageHeader` and `ContactFooter`), `static-catalog.html` (a catalogue from `ud-*` classes only, no
script) and `task-tool-today.tsx` (the D-65 task list with `TaskCheck`). Each restraint rule is a
comment on the control it governs, and each holds placeholder data only. They ship in the npm
package (`package.json` `files`), are type-checked and tested (X; `layout-audit.spec.ts` renders
them through `showcase/src/examples-main.tsx`), and `scripts/test-registry.mjs` requires
`"use client"` on any that hold state. None of them shows the target look: under today's tokens
the queue example renders bordered cards and mono figures.

## Showcase pages as documentation

`npm run dev` serves the showcase (`showcase/src/App.tsx`) with controls for profile, theme, page,
viewport, view (inline, frame, compare), a release picker from `history/`, and a proposal overlay
from `proposals/index.json`. Its pages: System (`KitchenSink.tsx`, the tone, surface, entity, motion
and state matrix plus a registry section titled "Every shipped component"), Form and focus
(`Login.tsx`), Metrics and collection (`Dashboard.tsx`), Charts and entities (`Analytics.tsx`), Task
tool (`TaskTool.tsx` and `task-tool/`), Print (`Print.tsx`, rendered PDFs from the kit), and four
operations proposal pages built for ECH-527 from registry components (`ops/OpsQueue.tsx`,
`OpsRecord.tsx`, `OpsTable.tsx`, `OpsFloor.tsx`). `fixtures-main.tsx` serves test fixtures (gallery,
choice group, page canvas). Weak points as documentation: the "Every shipped component" section
does not render `lockup`, `avatar`, `task-check`, `description-list`, `pressable`, `skeleton`,
`page-canvas`, `app-shell`, or `spinner` on its own; System, Login, Dashboard and Analytics still use
three showcase-only components (`showcase/src/components/Button.tsx`, `Card.tsx`, `Badge.tsx`, with
`ud-button` and `ud-card--padded` styles that live only in `showcase/src/index.css`); and the ops,
task and print pages sit outside the browser axe and overflow matrix.

## Print kit (`print/`)

The print scenario (D-66) for client PDFs: mockups, font comparisons, box labels. It is not a web
component set. `print/udprint` is a Python package (PyMuPDF) that draws the document chrome: the
official logo header, Montserrat text roles in four weights, field, card, badge with method icon,
tag, footer and page numbers. It reads `print/print.tokens.json`, resolved against
`tokens/udesign.tokens.json`, and stays outside `tokens/` because the CSS build reads every file
there. `npm run build` copies the kit and both token files to `dist/print/udprint/`; a skill vendors
that folder at a release tag with a manifest of SHA-256 hashes, so it works installed alone.
Reference sheet: `python3 print/reference.py OUT.pdf --png DIR`; tests:
`python3 -m unittest discover -s print/tests`. It shares the tokens with the web components and
nothing else, so the operations reskin does not touch it.

## Not covered here

- External claims about Linear and GitHub appear only as the proposals state them; their sources are
  in `docs/research/2026-12-ops-reskin/linear.md` and `primer-geist.md`, not re-verified for this
  file.
- GlobalVision's own components were listed by file name, not read.
- Contrast figures are quoted from B's README, not recomputed.
- No test suite was run for this inventory.
- The draft overlay `proposals/b2-ledger-quiet-cards/` was still being written; its README did not
  exist yet.
