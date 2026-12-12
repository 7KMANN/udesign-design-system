# Changelog

## Unreleased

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
