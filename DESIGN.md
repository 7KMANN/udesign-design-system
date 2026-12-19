---
version: alpha
name: UDesign
description: A semantic design foundation for expressive brand surfaces and dense operational interfaces across light and dark themes.

colors:
  primary: "#c79f6b"
  primary-hover: "#b38a58"
  primary-pressed: "#a67d4d"
  ink: "#1b1b1b"
  body: "#1b1b1b"
  muted: "#8a8172"
  canvas: "#F4ECe1"
  surface-card: "#ffffff"
  surface-panel: "#f4f1ea"
  hairline: "#e4ded0"
  destructive: "#b23a2f"
  on-primary: "#1b1b1b"

typography:
  display-lg:
    fontFamily: "Montserrat, sans-serif"
    fontSize: 56px
    fontWeight: 900
    lineHeight: 1
    letterSpacing: -1.4px
  body-md:
    fontFamily: "Geist Sans, sans-serif"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.55
    letterSpacing: 0px
  data-mono:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0px
  button:
    fontFamily: "Geist Sans, sans-serif"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: 0px

# The values below are the presentation profile's. Operations (APPROVED 2026-12-13 D-69): corners 4, 6 and
# 10px; controls 32px on a mouse from 768px, 44px on touch and below 768px; cards with no border.
# No floor density (APPROVED 2026-12-13 Δ-142).
rounded:
  none: 0px
  sm: 7px
  md: 10px
  lg: 16px
  full: 9999px

spacing:
  xs: 4px
  sm: 8px
  md: 12px
  base: 16px
  lg: 24px
  xl: 32px
  section: 64px

components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    height: 44px # --control-height: 44 in presentation; 32, 44 or 40 in operations (APPROVED 2026-12-13 D-69)
    padding: "0px 16px"
  button-secondary:
    backgroundColor: "{colors.surface-panel}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    height: 44px
    padding: "0px 16px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    border: "1px solid {colors.hairline}"
    height: 44px
    padding: "0px 16px"
  header-lockup:
    fontFamily: "Montserrat, sans-serif"
    fontWeight: 900
    textColor: "{colors.ink}"
  status-badge:
    fontFamily: "Montserrat, sans-serif"
    fontWeight: 600
    fontSize: "12px"
    rounded: 4px
    height: 24px
    padding: "4px 8px"
  avatar:
    rounded: "{rounded.full}"
    size: 32px
  confidential-footer:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.muted}"
    borderTop: "1px solid {colors.hairline}"
    padding: "28px 24px"
  page-header:
    minHeight: 44px
    padding: "16px 16px"
  contact-footer:
    textColor: "{colors.muted}"
    borderTop: "1px solid {colors.hairline}"
    padding: "16px 16px"
  card:
    backgroundColor: "{colors.surface-card}"
    rounded: "{rounded.lg}"
    border: "1px solid {colors.hairline}" # presentation only; no card has a border in operations (APPROVED 2026-12-13 D-71)
    padding: "24px"
---

## Purpose

UDesign supports two visual jobs with one semantic contract:

- Public and presentation surfaces need recognizable brand impact.
- Operational tools need clear state and dependable information density, built from structure (a fixed-viewport shell, a work panel, a flat type scale) and from controls sized to the pointer: 32px on a mouse from 768px, never below 44px on touch or on a phone. `APPROVED 2026-12-13 D-69`

Components must describe intent through semantic variables. Primitive values are token implementation details. Applications do not select a primitive because it happens to look correct in one profile.

## Authority

The design system has more authority than a product's own rules. Where a product's rule conflicts with an approved rule here, the product's rule is revised to match. `APPROVED 2026-12-16 D-106` (Kaleb, GlobalVision Q9: "per project bans need to be revised. The design system has more authority so yes for this")

A tool may keep a small deviation for its own quirks when it is contained, in one file or one class, and marked at the spot with a `DS-GAP: <what> (<why>)` comment that its docs list. Whenever the design system can cover it, the part moves here and the mark goes. `APPROVED 2026-12-16 D-106` (Kaleb, GlobalVision Q3: "This is deviation and is accepted because the design system cannot cover it all but it needs to be contained. and clearly show if we can find a way to implement it to the design system then good but each tool might have their own quirks"; the `DS-GAP` mark is the lead's reading)

## Adoption

The products adapt to the design system, not the design system to each product. Five points say how.

**A product adapts by default.** Where the design system has a part or a rule, the product uses it, even when its own version was nicer.

**The design system adds a part only when two or more tools need it,** or when any tool clearly would: a field, a list behaviour, an accessibility need.

**A real one-tool need stays local,** small and marked with its reason (the `DS-GAP` mark of "Authority"), like ECHELON's task row. Kaleb, 2026-12-13: "This is deviation and is accepted because the design system cannot cover it all but it needs to be contained".

**A rule several tools fight is changed here,** never worked around in each tool.

**The design system's rules outrank a product's own,** as "Authority" says (D-106). A product's docs may add rules for its own domain; they never restate or contradict a rule here.

`APPROVED 2026-12-17 D-116` (Kaleb: "Adopt the rule (Recommended)")

## Profiles

Pick the profile with one question: **is this screen presented to someone, or operated by someone?**

- `data-design="presentation"`: presented. Marketing, proposals, client portals, and presentation-led screens.
- `data-design="operations"`: operated. Production, scheduling, accounting, and administration.

A screen that is genuinely both is a question for the owner, not a mix.

**Each profile has its own page shell and its own source of hierarchy.** `APPROVED 2026-09-02 D-19, D-20`

- `presentation` draws hierarchy from space and elevation. The screen sits in `PageCanvas`: the page scrolls, each `PageSection` holds a centered column with generous space around it, and cards float on `--shadow-2` over the field. `APPROVED 2026-09-02 D-19`, `APPROVED 2026-09-26 D-27` for the shadow
- `operations` draws hierarchy from structure. The screen sits in `AppShell`: a sidebar, a toolbar, and panes that scroll inside a fixed viewport, with no elevation. `APPROVED 2026-09-02 D-19` A tool with one screen leaves the sidebar out (`sidebar="none"`), its lockup in the toolbar. `PROPOSED D-119` (amends D-19) From 768px the toolbar and panes sit in one white work panel with 10px corners, inset 8px from the stone canvas the sidebar sits on; below 768px the panel runs full bleed. `APPROVED 2026-12-13 D-69`
- The type scale forks with them: `presentation` display is 3.5x its body, `operations` display is 1.7x its body and its headings rank by weight. Read sizes from `--text-display`, `--text-h1`, `--text-h2`, `--text-h3` and `--text-body`. `APPROVED 2026-09-26 D-27`
- A screen composed outside its shell does not conform (ban 27). `APPROVED 2026-09-02 D-20`

**Pin once.** One profile per document, declared once on the document root, never nested, never switched at runtime. The only exception is a review or documentation surface whose job is to show both profiles, such as the showcase.

`data-design="brand"` and `data-design="functional"` were the v1 and v2 names. They were removed in v3 and now select nothing, so a page still using them renders with the presentation defaults; `udesign-check` flags them.

Each profile combines with `data-theme="light"` or `data-theme="dark"`. Presentation and light are the defaults when the attributes are absent.

### Presentation profile

The presentation profile uses Montserrat for strong display moments, a high-contrast type scale, the full radius scale, and cards that float on `--shadow-2`. Its signature is the contrast between a quiet warm field and the UDesign logo.

### Operations profile

The operations profile uses Geist for dense interface typography and for its figures (tabular numerals, `--font-numeric`), a flat type scale with headings at 600, 4, 6 and 10px corners, quiet boundaries, flat surfaces, cards with no border, 16px padding inside cards, dialogs and sheets, and 32px controls on a mouse. `APPROVED 2026-12-13 D-69, D-71` Montserrat remains reserved for rare display moments; the UDesign lockup is the logo, drawn as an image, not set in a face. This is the default for an operations surface; a ratified scenario adapts it for one kind of surface.

### Scenarios

The profile is the theme and always governs. A scenario is a named, approved adaptation inside one profile for one kind of surface, because functional work is not one thing: a task list ticked through all day, a notification manager and a settings page need different color, density and emphasis. The rules in this file are the default and stay binding where no scenario applies. For a kind of surface with no ratified scenario and no example in `examples/`, propose a scenario instead of applying the nearest rule literally.

A scenario may change:

- Color assignment, drawn from tokens. A token the system lacks is added through the path below, never written locally.
- Density, emphasis budget and the size of reactions within the existing motion roles and intensity cap.
- A default rule of this file or of `AGENTS.md` that its decision names as a departure. A departure holds only inside the scenario, and only as its entry below states it.

A scenario may not change the profile or its shell, accessibility (contrast floors, 44px targets, visible focus, and reduced motion: nothing moves), the motion roles and intensity cap, tokens-only color, or any numbered ban.

A scenario is opted into on a region, never on the document: its attribute sits on the root of the surface it adapts (`data-scenario="<name>"`), and `data-design` stays on `<html>`. Its tokens compile only under that attribute, so a surface that does not opt in sees none of them.

Ratified scenarios, each with its decision:

#### Task tool, D-65

For a list someone ticks through all day: everyday tasks, answering questions, following work in progress. Opt in with `data-scenario="task"` on the region root (an `AppShellPane` or the layout around it), inside the `operations` profile. Reference screen: [`examples/task-tool-today.tsx`](examples/task-tool-today.tsx); the showcase page "Task tool" shows the whole tool. `APPROVED 2026-11-15 D-65`

What it changes, as rules:

1. Touchable elements (rows, question cards, the capture field, menus, the toast) take `--task-radius` (6px), since D-69 the operations control corners; it stays a literal so the scenario keeps it where the showcase draws it under presentation. The frame is the operations work panel. `APPROVED 2026-12-13 D-69, Δ-67` A registry Menu, ContextMenu or Picker opened in the region takes it too: its positioner copies `data-scenario` (Δ-109), where `--radius-lg` reads `--task-radius`; so does the toast of a tick's hold. `APPROVED 2026-12-13 Δ-141`
2. Kinds of work take the `--task-cat-*` family: `day`, `business`, `ideas`, `dev`. It is neither a tone (status) nor an entity (record type), and never stands in for either. Two slots stay free under a cap of six.
3. A category hue may fill a repeated control, the checked `TaskCheck`, and may color text, the list header, on a card or page only. Every hue sits beside its word (ban 11).
4. The all-clear mark is `--task-tick` (brass). It is not a control. The scenario adds no accent-filled control: its screens spend none.
5. Counts are set with tabular figures (`font-variant-numeric: tabular-nums`). Since D-69 `--font-numeric` is Geist in operations, the body face: counts take the body face; codes stay mono (`--font-data`, D-69). `APPROVED 2026-12-13 D-69, Δ-105`
6. A second-level rail may sit inside the operations pane. The `AppShell` stays.
7. Under reduced motion a ticked row fades by opacity over `--task-fade-reduced` (120ms) instead of 0ms. Nothing slides; the check appears at once.
8. Holds that are not motion are tokens: `--task-undo-window` (3s) holds a change before it is sent, and undo inside it sends nothing. `--task-hold` and `--task-leave` alias the `fast` and `standard` motion roles. A countdown drawn over the undo window runs `linear`; `udesign-check` passes exactly that.
9. A task row is two controls, not one `Pressable`: `TaskCheck` is the row's Tab stop (Space ticks it, the arrow keys and J or K move, Enter opens) and the title, out of the Tab order, opens the item. The task page's rows are `ListRow`s in `ListRows tabStop="check"`, so the title's press is stretched over the row: a click anywhere but the tick opens the item (see "Lists and rows"). The scope (Mine, Jules, Everyone) is a segmented `ChoiceGroup`. `PROPOSED D-86, Δ-154`
10. The tick is the registry `TaskCheck` (`@udesign/task-check`, installed by name): a rounded square of `--task-box` (20px) with a ring and fill in the list's hue and the check drawn as a stroke. The tick's hit area is the row's height around the box (`--task-hit`), not the 20px box; the rest of the row opens the item (D-86, Δ-154, proposed; they amend D-65 departures 9 and 10, approved).
11. Rows are `--task-row-height` and titles are `--text-h3`. The row follows the app-wide density: `--task-row-height` is `--row-height`, 44px by default and 36px compact on a mouse from 768px; touch and phones keep 44 (ban 20). `APPROVED 2026-12-16 D-108` (Kaleb, GlobalVision Q2: "Yes, ECHELON follows it"; amends D-65 rule 11 and D-69's line, which kept the scenario at a literal 44px)
12. Priority is its own channel: `--task-priority-high`, one hue, top level only, always with its glyph and its words for assistive technology.

Also fixed by D-65: overdue is `--task-overdue` (the warning tone's foreground), the only warning use in the tool. A ticked row leaves at once: the check draws over `--task-hold`, then the row collapses over `--task-leave`; its inner row never changes height. Questions come below the owner's tasks, their extra actions (reply, snooze, reject) behind one "More" control, and agents' questions on Dev items in a block of their own. Not part of the scenario: a quiet color mode, a circle box, a ticked row that stays a moment, a density of its own (the rows follow the app's, rule 11).

#### Print, D-66

For documents printed or sent as PDF to a client: mockups, font comparisons, box labels. Inside the `presentation` profile. A PDF has no DOM, so there is no `data-scenario` attribute: a document opts in by drawing its chrome with the Python kit `udprint` (`print/`, released in `dist/print/udprint/`), which reads `print/print.tokens.json` resolved against the base tokens. Reference: the showcase page "Print" and `print/reference.py`. `APPROVED 2026-11-24 D-66`

What it changes, as rules:

1. The page is white paper (`color.paper`), not the cream background.
2. One face: Montserrat in four weights (500, 600, 700, 900), shipped with the kit. A page picks a text role (`title`, `heading`, `lead`, `strong`, `body`, `body-muted`, `meta`, `tag`, `label`, `caption`, `fine`, `fine-strong`), never a size.
3. Light only, and lengths in points on a fixed page format (`letter-landscape`, `letter-portrait`): no theme switch, no breakpoints.
4. The header is the official logo (D-62) at `lockup.height` (20 pt), drawn from the file, never typed; the version and date sit at the right, centred on it; then the title and its lead line.
5. A product sits on `field` (`field-deep` under a white or cream product). A decision (a decoration, an option) is a `card` with the accent `badge` holding its method icon. An option is named by an accent `tag`. The accent never fills a large area.
6. The footer: a hairline, what the page is at left, the public contact at right, the page number when there is more than one page.
7. A skill carries its own copy of `dist/print/udprint` pinned to a release tag, with a manifest of the tag and each file's SHA-256 and a test that holds them, so it works where it is installed alone.

**Changing the system.** A new scenario, token, variant or rule change goes through these steps in order:

1. Build it as a page in the showcase: a file in `showcase/src/pages/` added to the `Page` union, the `<option>` list and the render lines of `showcase/src/App.tsx`, or a fixture in `showcase/src/fixtures-main.tsx`. `npm run dev` serves it on port 3000 with toggles for profile, theme and viewport.
2. Show it to Kaleb in a browser in both themes and at 375px, and get his approval there. A written description is not approval, because the look is the thing being decided.
3. Record it as `APPROVED date D-nn` in `docs/v2/DECISIONS.md`, then edit tokens, registry and these documents, and release as `README.md` describes.

Until step 3, it lives in the showcase only and a product must not adopt it.

### Appearance: theme and density

Appearance is one setting of the person's, chosen once in a product's settings page and applied to the whole app: the theme and, in `operations`, the density. Neither is chosen per page or per table. `APPROVED 2026-12-13 D-70` (lead's reading of Kaleb's "this is a main GLOBALVISION setting for example or anywhere in a project settings not per page")

Theme changes alter semantic color assignments, not component APIs. Dark theme uses solid surfaces with clear separation. Raised, sunken, overlay, and console surfaces remain distinguishable without relying on transparency. A theme may be nested inside another application surface; a profile may not.

Density is `data-density` on `<html>`, next to `data-theme`: `default` (44px rows) or `compact` (36px rows on a mouse from 768px; touch keeps 44). It changes rows and cell padding, never a control's height or a component's API. `presentation` reads none of it. The registry hook `use-appearance` writes both attributes and keeps the choice; `APPROVED 2026-12-13 D-70` The settings section is the registry part `appearance-settings` (static `ud-appearance`, written by `udStatic.markup.appearance` or Python `appearance()`): Thème (Clair, Sombre, Système), then Densité (Standard, Compacte; Automatique first where a screen opens compact), both segmented, then the single keys' switch, each applied at once and kept under the tool's own storage key. Tools no longer copy `examples/appearance-settings.tsx`. `PROPOSED Δ-320`

There is no floor density. `APPROVED 2026-12-13 D-70 amended, Δ-142` (Kaleb, 2026-12-12: "Yep remove floor") The `floor` value, its 56px rows, 40px and 52px controls, 56px toolbar, 20px padding and 16px body are gone; a page that still sets `data-density="floor"` selects nothing and gets the normal values, and the hook replaces it. A shop screen, such as Shop Floor's press screen, is `operations` at the normal density, phone first: on a phone or a tablet its controls and rows are already the 44px touch targets. `APPROVED 2026-12-13 Δ-143` (Kaleb, 2026-12-12: "operations keep regular density but its for mobile so take that in context")

`data-density` on `<html>` is the person's explicit choice, and it always wins. Until the person chooses, `<html>` carries no `data-density` and the product's own density applies: operations opens calm, at 44px, and a product may open its dense screens compact, like the production table. The product says so with `data-density-default="compact"`: on `<html>` for the whole app (the hook's `defaultDensity: "compact"`), or on the root of one named dense screen. Either yields to any `data-density` on `<html>`, so a person who chose Standard gets 44px there too. Compact is the one product default; a screen never sets `data-density` itself. The settings section then offers Automatique (the product's choice), Standard and Compacte, and names the screens Automatique keeps compact. `APPROVED 2026-12-13 D-11 amended, Δ-106` (Kaleb, 2026-12-12: "B. Amend (Recommended)"; the attribute is the lead's reading)

Single-key shortcuts are part of Appearance: `singleKeys` is "on" by default, or "off", which writes `data-single-keys="off"` on `<html>`. Off, a letter key alone (J, K, X, S, A, T, F) does nothing; keys with Ctrl or Cmd, Escape, Enter, Space and the arrows still work (WCAG 2.1.4). The settings section adds the switch "Raccourcis d'une touche". `PROPOSED D-88`

Set both attributes before first paint when server rendering (`appearanceScript` in `<head>`). A theme or density control must expose its current state, update the document attribute, and preserve the person's choice according to the host application's preference policy.

A React app holds the setting once in `AppearanceProvider`; its settings section and its pages read `useAppearanceContext()`. A server layout writes `<AppearanceScript />` from `appearance-script`. `PROPOSED Δ-274`

## Visual conviction

Every sentence in this section and the next carries its provenance. `CANON` cites the canon line it restates. `APPROVED` carries the date the owner approved an inference, recorded in `docs/v2/DECISIONS.md`.

- UDesign's visual position translates its business one: it "does not position itself as the cheapest option", and its tone is "premium, honest, direct, transparent". `CANON udesign-ground-truth.md:139-142` for the quotes, `APPROVED 2026-09-01 D-11` for reading them as a visual position
- Considered, not decorated: premium shows through restraint and precision, never through ornament. `APPROVED 2026-09-01 D-11`
- Nothing on the screen is there to look impressive; everything is there because it is doing a job. `APPROVED 2026-09-01 D-11`
- Simplicity over minimalism: a dense working screen is correct, and "simple" means legible and direct, not sparse. `APPROVED 2026-09-01 D-11`
- Calm by default: operations opens at 44px rows, and a product may open its dense screens compact (36px), like the production table, until the person chooses (see "Appearance: theme and density"). Show less: a row carries what picks the next item, and the rest waits in the peek (see "Labels on a row"). `APPROVED 2026-12-13 D-11 amended 2026-12-12, D-75`
- Show less is a strong default, not a hard rule: most of the time the details sit in the side panel, and no data is lost on the way, since what leaves a row stays one press away in the peek or the record. `APPROVED 2026-12-16 D-107` (Kaleb, GlobalVision Q6: "Show less is not a requirement but an incentive so yes most of the time side panel. but no data is lost just as you said")
- Never cheap, generic, or template-made: a screen never looks like it came out of a template someone else also bought. `APPROVED 2026-09-01 D-11`
- Never provisional, unfinished, or uncertain: nothing floating, nothing thin, no dead controls, and no state that leaves you unsure the click registered. `APPROVED 2026-09-01 D-11`
- The accent is called the accent in docs, code, class names, and interface copy, never by a colour name. `APPROVED 2026-09-01 D-13`
- The visual tells of machine-generated UI are refused outright; they are bans 5, 6, 25, and 26 in "Banned design patterns". `APPROVED 2026-09-01 D-10`

## Voice in the interface

Interface copy follows `udesign-ground-truth.md` §5 verbatim; the lines below point at it and add nothing. `CANON udesign-ground-truth.md:142-147`

- Tone: premium, honest, direct, transparent, with results over promises. `CANON udesign-ground-truth.md:142`
- The brand name is always "UDesign". `CANON udesign-ground-truth.md:143`
- Customer-facing copy uses no corporate jargon, such as "B2B", "MOQ", or "digitizing raster matrix". `CANON udesign-ground-truth.md:144-145`
- Copy has no AI clichés and no AI-sounding phrasing, including em-dashes. `CANON udesign-ground-truth.md:145-146`
- Copy makes no false claims, such as same-day turnaround, free digitizing on a one-piece order, or price matching. `CANON udesign-ground-truth.md:146-147`

## Semantic color system

### Core roles

Use `--background`, `--foreground`, `--card`, `--card-foreground`, `--primary`, `--primary-foreground`, `--primary-hover`, `--primary-pressed`, `--secondary`, `--secondary-foreground`, `--muted`, `--muted-foreground`, `--border-color`, `--border-strong`, `--input`, `--ring`, `--destructive`, `--destructive-pressed`, `--primary-text`, `--highlight`, and `--client` for their named purposes.

A solid button presses to its own role, never by fading: the accent steps from `--primary` to `--primary-hover` to `--primary-pressed`, the destructive fill from `--destructive` to `--destructive-pressed`. Each step shows against the one before, and the text on every step holds 4.5:1; `tests/contrast.test.mjs` holds both. `--border-strong` draws a boundary that identifies a control (a choice, a checkbox box) and `--input` a field's border, each 3:1 on the page, a card and a popover. `APPROVED 2026-12-13 D-67`

A role is either a fill or a foreground, never both (ban 28). `--primary`, `--secondary`, `--muted` and `--destructive` are fills and pair with their own `-foreground`. Accent text uses `--primary-text`. Destructive text and icons, such as a Delete item in a menu, use `--tone-danger-foreground`: `--destructive` as text is 2.6:1 on a dark popover.

`--highlight` marks matched text, as in search results: a `<mark>` with `--highlight` behind text that keeps its own colour. A tone family is never a highlighter, because a warning tone reads as a warning.

The accent is not safe as small text merely because it is a brand color: `--primary` reads 2.4:1 on white. Filled primary controls pair `--primary` with `--primary-foreground`. Text, links and icons in the accent colour use `--primary-text`: the accent's darker shade in light themes and its lighter shade in dark, the same logic the fills already follow. `APPROVED 2026-09-29 D-37`

### Tone roles

Neutral, info, success, warning, danger, progress, and brand tones each provide:

- `foreground` for text and icons on neutral application surfaces.
- `surface` for a low-emphasis status region.
- `border` for status boundaries.
- `solid` for high-emphasis fills.
- `solid-foreground` for content placed on the solid fill.

The canonical shape is `--tone-{name}-{role}`. Use the full family rather than mixing a surface from one tone with text from another. By default tones are for statuses only; a category that is not a status uses an entity family. A ratified scenario may assign color to the categories its surface needs, through tokens.

Success confirms completion or a healthy condition. Warning identifies a condition that needs attention. Danger identifies failure, destructive action, or an urgent block. Info provides neutral guidance. Progress communicates active work. Brand identifies UDesign or a selected branded action. Neutral covers passive state.

### Metric roles

Metrics describe direction, not general status. Positive, negative, and neutral metric families each expose `foreground`, `surface`, and `border` roles. A directional delta uses a metric family, never `--tone-success-*` or `--tone-danger-*`. `MetricCard` carries no tone fill or border: its change is drawn in the family's `foreground` with a sign and an arrow, so the direction never rests on colour (ban 11). `APPROVED 2026-12-13 D-71` Two or more figures side by side are a `MetricGroup`, one surface parted by 1px `--row-divider` lines, never a row of tiles; inside a card a figure is flat, with no edge of its own (D-71: no card inside a card). `PROPOSED Δ-306` The arrow is hidden from a screen reader, so a word only it hears says the direction first: "hausse", "baisse" or "stable", in English "up", "down" or "no change", after the nearest `lang`. `APPROVED 2026-12-13 D-71 amended, Δ-146` (Kaleb, 2026-12-12: "Arrow plus hidden word (Recommended)")

A data table draws a light `--row-divider` under every body row but its last and `--header-divider` under its column header; a list draws no line between its rows and separates them by space, except on a phone, where rows of several lines take the row divider (`PROPOSED D-118`, amends D-70). `APPROVED 2026-12-13 D-70`

- Positive means movement in the desired direction.
- Negative means movement away from the desired direction.
- Neutral means unchanged, unknown, or not directionally judged.

Always pair the tone with a signed value, arrow, word, or other non-color cue.

### Data visualization roles

Charts use `--data-1` through `--data-8`. Supporting roles are `--data-muted`, `--data-grid`, `--data-axis`, `--data-tooltip`, and `--data-tooltip-foreground`.

Series order must remain stable within one chart. Do not attach permanent business meaning to a numbered data role. Use direct labels where space allows. Legends, tooltips, and values must make the chart understandable without color perception.

### Entity roles

Entity families `--entity-1-*` through `--entity-4-*` provide `foreground`, `surface`, `border`, and `solid` roles. They distinguish recurring record types such as clients, contacts, orders, or jobs.

An application owns the mapping between a business entity and a numbered family. Keep that mapping stable inside the application and document it near the consuming feature.

### Surface roles

Use `--surface-raised`, `--surface-sunken`, `--surface-overlay`, and `--surface-console` with their matching foreground roles.

- Raised surfaces contain grouped content above the page floor.
- Sunken surfaces contain wells, tracks, and recessed regions.
- Overlay surfaces contain dialogs, menus, and popovers.
- Console surfaces contain preview tools and technical workspaces.

`--backdrop` is the theme-stable scrim base behind dialogs and sheets. Apply opacity to the dedicated overlay element. Do not derive a scrim from `--foreground`, which becomes light in dark themes.

`--on-dark-photo` (white) and `--on-light-photo` (ink) are the theme-stable marks over a photo, such as a gallery's dots: they answer the photo under them, not the theme, so a dark theme keeps ink dots on a light photo. `APPROVED 2026-10-27 D-63`

Profile and theme determine the visual treatment. Component code selects only the intent.

## Interaction states

Use `--interactive-hover`, `--interactive-pressed`, `--interactive-selected`, `--interactive-selected-foreground`, `--interactive-selected-border`, `--interactive-focus`, `--interactive-disabled`, and `--interactive-disabled-foreground`.

Hover is supplemental. Every action must also work by keyboard and touch. Selected state needs more than a subtle color shift. Use a clear boundary, marker, or text state. Pressed state should be immediate and should not move surrounding layout.

A text field (Input, Textarea, `ud-input`) answers a press with its focus ring, which appears on pointer down; it has no pressed style of its own. `APPROVED 2026-12-13 Δ-40`

Focus indicators must remain visible in every profile and theme. Use at least a 2px outline with separation from the component edge when the surrounding colors could merge. Do not remove the browser outline without supplying an equivalent `:focus-visible` treatment. A field (Input, Textarea, NativeSelect, the select trigger, `ud-input`, `ud-native-select`) shows focus as one line: its border takes the focus colour, an outline of `--focus-ring-width` drawn at minus its width over the border, never a second ring inside or outside it. It stays inside the field's box, so a table cell, toolbar or sheet body that clips cannot cut it off, and forced colours keep it. `APPROVED 2026-12-13 Δ-92` Any other control draws an outline with a transparent offset gap; a painted offset band (Tailwind 3's `ring-offset`, white by default) shows as a white stripe in dark themes.

A focused control is never hidden under something that sticks: a table with a sticky header (`Table stickyHeader`, `ud-table-sticky`) keeps the header's height clear at the top of its scroll region (`scroll-padding-top`), so a control reached going back up scrolls into view below the header (WCAG 2.4.11). `APPROVED 2026-12-13 Δ-97` Under forced colours an icon a static class draws as a CSS mask paints in `CanvasText`, `GrayText` where its control is unavailable, as the React twins' icons keep theirs. `APPROVED 2026-12-13 Δ-98`

Hover and pressed each differ from the page floor, from `--secondary`, and from each other, in every profile and theme; `tests/contrast.test.mjs` holds the ladder.

Disabled controls use the disabled surface and foreground roles, preserve readable labels, and expose native `disabled` or `aria-disabled` semantics. Opacity alone is not a complete disabled treatment.

The pointer says what a press does: every enabled interactive part shows the hand (`cursor: pointer`), a disabled one `not-allowed`, a pending Button `progress`. A disabled part keeps the pointer's events, so its cursor shows, and keeps its disabled look under hover and press, since `:active` matches a disabled button on a real press. `APPROVED 2026-12-13 Δ-93`

A select control (`SelectTrigger`, `NativeSelect`) answers hover with `--interactive-hover`, as an outline button does. It rests on the canvas tone, so it scopes `--interactive-hover` and `--interactive-pressed` to the canvas ladder on itself (`ud-native-select` too) and hovers in the work panel and in a dialog, where the panel's hover is that same tone. `APPROVED 2026-12-13 Δ-96` A field marked `aria-invalid="true"` (`Input`, `Textarea`, `SelectTrigger`, `NativeSelect`) draws its border in `--tone-danger-foreground`, 3:1 or better against the field in every state and against every surface a field sits on; `tests/contrast.test.mjs` holds it. `FieldError` says what is wrong, so the colour is never the only signal (ban 11). `APPROVED 2026-10-26 D-44`

## Contrast and accessibility

Target WCAG 2.2 AA:

- Normal text needs at least 4.5:1 contrast.
- Large text and meaningful interface boundaries need at least 3:1.
- Focus indicators need at least 3:1 against adjacent colors.
- Status, metrics, entities, and charts need a non-color cue.

Contrast belongs to a foreground and background pair. Do not label one color universally accessible. The darkened accent can support large text and interface boundaries on some light surfaces, but it is not automatically valid for small text in every context.

Controls require accessible names. Form fields require programmatic labels and clear error relationships. Dialogs require a title, description when helpful, focus containment, Escape behavior, and focus restoration. Tables require useful headers and should include a caption when surrounding context does not name the dataset.

Respect `prefers-reduced-motion`. Animation may clarify a transition or progress state, but must not be the only indication that state changed.

In forced colours (a Windows contrast theme) the system replaces every colour and drops shadows, so a state drawn by weight, tint or a shadow alone disappears. A selected or current state fills with `Highlight` and its text takes `HighlightText` (`forced-color-adjust: none` on that state only, and important, so a hover or a press never shows its own colours under `HighlightText`): the selected tab, a pressed toggle Button, the current `NavItem`, and their twins, `ud-btn[aria-pressed="true"]`, `ud-nav-item[aria-current="page"]` and `ud-pagination`'s current page. A disabled selected tab keeps `GrayText` and is underlined. Every Button draws an edge in `ButtonText`, a disabled one in `GrayText`. An overlay keeps its edge: its border, transparent in operations, is drawn in the system colour once the shadow is gone. A new selected or current state does the same, in React and in its twin. `APPROVED 2026-12-13 Δ-118` The row a peek or `ud-list-detail` shows (its title's `aria-current`) keeps a `Highlight` frame inside the row, at the focus ring's width, since its hover tone is a fill. `APPROVED 2026-12-16 Δ-218`

## Typography

Montserrat carries display headings in the presentation profile. Geist carries interface text, buttons included, and dense operations layouts. JetBrains Mono is limited to codes, identifiers, timestamps, and aligned numeric readouts.

Code is the data face's place in a sentence or a block. Inline code, a command or a file name in a sentence, is `Code` (`<code class="ud-code">`): the data face a step smaller than its sentence, on `--muted` with `--radius-sm` corners, wrapping with the text. A block of code someone reads or copies, an install script, a webhook body, a link with its token, is `CodeBlock` (`ud-code-block`): the code exactly as written, every space and tab, in the data face at `--text-sm` in `--foreground` on `--muted`, `--space-3` inside, `--radius` corners. A long line scrolls inside the block's own box, which is in the Tab order so a keyboard scrolls it, with its focus ring inside its edge; the page never scrolls sideways. `wrap` (`data-wrap`) wraps the lines instead, for prose-like text such as a message body. A `label` names the block as a region. Its copy is a ghost `CopyButton` (`ud-copy`) in the block's top end corner, beside the code, never over it, and it copies the code exactly (see "Copying a text"). `PROPOSED Δ-283` `maxHeight` stops the block at a height, after which it scrolls in its own box (`max_height` in Python). `PROPOSED Δ-293`

Figures go through one pair of roles, `--font-numeric` and `--font-numeric-variant`: `operations` renders them in JetBrains Mono with tabular figures so columns align, `presentation` keeps them proportional in Geist. In the registry, mark a column of figures with `TableHead numeric` and `TableCell numeric`. `APPROVED 2026-09-02 D-19` Since D-69, operations figures are in Geist with tabular digits, and JetBrains Mono (`--font-data`) is for codes. `APPROVED 2026-12-13 D-69`

Each screen has one `h1`, and heading levels never skip. A card's title is `h3` by default; `CardTitle as` sets the level its place in the outline needs.

Labels use sentence case with normal tracking. Do not turn metadata, navigation, or field labels into wide-tracked uppercase mono text. Body copy uses the semantic foreground. Muted foreground is for secondary information only after its contrast has been verified on the selected surface.

A page's title is `ud-display`, and its main heading, such as a product's name, is `ud-h1`. Both follow the screen: they read `--text-display-fluid` and `--text-h1-fluid`, which in `presentation` step down one role on a narrow screen, `clamp(var(--text-h1), 7vw, var(--text-display))` and `clamp(var(--text-h2), 5vw, var(--text-h1))`, full size from 800px. `operations`' flat scale already fits a phone, so its fluid roles are its fixed ones. A component that sizes its own title reads a fluid role, never a clamp of its own. The helper classes sit outside any cascade layer, so a size utility does not win over them; to hold one title at its fixed size, set the role on the element: `[--text-h1-fluid:var(--text-h1)]`. `APPROVED 2026-10-26 D-46`

Controls and body text must remain readable without horizontal zoom at 375px.

## Layout and responsive behavior

Space blocks with the spacing roles, `--space-1` to `--space-8`: 4, 8, 12, 16, 24 and 32px, Tailwind's `1`, `2`, `3`, `4`, `6` and `8`. A label and its control, and a title and its description, sit `--space-2` apart; a heading and what it heads, and the blocks of a section, `--space-4`; `PageSection` spaces the sections. From 8px up, a value between the roles, such as 10px, 20px or 48px, is ban 33 at every width (`md:gap-12` too). Under 8px a dense stack may keep a half step, 2px or 6px, such as a line of meta under its title in `operations`, as a row does beside an icon. A negative margin aligns an edge, and a 2px margin that sets an icon on the first line of text aligns it: neither is spacing. `APPROVED 2026-10-26 D-50`

`PageSection` pads each edge by `clamp(--space-8, 8vw, 2 × --space-8)`, so two full sections meet at up to 128px on a desktop. A short section that leads into the next, such as a page's head (its title, a greeting, one line) before its first band, meets it at `--space-8` on each side, 64px in all at every width: `compact="bottom"` on the head and `compact="top"` on the section after it, or `ud-page-section-compact-bottom` and `ud-page-section-compact-top`. A section that holds a full block of content keeps the full padding on both edges. `APPROVED 2026-10-26 D-56`

The space scale is the same in both profiles; the shells, one padding role and the control height make the difference. `PageSection` separates presentation blocks generously. `APPROVED 2026-09-25 D-22`, `APPROVED 2026-09-26 D-27, D-28` In operations, `AppShell`'s panes sit in one work panel, `--surface-padding` sets 16px inside `Card`, `Dialog` and `Sheet`, and a table cell's block padding follows the row: `--row-height` less `--control-height`, halved. `APPROVED 2026-12-13 D-69, D-70`

Controls take `--control-height`, by pointer and width. `APPROVED 2026-12-13 D-69` (Kaleb: "32 everywhere on a mouse"), which amends D-33:

| | `presentation` | `operations` |
|---|---|---|
| Mouse, from 768px | 44px | 32px, toolbars and compact included |
| Touch, or below 768px | 44px | 44px |

Rows take `--row-height`: 44px by default, 36px compact on a mouse from 768px. Compact is the person's choice, or a product's default for a dense screen until the person chooses. A column header is `--table-head-height`, 36px. `APPROVED 2026-12-13 D-70, Δ-106` The floor's column (40px controls on a mouse, 52px on touch, 56px and 60px rows) is gone. `APPROVED 2026-12-13 Δ-142`

The responsive contract includes:

- `--touch-target-min`
- `--control-height`
- `--control-height-compact`
- `--content-gutter-mobile`
- `--dialog-inline-size-mobile`
- `--dialog-block-size-max`
- `--safe-area-bottom`
- `--surface-padding` (set by `operations` only; unset, `Card` pads 24px, `Dialog`/`Sheet` 16px on phones and 24px from `sm`, table cells 16px)
- `--row-height`, `--table-head-height`, `--cell-padding-y` and `--cell-padding-x` (`APPROVED 2026-12-13 D-70`)

Interactive controls need a minimum inline and block target of `--touch-target-min`, and so does each option in a list, menu, or command palette. Touch and widths below 768px keep the 44px floor. `APPROVED 2026-09-29 D-33` On a fine pointer from `md`, operations controls are 32px everywhere, so `--touch-target-min` is 32px there too; `Button size="compact"` narrows only the padding, and `AppShellToolbar` no longer shrinks what it holds. `APPROVED 2026-12-13 D-69`

At narrow widths:

- Multi-column forms collapse to one column.
- Dense tables switch to a card collection or use deliberate horizontal scrolling with useful sticky context.
- Dialogs use the mobile inline-size and maximum block-size roles.
- Bottom actions include the safe-area inset.
- Primary actions remain reachable without covering required content.

Full-height mobile layouts use small viewport units. Validate at 375px, not only at a desktop browser narrowed by eye.

In `operations` below `md`, `AppShellSidebar` hides and the same navigation opens in a `Sheet` (`side="left"`) from a menu button first in the toolbar: one nav component rendered in both places, so they never drift. Static HTML does the same with the native `popover` attribute. Owned by `udesign-docs` [`standards/design/mobile-accessibility.md`](https://github.com/7KMANN/udesign-docs/blob/v0.9.0/standards/design/mobile-accessibility.md). `APPROVED 2026-09-29 D-36`

`AppShell` and `ud-app-shell` keep the same rows at every width: the toolbar takes its own height and the panes take the rest. Below `md` the page scrolls, and a page shorter than the screen gives its spare height to the panes, never to the toolbar, with no override at the call site. `APPROVED 2026-10-26 D-42`

**The sidebar rail.** From `md` the sidebar may fold to a rail, `--sidebar-rail-width` (4rem) wide: `AppShell sidebar="rail"`, or `sidebar="auto"`, full until the window is 880px or less (`data-sidebar` on the shell; `ud-app-shell[data-sidebar]` in static HTML). `full` is the default. In the rail each nav item is its icon, centred in a 48px square; its label and its count stay in its accessible name and show in a Tooltip on its right, on hover or at once on a keyboard focus, never on touch (the static twin uses each item's `title`). The group headings hide and the groups sit 8px apart, every item shown. The logo shows its mark. A ghost `SidebarToggle`, first in the toolbar or header, names what it does ("Réduire le menu", "Agrandir le menu"), says `aria-expanded` and `aria-controls`, and Ctrl or Cmd+\ toggles too. `useSidebarMode()` keeps the person's choice in `localStorage` (`ud-sidebar`). Below `md` nothing changes: the nav opens in its Sheet (D-36). Every item in a sidebar that may fold needs its icon. `APPROVED 2026-12-16 D-103`

**No sidebar.** A tool with one screen and no navigation, such as Boutique's staff page, leaves the sidebar out: `AppShell sidebar="none"` (`ud-app-shell[data-sidebar="none"]` in static HTML) draws one column at every width. The lockup leads the toolbar; the Appearance setting, when the sidebar held it, moves behind a ghost toolbar button that opens it in a Dialog. From `md` the work panel keeps its inset on all four sides; under `md` it runs full bleed, with no menu button, since there is no navigation to open. A tool with two screens or more keeps its sidebar, or its rail. The screen is still in `AppShell` (ban 27). `PROPOSED D-119` (amends D-19)

### Containment

Density is not the defect; uncontained content is. Promoted from GlobalVision, where Kaleb ratified it on 2026-09-28. `APPROVED 2026-09-29 D-35`

- Regions may sit flush with a tight gutter (`--surface-padding` or the spacing scale), but content never touches a container's edge.
- Every dialog, sheet and pane body has exactly one inset. `DialogContent`, `SheetContent` and `Card` carry theirs; a section inside adds no second one, and a component passed in is not stripped of its own card to fake one.
- Each section is either a card or separated from its neighbour by a rule. Never floating. In `operations` a card has no border: it reads by its fill, one step off what it sits on (`APPROVED 2026-12-13 D-71`).

### Card grids

A card never stretches to a taller neighbour's height and leaves a band under its content. Independent cards flow in CSS columns (`columns-2`, each card `break-inside-avoid`); when a row must align, each card's last block takes `mt-auto`. `APPROVED 2026-09-29 D-35`

## Elevation

Presentation cards float on `--shadow-2` and overlays use `--shadow-3`. Operations content stays flat: its `--shadow-1` and `--shadow-2` resolve to `none`, and only true overlays take `--shadow-3` (ban 21).

Shadows do not replace boundaries or focus treatment. Dark theme overlays must remain distinguishable from both the page floor and raised cards.

## Motion

Duration and easing are semantic roles, selected by intent, the same way every other token family here is. Component code selects the intent, never a millisecond value or a curve.

| Intent | Duration | Use |
| --- | --- | --- |
| `instant` | 70ms | Press compression, toggle flip |
| `fast` | 150ms | Hover, focus, in-place swap, small state change, a dialog or sheet leaving `APPROVED 2026-12-13 D-81` |
| `standard` | 250ms | Panels, dialogs and sheets entering, list enter and exit, tab change `APPROVED 2026-12-13 D-81` |
| `emphasis` | 280ms | Intensity-2 reaction inside the acting component |
| `slow` | 350ms | Route transition, shared-element morph. **The interaction ceiling.** |
| `ambient` | 1200ms | One period of a continuous loop (shimmer, pulse). Not an interaction duration. |

Easing: `standard` (ease-out, the default), `enter` (decelerate, for arrivals), `exit` (accelerate, for departures), `emphasis` (a small settle-in overshoot, intensity 2 only - never an exit, never a layout-bounded element). `fast` remains published as a compatibility alias of `standard`.

Also published: `--motion-delay-indicator` (hold before revealing a pending indicator, so a quick operation never flashes a spinner), `--motion-loop-spin` (one rotation of a busy indicator), and `--motion-press-scale` / `--motion-press-scale-subtle` (the pressed-control transform, at bare `:root` - press feedback is a floor for every application, not a gamification opt-in).

A press scale eases only when the control transitions the property the scale sets. Tailwind 3 compiles `scale-*` to `transform`, Tailwind 4 to the separate `scale` property, so a transition list beside a press scale names both (`transition-[transform,scale,...]`); `transition-transform` covers both versions. A list with `transform` alone presses with a jump under Tailwind 4. `APPROVED 2026-10-26 D-38`

**The duration vocabulary is open; the reaction magnitude is capped.** These are two axes. A component that needs an intent the system does not publish is how a system ends up with 22 of 24 components hardcoding their own values, so a genuinely needed intent is added here. Magnitude is a separate question and does not move: **0 the minimum in-control reaction, 1 routine feedback, 2 a closed loop. Intensity 3 does not exist and is not reachable through any combination of published tokens** - no screen-level celebration, no overlay, no particle burst. `--moment-intensity-1-scale` and `--moment-intensity-2-scale` compile only inside `[data-game="on"]` (see `data-game` below); nothing larger is published. Level 0 is the *smallest* reaction, never the absence of one - a control that changes nothing on press is a defect at every level.

**Intensity is identical in the presentation and operations profiles.** The operations profile is not a quieter variant because it is "for work," and the presentation profile is not a louder variant because it is presentational - both render the same reaction. The build enforces this structurally: the compiled motion values are read from one source tree only, with no per-profile override path to diverge through.

`prefers-reduced-motion: reduce` is baked into the compiled token layer itself - `--motion-duration-*` and `--motion-loop-*` collapse to `0ms`, `--motion-press-scale*` and `--moment-intensity-*-scale` collapse to `1` automatically, so a consuming component gets correct behavior by default without writing its own media query. Two things deliberately do **not** collapse: the delays and holds, `--motion-delay-indicator` (it suppresses a spinner flash rather than moving anything), `--motion-delay-tooltip`, `--undo-window`, `--toast-duration` and `--task-undo-window` (time to read or undo, not movement; `APPROVED 2026-12-13 D-77, D-82`), and every interaction colour including `--interactive-pressed` - reduced motion removes the movement, not the feedback. A control still darkens on press, still shows its focus ring, and still reports `aria-busy`. Motion is still never the only indicator of a state change: a component using these tokens for its sole signal of "something changed" is incomplete regardless of the reduced-motion question.

### `data-game`

`data-game="on"` is a build-time attribute declared once at the document root, alongside `data-design`. It is not a user preference - no setting, cookie, or runtime code may read or write it as state. Gamification tokens and the three motion primitives below are inert without it: their custom properties simply do not exist outside a `[data-game="on"]` selector, so an application that never declares the attribute gets the non-gamified fallback through plain CSS cascade, not a runtime check.

### Motion primitives

Three generic, domain-flavorless primitives ship in the registry:

- **Progress ring** (`progress-ring`) - truthful completion of a bounded set. Always renders the real numbers as text; never color or arc angle alone. Not gated behind `data-game` - it is broadly useful, not gamification-exclusive.
- **Rolling-consistency chip** (`rolling-consistency-chip`) - "4 of the last 7." Composes `Badge` with a tone that never varies with the count. Not a streak: no chain, no repair/grace/freeze mechanic, no fire icon.
- **Moment** (`moment`) - wraps `children` and applies a bounded `transform`/`opacity` reaction at the given `intensity` (1 or 2) when `active` becomes true. Renders no icon or text of its own - the caller's `children` carries the actual state change, which is what still communicates closure when the animation is removed under reduced motion. No portal, no fixed positioning, no overlay, no sound, no haptics. Gated behind `data-game="on"`; not part of the `core` bundle.

## Emphasis and hierarchy

Emphasis is a budget, counted in accent-filled controls. In the registry an accent-filled control is `Button` with `variant="default"`, which is also what a `Button` with no variant renders. Elsewhere it is any control filled with `--primary`. This is the default budget; a ratified scenario may set another for its surface, and a screen with none counts against this one.

- One accent-filled control per screen: not per card, not per section. A modal or side panel gets its own one. `CANON research §7.7 A, D-09`
- A repeated element never carries the accent: a control that appears once per row, card, or list item is `secondary` or `ghost`, however important it feels in isolation. `CANON research §7.7 A, D-09`
- `presentation` may spend one accent-filled control per viewport. `APPROVED 2026-09-01 D-09`
- In `operations` the accent never appears in chrome, navigation, or any repeated block. It marks the one action that commits work. `APPROVED 2026-09-01 D-09`
- Emphasis and density are separate axes: a busy `operations` screen with many controls is correct, its controls are low emphasis, and it still spends one accent. `APPROVED 2026-09-01 D-11`

The test: count the accent-filled controls in one viewport. More than the budget means the hierarchy is wrong, not that the screen is important.

## Components

**`button-primary`** (registry `Button`, `variant="default"`) uses `{colors.primary}` with `{colors.on-primary}`. **Use when** it is the single most important action on the screen; never in a repeated element. It meets the shared control height and touch-target contract, exposes visible focus, and uses the interactive hover, pressed, and disabled roles.

**`button-secondary`** (`variant="secondary"`) uses `{colors.surface-panel}` with `{colors.ink}` and no border. **Use when** the action sits inside a card, row, or list item, or is the negative half of a pair. Runtime components consume the matching semantic roles so the treatment adapts to theme and profile.

**`button-outline`** (`variant="outline"`) uses the page surface, `{colors.ink}` foreground, and a 1px `{colors.hairline}` border. **Use when** a standalone action must not compete with the screen's primary. Its hover state uses semantic interaction roles rather than a raw inverse color.

The registry `Button` has three more variants. `ghost`: **use when** several controls sit together, as in dense toolbars and table row actions. `destructive`: **use when** the action deletes something or cannot be undone. `link`: **use when** the action is navigation that reads as text.

**`header-lockup`** (registry `Lockup`, static `ud-lockup`) is the UDesign logo: the brand tile with its three black bars, and the name outlined beside it, drawn as one SVG from the official `UDesignText.svg`, never typed in a face. It sizes by height (`h-8`, 2rem, by default; `h-6` in an operations sidebar) and the width follows. The tile is the brand colour with black bars in every theme, as the logo is one image. The name takes the text colour (`currentColor`), because the official tan name is 2.4:1 on a light page: the surface sets the colour it needs, and a lockup is never drawn with the tan name on light. `variant="mark"` is the tile alone, for a corner too tight to read the name. It is named "UDesign" for assistive technology; `title=""` hides it where the page already says UDesign beside it. It is the main signature element, so surrounding navigation remains visually restrained. `APPROVED 2026-10-27 D-62`

**`status-badge`** uses one complete tone family and includes a readable label, which carries the state. It is a square tag, never a pill with a dot: the tone's surface and word, `--badge-radius` (4px) corners, no border, `--badge-height` high (24px in `presentation`, 20px at weight 500 in `operations`). `variant="icon"` puts the word in the text colour after a small icon in the tone, with no box; the icon is fixed per tone in the component (neutral `Circle`, info `Info`, success `CircleCheck`, warning `TriangleAlert`, danger `OctagonAlert`, progress `Contrast`, brand `Star`), so no status ever brings an icon of its own. Neither look rests on colour alone: the tag's word and the icon's shape carry the meaning. `busy` puts a Spinner before the word, or in place of the icon. `APPROVED 2026-12-13 D-72`

A badge holds one line, so a status in a table column or a toolbar stays whole and the table scrolls instead. Where a label can be wider than its container, such as a card on a phone, `Badge wrap` wraps it inside the container instead of running past its edge (ban 29). `APPROVED 2026-10-26 D-47`

**Labels on a row.** Four looks, one job each. `APPROVED 2026-12-13 D-75` (Kaleb, 2026-12-12: "E. Show less (Recommended)")

- A box (the tag, `StatusBadge`'s default) is the record's status, its one lifecycle state: at most one per row, card or peek header, never two side by side. A category, such as a decoration method or a garment type, never takes a box, even a neutral one.
- Icon and text in a tone (`StatusBadge variant="icon"`) is an exception that needs action now, such as Overdue: at most one per row, with the tone's fixed icon. A date that is not late, today's included, is plain text.
- Plain text, muted, is a stable fact: code, client, method, quantity, sizes, payment. No tone, no box, no icon.
- An absence (no draft, no order) or the state most rows rest in is muted plain text, or nothing: a box marks a state worth seeing, and a column of the same box on every row is noise. `PROPOSED Δ-313`
- An icon alone is only a control with an accessible name (an icon button, the sidebar rail), never the only carrier of a fact someone reads to decide.

A list row shows what picks the next item: its title, its status, its due date or Overdue, and its owner. Everything else is in the peek and the full record, and search still finds by code and client. A field people split by every day, such as the method, becomes a filter or a group heading, not a label on every row. A table view is for comparing fields, so there each field keeps its own column, in plain text, and the status is still the one box. `APPROVED 2026-12-13 D-75`

That row is the default, not a ceiling: a product may keep one more fact on a row when its people pick by it, and no field is ever dropped, only moved one press away. The due date is `DueDate` (see "Every other item"). `APPROVED 2026-12-16 D-107` (Kaleb, GlobalVision Q6: "Show less is not a requirement but an incentive so yes most of the time side panel. but no data is lost just as you said")

**`page-header`** (registry `PageHeader`, static `ud-page-header`) opens a `presentation` page: the lockup at left and at most one action at right, such as the way back or "Not you?", in one row at least `--touch-target-min` high, on the sections' column and gutters. The row keeps its height whoever is on the page, with or without its action, and the action never wraps. Navigation beyond one action belongs in the page, not the header. `APPROVED 2026-10-26 D-52`

**`confidential-footer`** uses `{colors.canvas}`, `{colors.muted}`, and a `{colors.hairline}` top boundary. Its label remains sentence case and should only use the destructive role when the content represents a real warning.

**`contact-footer`** (registry `ContactFooter`, static `ud-contact-footer`) ends a `presentation` page with the business's public contact, on the sections' column over a `{colors.hairline}` top boundary in `{colors.muted}`: its name and address, then its phone and email as links a thumb can reach. The page supplies all three; the design system holds no business data. `APPROVED 2026-10-26 D-53` After a band that ends the page, the band's border is the rule and the footer draws none of its own. The band ends the page as the last section of `main`, the last section of `main`'s last block, or the section right before the footer; `PageSection variant="band"` marks itself `data-band` for the registry footer, and the static footer reads `ud-page-section-band`. Any other shape, such as a band two blocks deep or something between `main` and the footer, keeps the footer's rule. `APPROVED 2026-10-27 D-60`

**`card`** uses `{colors.surface-card}`, a `{colors.hairline}` boundary, `{rounded.lg}`, and `--surface-padding` inside (24px unset, 16px in `operations`). Runtime components use raised or card semantic roles so dark themes and the operations profile can adapt it. In `operations` no card has a border (`--card-border` is transparent) or a shadow: a card is one tone step off what it sits on, white on the canvas, `--panel-card` inside the work panel, a Dialog or a Sheet, where its fields turn white and the canvas hover and pressed steps come back. Tone never fills a card: it lives in a badge, an icon or a figure, and a card never holds another card in `operations` (a rule separates its sections instead). A title and its one action share the header's line (`CardAction`, `ud-card-header`), the action secondary or ghost. `APPROVED 2026-12-13 D-71`

### Lists and rows

A list someone works through, such as a job queue, is `ListRows` of `ListRow` (`list-row`, in `core`). `PROPOSED D-86` (Kaleb, Q2: "Title opens, controls work (Recommended)")

- **The press.** The title is the row's one press: a `<button>` (opens in the page, such as a peek) or an `<a href>` (opens a page) whose `::after` covers the row, so a press anywhere on it opens it. The check, the controls (ghost Pickers) and the actions ("•••") sit on top and work in place; a press on them never opens the row. It is not a `Pressable`: a press scale and an outside ring are wrong for a target stretched over a row (planner's reading). A row with nothing to open (a machine with its switch) has a text title: no press, no hover; its controls work in place. Its title keeps the Tab stop, the description and the keys (J, K, the ticks), and Enter or O open nothing. Static: `data-static` on the `ud-list-row` and its title a `<span class="ud-list-row-title" tabindex="0">`. `PROPOSED Δ-261` Having no peek to hold them, its controls stay in the Tab order after its title, and Space on its title presses its first control that works, where the list ticks nothing; in a context menu's trigger the menu is their route. `PROPOSED Δ-296` With a router, `linkAs` takes its link (`linkAs={Link}`), so an open never reloads the page (ban 17); it gets every prop the plain `<a>` title gets, and is read only with `href`. `PROPOSED Δ-262`
- **The look.** No line between rows (D-70: lists none), except on a phone: under 768px, where the list's rows stack (the list under 40rem), a row of two lines (its meta or controls under the title) takes the `--row-divider` above it, so one row's second line never reads as the next row's first; a list of one-line rows keeps space only. `PROPOSED D-118`, amends D-70. A phone list that is not ListRows takes `ud-divided` for the same line; `data-divided="always"` keeps it at every width. `PROPOSED Δ-295` Hover takes `--interactive-hover`, a press `--interactive-pressed`; the open row (`current`, `aria-current="true"` while its peek shows) keeps the hover tone; a ticked row takes `--interactive-selected`, a 2px `--interactive-selected-border` bar at its start and the checked box, never a colour alone. The ring is drawn inside the row, so a pane or a list that clips never cuts it off. Never the accent.
- **Layout.** One line from a 40rem list, at `--row-height` (44, 36 compact on a mouse); narrower, the title takes the first line and the meta and the controls the second. A meta item with `drop` leaves as the list narrows. `--row-inset` and `--row-radius` (0 by default) give an inset pill; `--list-row-padding-x` (16 by default) sets the row's edge. The "•••" keeps its room: on a mouse from 768px it shows on hover and on focus; on touch and under 768px it always shows (`PROPOSED Δ-160`).
- **The check, wave 4.** No check shows at rest and none keeps room (Kaleb: "the checkboxes  deefault dont appear. they use horizontal space and really breaks the view on hthe mobile ops queue"). On a mouse from 768px it shows on the row pointed at or focused by the keys, and on every row once one is ticked; the room opens on the whole list while the pointer or the keys are in it, so moving from row to row moves no title. A row with a leading icon or a 24px avatar swaps it with the check in the same box, so its title never moves; a row with none opens the check's room at its start, the row's height unchanged. The room opens at once, never by a width animation; the box fades in on `fast`. A custom check (the task tool's tick) is the row's own control and always shows. `APPROVED 2026-12-16 Δ-215` (amends D-86, D-87, D-88 and Δ-160) A row's check draws its ring round its 20px square, and where the row stacks with a second line the check sits on the title's line (`PROPOSED Δ-303`). A ticked row's tag sits on the card, so its tint never merges into the selected fill (`PROPOSED Δ-305`).
- **Selection mode.** On touch, and on any pointer under 768px, a long press on a row (500ms, the pressed tone while held, cancelled by a move over 8px or a scroll) ticks it and enters selection mode: every row shows its check and a tap toggles a row instead of opening it. The long press counts anywhere on the row, its status and owner included, and in selection mode a tap on a row's controls toggles the row too (they take no pointer there; the bulk bar holds the actions) (`APPROVED 2026-12-16 Δ-218`). The press opens neither the row nor the browser's menu; a right click on a mouse still opens the row's context menu. The mode ends when the ticks clear (the bulk bar's Clear selection, Escape) or on Back, which it holds a history entry for. A product may also enter it from a button ("Sélectionner"), through `selecting` and `onSelectingChange`. `APPROVED 2026-12-16 Δ-215`
- **Peek.** A row whose title is a button opens in the `Peek` (`peek`, in `core` from v5.0.0; its phone form is the Base UI Drawer), the record looked at beside its list. From 1024px it is an `<aside>` in its own column after the list, a 1px `--border` seam, no shadow, `--peek-width` wide and never under 360, resizable from 360 to 720 by its edge (the list kept at 22rem or more; the width kept per person); from 768 it floats over the list's end on `--surface-raised` with `--shadow-3` and `--overlay-border`, not modal and with no backdrop; under 768 it is the full-height `Drawer`. Docked and floating it is never a dialog, so J and K keep moving the list from inside it and the peek follows with no motion. A click opens it and moves the focus to its title; Enter or O leaves the focus on the row and says "Aperçu : <titre>"; Space keeps ticking; Enter on the row it already shows, or Open the page, opens the full record. Escape: an open popup first, then the peek (the focus back on the row's title), then the ticks. `?item=<id>` in the address: a link opens it, opening pushes an entry so Back closes it at every width, a step replaces. Its header (44): the position ("3 sur 41 · Commandes ouvertes"), Previous and Next (K and J), Open the page, Copy link, a "•••" slot, and Close, always (D-40). Docked, its header draws `--header-divider` under it, in line with the list's tab row; in the phone drawer it draws the same line once the body scrolls under it, none at rest. Its title takes the focus with no ring: a heading no one acts on. `PROPOSED Δ-288, Δ-289` Its body: the code in mono and the title (16/600), the hot properties as ghost Pickers, the facts in a dense `DescriptionList`, activity. What left the row lives here: the code, the client, the methods and the quantity. In on `standard` (16px and opacity), out on `fast`. Its own accent budget, at most one. `APPROVED 2026-12-16 D-96` (Kaleb, labels: "E. Show less (Recommended)"; amends D-20 and D-40), `APPROVED 2026-12-16 Δ-196, Δ-197, Δ-198` Two lists on one page share one peek: one `usePeek` above both, `listId` naming both (`listId={["jobs", "machines"]}`) and `ids` holding both lists' rows in page order, so a row of the second list opened while the first's shows replaces the entry and one Back closes it. `PROPOSED Δ-265`
- **Focus.** The list is one Tab stop, the highlighted row's title. The check, the controls and the actions are reached by the keys, the row's context menu (Shift+F10) and the peek. `tabStop="check"` makes the check the Tab stop instead (task rule 9). The title's description is the meta and the controls, so a screen reader hears "24 casquettes brodées, En retard, En production, Maya".
- **Highlight and ticks.** J and K (or the arrows) move a highlight, which is apart from the ticks: J and K never tick and a tick never moves the highlight, nor the peek that follows it. A click on the title sets the highlight; a press on the check, a Shift or Ctrl tick and hover never do. Tab onto a check (`tabStop="check"`) makes its row the highlighted one. When the highlighted row leaves, the highlight moves to the next row, else the previous. `PROPOSED D-87`
- **Selection.** `useSelection` (`use-selection`) holds the ticks: a click on the check, X or Space toggles a row and sets the anchor; Shift+click, Shift+X or Shift+Space ranges from the anchor to the anchor's state; Shift+J or K extends; Ctrl or Cmd+A ticks the page; Ctrl or Cmd+click on a button title toggles (a link title keeps the new tab). A filter drops ticked rows that leave the list; paging keeps them. "Select all 312" switches to every row of the query, less the ones unticked after. The count is said in a polite region. `PROPOSED D-87` A visible "Tout sélectionner" (`ListRowsSelectAll`) beside the selection's count ticks the page; Ctrl or Cmd+A does the same. It shows only once a row is ticked (Kaleb, 2026-12-18), is checked when the page is, mixed when part is, and a press on a full page clears it; cleared from the box itself, it stays until the focus leaves it. `PROPOSED Δ-264`
- **A row that cannot be ticked.** `unselectable="Non payée"` on a `ListRow` disables its check, describes it by the reason, and shows the reason in the meta's place whenever the checks show (Δ-215's rules); X, Space, a Shift or Ctrl press, a tap in selection mode and a long press tick nothing and say the reason in the polite region. Its title opens as any row's. The caller leaves its id out of `useSelection`'s ids, so Ctrl or Cmd+A, a Shift range and "Select all 312" skip it. Static: `ud-list-row-unselectable` after the title, the check `disabled` and described by it. `PROPOSED Δ-263`
- **Bulk bar.** `BulkBar` (`bulk-bar`, in `core` from v5.0.0; its "•••" is a Menu) shows only while rows are ticked: floating at the foot of a list's pane (`placement="float"`), in a table's view bar (`placement="bar"`). The count, "Select all 312" when it applies, up to 3 ghost actions from 768px (1 below), "•••" with the rest and the destructive ones last, a ghost close. A pane too narrow for it moves its actions into "•••" one at a time, then "Select all" (`APPROVED 2026-12-14 Δ-159`). An action applies at once with its undo toast and clears the ticks; Undo puts back the values and the ticks; a delete, an invoice or money confirms first (D-77). Below 768px it is fixed to the screen's foot and lifts the toasts above it. While it floats it sets `--bulk-bar-room` (its height, 16 above and below it, the safe area) on the list named by `listId`: the rows keep it as their scroll margin, so J and K never bring a row under the bar, and under 768px the list keeps it as its padding. Never the accent; it never takes the focus when it shows. `PROPOSED D-87` (Kaleb, Q3: "Apply now, 8s Annuler toast (Recommended)")
- **Static twin.** `ud-list-rows`, `ud-list-row`, `ud-list-row-check` (a native `ud-checkbox`; a ticked one fills its row by `:has`), `ud-list-row-title`, `ud-list-row-meta`, `ud-list-row-controls`, `ud-list-row-actions`, and `ud-list-group` on `<details>` with `ud-list-group-toggle` on its `<summary>`. No range, no bulk bar and no J and K: those need script (see "Static pages"). The check hides at rest and shows on the row pointed at, and on every row once one is checked (`:has`); a row with `data-lead` swaps its `ud-list-row-lead` icon for it, and stacked sets its meta under the title's text. A static page has no long press, so on touch and under 768px its checks always show, with their room: a known limit. The peek's twin is `ud-list-detail` (see "Static pages"). `APPROVED 2026-12-16 Δ-215, Δ-202`

### Data tables

A table of records people compare, sort and act on is `DataTable` (`data-table`, not in `core`: it adds `@tanstack/react-table` ~9.3.1 and `@tanstack/react-virtual` ~3.14.34, and `@base-ui/react` through its menus). It draws with `Table`, so the lines, the header and the fills are Table's. `APPROVED 2026-12-14 D-89`

- **The press.** A table row has no press (rule 2). It opens from its title cell (`rowTitle`): a link with `rowHref` (your router's link through `linkAs`, ban 17) or a button with `onOpen`, each with its own press and ring, a `--touch-target-min` box (44 on touch, 32 on a mouse in operations). The check, the cell Pickers and the trailing "•••" work in place; the other cells hold figures people select and copy. Planner's reading of Kaleb's Q2 ("Title opens, controls work (Recommended)"): the stretched title is for lists, since a cell's `::after` cannot cover a row whose first cells are sticky. `currentRow` marks the row the peek shows, as ListRow's `current`: its title `aria-current="true"`, its row `data-current` with the hover tone kept (a ticked row keeps its fill), a `Highlight` frame in forced colours (Δ-218), and `current` on its ListRow in the phone list. `PROPOSED Δ-268`
- **Columns.** TanStack column defs with `meta`: `label`, `numeric`, `sticky: "start"` (with a `width`), `hideable`, `width`, `minWidth`, `aggregate: "sum" | "count"`. One column sorts at a time from its header's ghost button; a numeric column starts highest first. On a mouse an unsorted column's ⇅, and the edit grid header's menu chevron, show on the header's hover or focus; the sorted arrow always shows. `PROPOSED Δ-301` `columnVisibility` hides columns; the grouped column hides, as each group heading names it.
- **Groups.** One column. Each group heading is a body row at `--row-height` (Δ-60) with its fold button, the count and the sums of the `aggregate` columns, on `--muted`, sticky under the header outside virtual mode. Groups keep `meta.groupOrder`, so a sort never moves a group.
- **Selection.** `useSelection` draws the check column, the check `--control-height` (32 on a mouse, 44 on touch and under 768px); TanStack's row selection is not used, so a list and a table share one model. Shift+click or Shift+Space ranges in the order shown; Escape clears the ticks when no popup is open. A ticked row shows the checked box and `data-state="selected"` (`aria-selected` is not valid on a plain table row). No J and K in tables; the edit grid's keys are its own (see "Boards and grids"). On a mouse from 768px a table's checks rest hidden, as a list's: the row pointed at or focused shows its own, every row once one is ticked, the header's on the table pointed at; only the box fades, so the column keeps its width. Touch and phones keep them shown. `PROPOSED Δ-300` (extends Δ-215)
- **Sticky parts.** The header and the `sticky: "start"` columns take the fill under the table, so the bare canvas shows no white strip (wave 1 issue 3): `--background` on the canvas, the work panel's `--card` in the operations app shell, `--surface-raised` in a Dialog, a Sheet or a Drawer, the card's own fill in a Card; `--table-fill` on an ancestor wins. The last sticky column draws a 1px line once the table has scrolled sideways. Static twin: `ud-table-sticky`, `ud-table-sticky-columns` on the table, `ud-table-sticky-start` and `ud-table-sticky-edge` on the cells.
- **States.** `loading` draws skeleton rows at `--row-height` and says "Chargement" once, their bars on `--secondary`, one step off the canvas, the work panel's card and a card, and none in the check and "•••" cells; `empty` draws an `EmptyState` in a full-width cell by cause: `no-results` ("Effacer les filtres"), `nothing-yet` (the create action), `error` ("Réessayer"). A loading or empty table draws no select-all box. `page`, `pageCount` and `onPageChange` add `Pagination` under the table; `onLoadMore` adds "Afficher 100 de plus".
- **Phones.** Under 768px, with `mobile`, the rows become `ListRow`s, 25 a page with the phone `Pagination`, in the desk's order (grouped, the groups' `meta.groupOrder` first, then the sort); `mobilePage` and `onMobilePageChange` keep the page in the address. A grouped table keeps its group headings there, with their counts and the desk's fold; `mobile(row, context)` hears the grouping, so a row leaves out the column its heading names, and `groupHeadingLevel` sets the headings' level (2 by default). `PROPOSED Δ-302` Only the layout that fits mounts (`ResponsiveCollection mount="one"`), so a long table is never built twice.
- **Pagination.** `Pagination` (`pagination`, in `core`) writes the `ud-pagination` markup: from 768px Previous, the numbers with gaps (1 … 4 5 6 … 12), Next; under 768px one line, "Précédent", "Page 5 sur 12", "Suivant". Links with `href(page)`, buttons with `onPageChange`; the current page `aria-current="page"` in ink on the selected role; an end with nowhere to go `aria-disabled`. `APPROVED 2026-12-14 D-95` (Kaleb, 2026-12-12: "Previous, Page 5 of 12, Next (Recommended)")
- **Virtual rows.** Past `virtualizeAt` rows (1,000), on a fine pointer from 768px, only the rows in view render, plus 10 above and below and the row that holds the focus, between two spacer rows (`<tr aria-hidden="true">`), so the table keeps its native semantics, the sticky header and the sticky columns. `aria-rowcount` on the table and `aria-rowindex` on each row give the place. Rows are measured; the estimate is `--row-height`, so 36 and 44 both work and a density change measures again. `table-layout: fixed` with the columns' widths, so columns do not move as rows change. The region needs a height (the page's pane); it is never taller than the viewport. `APPROVED 2026-12-14 D-89`
- **Virtual limits.** Find in page and print see only the rendered rows (export is the product's); cells do not wrap; the sticky group heading does not follow in virtual mode; a range and "Select all" act on the data, not on the rendered rows; on a coarse pointer from 768px the table pages 100 rows at a time instead, and under 768px the phone list pages 25.

### Keyboard

`useShortcut` (`use-shortcut`) is the one way a component binds a key. `PROPOSED D-88`

| Key | Does |
|---|---|
| J or Down, K or Up | next or previous row (highlight and focus; from the peek, the highlight alone) |
| Home, End | first, last row |
| Enter, O | open the highlighted row |
| X, Space | tick the highlighted row (Space only where rows can be ticked) |
| Shift+X, Shift+Space, Shift+J or K | range from the anchor |
| Ctrl or Cmd+A | tick the page |
| Escape | the open popup, then the peek, then the ticks, one per press |
| T | fold the highlighted row's group |
| S, A | the status or the owner Picker, for the ticked rows, else the highlighted one |
| Shift+F10, the menu key | the row's context menu |
| F | "+ Filter", or the Filters drawer under 768px (see "Filters and views") |
| Ctrl or Cmd+K | the command menu, from any screen and any field (see "Command menu") |

A single key (a letter, with or without Shift) never fires while typing in a field, with Ctrl, Alt or Meta held, during IME composition, while a dialog, a menu or a listbox has the focus, or with `data-single-keys="off"` on `<html>` (see "Appearance"). A handled key calls `preventDefault`, so a page's own shortcut on the same letter yields to the list. Space is the platform's key for a tick, so it still works with single keys off (planner's reading).

### Filters and views

A list's filters are chips that exist only while set, and the state lives in the address. `APPROVED 2026-12-14 D-90` (Kaleb, labels: "E. Show less (Recommended)"; Kaleb said AI-built screens tend to show too much)

- **Nothing set, no bar.** With no filter set the list shows no filter bar: "+ Filter" (ghost, a plus icon, the F key) sits in the toolbar. Choosing a field in its Menu opens that field's value Picker at once; a chip whose Picker closes with nothing chosen goes away and the focus goes back to "+ Filter".
- **The chip.** `FilterChip` (in `filter-bar`) is 32 high on a mouse (44 on touch and under 768px) with `--radius` outer corners and four parts a 1px gap apart: the field (text), the operator (a Menu: "is", "is not"), the value (a Picker, several choices: "In production", or "2 statuses" past one) and the remove (an IconButton named for its field, "Remove Status filter"). Each part is on `--secondary` and takes its hover and pressed steps; the operator and the remove rest in the quiet text colour and take the ink on a step, because the quiet colour falls under 4.5:1 on the hover step (slice's reading). Never the accent.
- **A single field.** A field the server reads with one value and no "is not" is `single`: one value, "is" as plain text (operators are English in every language: "is", "is not", each word marked `lang="en"` on a page in another language). Its chip keeps the operator's segment, `<span class="ud-filter-chip-op" data-fixed>`, which takes no hover and no press, so every chip reads field, operator, value; its Picker takes one value and closes on the choice, and the drawer's row does the same. `readViewState` gives it its first value and "is": an address's "is not" or extra values are dropped. `PROPOSED Δ-281`
- **The view bar.** From 768px a set filter shows the view bar, 44 high, with the chips, "+ Filter" and "Clear" (ghost); "Clear" takes every chip and the bar away and gives the focus to "+ Filter". Every change applies at once, never with an Apply button, and the rows left are said politely ("12 jobs").
- **Under 768px.** The bar and "+ Filter" hide; "Filters (3)" (ghost) in the toolbar opens a bottom Drawer: one row per filter (its label, the operator as a NativeSelect, a field Picker, remove), "+ Add filter", the display options when the page has them, then "Clear" and "Done". Changes apply live, so "Done" only closes. `APPROVED 2026-12-14 Δ-152` (amends Δ-107)
- **What is a filter.** A field people split by every day, such as the status or the method, is a filter or a group, never a label on every row ("Labels on a row"). The job queue's Method filter is a chip, which replaced its toolbar picker.
- **The address.** `view-state.ts` (installed with `filter-bar`, no React) reads and writes a list's own params and keeps every other one: `status=hold,production` (several values), `status=!done` ("is not"), `q` (the search), `sort=due` or `sort=-due` (descending), `group`, `cols`, `view` and the page number, whose name the page sets (`pg` where the app routes by `page`). A value holding `,` or a leading `!` is escaped. A filter, the search, the sort or a display change replaces the history entry; a view switch pushes one, so Back returns to the previous view, not to every keystroke. `browserAddress()` is the adapter for a page without a router; a product passes its router's (README has the Next.js App Router one). A link, a reload, Back and Forward all keep the state.
- **Search.** `Search` (`search`, in `core`) is one field that finds within a list: a `role="search"` form around an Input of type search, the magnifier drawn by the wrapper, a clear button ("Effacer la recherche") while it holds text, Escape empties it and keeps the focus; an empty field lets the page have Escape. Every keystroke applies. It renders `ud-search`, the static twin. `APPROVED 2026-12-14 D-95`

### Saved views and display

A list or a table a person comes back to has views: the product's built-in ones (All jobs, Mine, Overdue), the person's own, and shared ones. A view holds the filters, the search, the sort, the group, the visible columns and the page's switches; its storage is the product's (`ViewStore`). `APPROVED 2026-12-14 D-91`

- **The address.** `useViewState` (`use-view-state`) keeps the working state in the address: `view=` alone while the view is as saved, the whole state beside it once changed, so a link, a reload and Back show what the person saw. A filter, search or display change replaces the history entry; a view switch adds one.
- **The tabs.** `ViewTabs` (`saved-views`) shows the views as link tabs in a `nav` named "Views", so a view opens in a new tab. A changed view shows a 6px dot and the hidden words "modifications non enregistrées", and one ghost "Save view". A ghost "•••" holds Save for everyone (where the product allows it), Save as new view, Discard changes, Rename, Duplicate, Set as default and Delete, which confirms first. A built-in view is only saved as new. "+" names a new view. Views past the width scroll sideways, and the edge that hides views fades (`--space-8`), the start too once scrolled. `PROPOSED Δ-316`
- **Display.** `DisplayOptions` (`display-options`) is one ghost "Display" button (Shift+V) at the end of the view bar: Group by and Sort by as native selects with Descending, the page's switches, the visible properties as a ToggleGroup, then Reset and Set as default, which saves the display into the view. Under 768px the same rows are a section of the filter bar's Filters drawer (`FilterDrawer`'s slot) as on the job queue, or their own Display sheet beside the view tabs, as on the production table. Density is never a display option: it is the Appearance setting (D-70).

### Tabs and link tabs

Two looks, one rule: tabs that switch the sections of a page or a record are the underline look; a choice of a few views of the same data is a segmented control ("Choosing one of a few"). `APPROVED 2026-12-14 D-92`

- **Underline.** `TabsList variant="underline"` (Base UI Tabs since v5.0.0, D-109): a bar 44 high with a hairline at its foot; each tab 14/20 at weight 500 with 12 inline padding and its hover and pressed tones on a box `--control-height` high (32 on a mouse, 44 on touch) with `--radius` corners. The current tab is the ink at weight 600 over a 2px `--interactive-selected-border` bar; a hidden bold copy of its label (from string children, or `text`) holds its width, so nothing moves when it becomes current. Left and Right move and activate. Disabled tabs take the disabled roles. Past the width the bar scrolls sideways and keeps the current tab in view. Never the accent. It is `TabsList`'s default from v5.2.0; `variant="track"` is deprecated and goes in v6.0.0. A `TabsList` restyled with a grid or a fill is a choice of views, which is a segmented `ChoiceGroup`: the checker warns (`tabs-as-choice`). `PROPOSED Δ-315`
- **Link tabs.** `LinkTabs` (`link-tabs`, in `core`) is the same look as a `<nav>` of links, the current one `aria-current="page"`, each link a Tab stop that opens as a link does (a middle click opens a new tab). Use it when each section has an address of its own; tabs that switch panels in place are `Tabs`.
- **Static twin.** `ud-link-tabs` on the `<nav>` and `ud-link-tabs-item` on each link, `data-text` holding its label. `TabsList variant="underline"` renders the same classes on its tabs, so the two read one stylesheet. In forced colours the current one is filled with Highlight, as a selected tab is (Δ-118).

### Feedback primitives

Five primitives carry the feedback floor, Progress among them since v4.2.0. They are part of `core`: an application cannot meet the feedback model in [`udesign-contract.md` "Feedback"](https://github.com/7KMANN/udesign-docs/blob/v0.9.0/standards/design/udesign-contract.md) (owned by `udesign-docs`, version-independent) without them, so they are not optional extras.

- **Spinner** (`spinner`) - a busy indicator for an action in flight. Under reduced motion it stops turning and stays visible, because the state has to survive the animation being removed.
- **Skeleton** (`skeleton`) - a loading placeholder, sized to the content it replaces. A fallback of a different height causes a jump on arrival, which reads worse than the pause it replaced. Where only phrasing content may go, inside a button, a link or a line of text, it is drawn on a span: `<Skeleton render={<span className="inline-block h-4 w-16" />} />`. `APPROVED 2026-10-26 D-58` (`render` in place of `asChild`: `APPROVED 2026-12-16 D-109, Δ-239`)
- **Progress** (`progress`) - how far a known amount of work has gone, such as an upload or the sizes received: a bar 6px high on the Slider's track, its fill on `--interactive-selected-border` at 3:1, and the value in words, beside it or in `valueText` ("18 tailles reçues sur 24"), never the bar alone (ban 11). Without a value it is indeterminate: a third of a fill travels the track, and it rests full and faded under reduced motion. A wait inside a control stays a Spinner in that control. It renders `ud-progress`, the static twin. `APPROVED 2026-12-14 D-95`
- **EmptyState** (`empty-state`) - what a list or a search shows when it has nothing, by its cause: `no-results` (a filter or a search left nothing: "Aucun résultat" and the secondary "Effacer les filtres"), `nothing-yet` (never held anything: the create action, the one place it may be the screen's accent) and `error` (could not load: "Chargement impossible" and the secondary "Réessayer"). Each cause has its icon, drawn bare at 24px in the muted text, with no disc (`PROPOSED Δ-307`). A no-results action says what it clears: the filters, or the search (`clears="search"`, "Effacer la recherche") when only a search is set (`PROPOSED Δ-308`). At most one action. In `operations` there is no dashed outline and no sunken fill: the words sit on the surface and the title takes the body's strong style, not the display font (Kaleb: "No border ever, tone in content (Recommended)"); `presentation` keeps its sunken box. `DataTable` passes its `empty` cause through. It renders `ud-empty-state` and its parts. `APPROVED 2026-12-14 D-95`
- **Pressable** (`pressable`) - a clickable card or list item. Renders a real button, so Enter, Space, focus, and the accessible name come from the platform instead of from a div with an `onClick`. Uses the subtle press scale; the control scale reads as a layout bug across a full-width surface. A row that holds controls is a `ListRow`: its title is the one press, stretched over the row; its controls sit on top and work in place (see "Lists and rows"). `PROPOSED D-86`

Nothing empty takes room. An idle live region, a `role="status"` or `role="alert"` waiting for its words, stays in the page so a screen reader hears them when they arrive, but it is never a child of a container with a gap, where even empty it takes one. Render it after the stack, or space the blocks that render with their own margins, and put the margin on its words, not on the region. The same holds for any element that can be empty, such as a count with nothing to count: render nothing. `APPROVED 2026-10-26 D-51`

`Button` carries the same floor directly: `pending` reports `aria-busy`, sets `aria-disabled="true"` instead of `disabled` so focus stays on it, ignores clicks, Enter and Space until it settles, and swaps in a spinner after `--motion-delay-indicator` while preserving its width. `APPROVED 2026-12-13 D-73` Every interactive primitive here has a pressed state - a control that changes nothing on press is the single most common failure in machine-written UI.

A pending `Button` keeps its accessible name: its label turns transparent, never `visibility: hidden`, which would remove it from the accessibility tree. A screen reader hears the action and that it is busy, and a pending button needs no `aria-label` of its own. `APPROVED 2026-10-26 D-39`

An `Alert` is part of the page: a notice shown with the page, such as a closed shop or a product's note, is met in reading order and announces nothing. Only an alert whose appearance is the news is a live region: `live` (`role="status"`) for a result, such as an order sent, and `live="assertive"` (`role="alert"`) for an error that stops the work. `APPROVED 2026-10-26 D-48`

An `Alert` keeps its tone's surface and border in every form: it is not a card (D-71). `APPROVED 2026-12-13 Δ-115`

- **Icon.** `icon` draws the tone's fixed icon first, the one Badge B and a toast show (D-72), so a tone has one icon everywhere; an alert never brings its own.
- **Actions.** `AlertActions` under the text holds one or two compact `secondary` or `ghost` Buttons, never the accent (an alert repeats, rule 5). On a tone's tint they take the alert's own ladder (rest on `--card`, press on `--secondary-pressed`), so they read on every tone.
- **Dismiss.** `onDismiss` adds a ghost close in the top-right corner, named "Fermer" or "Close" after the nearest `lang`; the text keeps clear of it. The caller removes the alert, and the focus moves to the next control, never back to the top of the page. An error that must be fixed has no dismiss.
- **Flush.** `flush` runs the alert edge to edge across a card or the top of a page: full width, square, the lines above and below only.
- **Static twin.** `ud-alert` with `ud-alert-icon`, `ud-alert-actions`, `ud-alert-dismiss` and `ud-alert-flush`; `dist/ud-static.js` runs the dismiss (see "Static pages").

### Dialogs and sheets

`DialogContent` and `SheetContent` put a close button in the top-right corner. While the dialog's action runs, `closeDisabled` disables it. `hideClose` removes it, for a dialog whose footer already offers the way out, such as a Cancel button. Neither prop touches Escape or a press outside: both still call `onOpenChange(false)`, and the caller decides there, ignoring the close while its action runs. `APPROVED 2026-10-26 D-40`

Only the title row keeps clear of the close button. `DialogTitle` and `SheetTitle` reserve its width, and its height where the padding is tight (operations), so the description and anything placed in it run the full width, out to the footer's edge. Without a close button (`hideClose`) the title reserves nothing. `APPROVED 2026-10-26 D-41` The close button is a `--control-height` square (32px on a mouse in `operations`), and the title's room is computed from that height, so it holds at 32, 40 and 44. `APPROVED 2026-12-13 D-69, Δ-80`

In `operations` a dialog's title is `--text-h2`, and an `Alert`'s title is the body size in both designs, so a dialog's name outranks an error inside it; a sheet's title and the drawer's keep `--text-h3`, and so does a dialog in `presentation`. `PROPOSED Δ-290`

Sizes, motion and corners (wave 2, v4.1.0, unreleased). `DialogContent` takes `size`: `sm` 320, `md` 480 (the default, from 512), `lg` 640, and the mobile inline size on a phone, whichever is narrower. A dialog enters on `standard` (opacity, and scale from 0.98) and leaves on `fast`; a sheet slides from its edge on `standard` and leaves on `fast`; the backdrop fades with them. The keyframes (`css/registry.css`) animate the `scale` and `translate` properties and keep no fill, so an open dialog or sheet carries no transform and Radix unmounts it when the leaving one ends; under reduced motion both are 0ms and it still unmounts. A bottom sheet rounds its top corners and a top sheet its bottom ones at `--radius-lg`; a side sheet stays square, flush with the screen's edge. A `SheetContent` with no description passes `aria-describedby={undefined}`, so nothing points at a missing id. From `sm` the footer is a row that wraps when its buttons do not fit (a long French confirm in a 320 dialog): the last button goes above the others, as the phone's column puts it on top, and the content never passes the dialog's edge (`APPROVED 2026-12-13 Δ-133`). `APPROVED 2026-12-13 D-81, Δ-113, Δ-125`

From v5.0.0 (wave 5, unreleased) `Dialog`, `Sheet` and `ConfirmDialog` are on Base UI (`ConfirmDialog` on its AlertDialog). The sizes, words, corners and footer hold. They move by a transition on `data-starting-style` and `data-ending-style` instead of the keyframes: the same durations and easings, the scale and the slide under `motion-safe` only, so reduced motion fades them; nothing transforms an open one, and Base UI unmounts it when its exit ends. The caller decides a close in the root's `onOpenChange(open, details)`, from `details.reason`, and keeps it open with `details.cancel()`; `initialFocus` and `finalFocus` say where the focus goes in and where it goes back when the trigger has gone. `APPROVED 2026-12-16 D-109, Δ-225, Δ-226` The keyframes stayed in `css/registry.css` for the showcase's frozen v4 copies; v5.1.0 removes them with those copies and the showcase's Radix packages (`PROPOSED Δ-280`).

**Confirm, last.** Kaleb, 2026-12-16: "Neutral confirm, only when it can't be undone (Recommended)". A step that can be undone applies at once with the undo toast and its 8s Annuler, with no confirm ("Toasts and undo"): Mark printed, Resolve. Kaleb, 2026-12-17: "Confirm for steps that close or finish (Recommended)": a confirm replaces the instant undo when a step closes, finishes or hands something off (closing a Boutique, finishing an order, sending to production), when others see the effect at once, or when a warning must be read first; small everyday edits keep the quiet undo. Such a confirm is the neutral one (`tone="neutral"`), and a delete stays red (`PROPOSED D-117`, amends D-115). A step that cannot be taken back, or that sends something outside the app, and deletes nothing gets the neutral confirm (`tone="neutral"`): Place order, Merge; by the same rule an invoice, a payment or a refund. Deleting stays red: a delete with no trash gets the destructive confirm, and a NocoDB delete always does; a thing that goes to a trash gets a plain confirm (`tone="trash"`). `ConfirmDialog` is `role="alertdialog"`; a press outside does nothing. Its title is a statement ("Supprimer 3 commandes", "Passer la commande") and the confirm repeats it, never "OK". The confirm is `destructive` (the default), `secondary` with `tone="trash"`, or the accent with `tone="neutral"`, the dialog's one accent, with `pending`; Cancel is outline and takes the focus in every tone. While `onConfirm` runs the dialog holds (D-40); it closes when it resolves and stays open with the error in an inline `Alert` when it rejects. A refusal can say more than its message: `refusal` draws what that `Alert` holds under its title from the value as thrown, the causes, a link and a way forward in `AlertActions` ("Recharger"), with `retry` to run the confirm again and `close` to leave; one that returns nothing keeps the message line (`PROPOSED Δ-278`). A confirmed action does not go on the undo stack. `APPROVED 2026-12-13 D-81` `APPROVED 2026-12-16 D-115` (amends D-81: the neutral tone, and a step that deletes nothing no longer confirms in red)

**Drawer.** A bottom sheet for a phone task with a few fields (report a problem, add a note), on Base UI's Drawer: a swipe down closes it, as do Escape and a press on the backdrop; it can rest at snap points; a focused field stays above the software keyboard. At most 85svh, full width on a phone and at most 640 above, top corners `--radius-lg`, on `--surface-raised` with `--shadow-3`, a grab handle, at `--z-modal`. It moves by its top offset, never a transform, so nothing opened inside it is clipped: a `Menu`, a `Picker`, a `Select` or a `Tooltip` portals to `<body>`, where Base UI keeps a popup inside the drawer's focus trap as its child (`APPROVED 2026-12-13 Δ-129`), and a toast fired while it is open renders in it. A `Sheet` stays the panel for a desk, the navigation and anything that is not a short phone task. `APPROVED 2026-12-13 D-80` `size="full"` takes the whole height less the top safe area, with the handle, and a swipe down still closes it: the peek on a phone, and a record opened from a list there. `APPROVED 2026-12-16 Δ-199`
**Static twins.** `ud-dialog`, `ud-sheet` and the confirm form, on a native `<dialog>` with `dist/ud-static.js` (see "Static pages"). The `Drawer` has none: a static page uses the bottom `ud-sheet`. `APPROVED 2026-12-13 D-83, Δ-114`

### Overlays

Wave 2 (v4.1.0, unreleased) builds new overlays on Base UI (`@base-ui/react` ~1.9.0) while `Dialog`, `Sheet`, `Select` and `Tooltip` stay on Radix until v5.0.0. One rule, built once in `use-overlay` so no screen has to know it (`base-ui-spike.md` section 4): a Base UI popup opened inside an open `Dialog` or `Sheet` portals into it (the host gives its element through a context; without one, the popup's hidden anchor finds the dialog it sits in, skipping dialogs Base UI owns), it is positioned `fixed`, and the first Escape closes the popup, not the dialog under it. `DialogContent` is centred with `inset-0 m-auto h-fit`, never a translate: a transformed ancestor clips a fixed popup, so an open dialog carries no `transform`, `translate` or `scale`. Every overlay copies the `data-scenario`, `data-density` and `data-density-default` of the region it was opened from onto its own root, since a portal leaves that region. Base UI parts compose with `render`, Radix parts with `asChild`. `APPROVED 2026-12-13 D-76` (until v5.0.0; see the next paragraph)

From v5.0.0 every overlay is on Base UI and composes with `render`. A registry `Dialog` or `Sheet` is a Base UI host, as the `Drawer` is: a popup opened inside it portals to `<body>`, beside it, and Base UI keeps it a child of the dialog for the focus, a press outside and Escape, so nothing hides it and one Escape closes the topmost layer only. Inside a dialog that is not Base UI's (a consumer's own on Radix) a popup still portals into it. The toast slot and the region's attributes are unchanged. `APPROVED 2026-12-16 D-109, Δ-227`

The shared surface: `--popover` for popups (Popover, Menu, Picker, Tooltip, Toast) and `--surface-raised` for Dialog and Sheet; one edge, `--overlay-border` (presentation's border colour; transparent in operations light, whose `--shadow-3` draws the ring; `--border` in operations dark, where the ring alone is 1.21:1 on the dimmed page); `--shadow-3`; `--radius-lg` for popups, dialogs and `SelectContent`, `--radius` for items and the tooltip. Stacking: `--z-sticky` 10, `--z-toast` 40, `--z-modal` 50, `--z-popover` 60, `--z-tooltip` 70, so a list opened in a dialog shows above it. Inside a popup, hover and pressed take the panel's ladder, as in a dialog. `APPROVED 2026-12-13 Δ-108`

**Tooltip.** A short label for a control, never anything interactive. It opens after `--motion-delay-tooltip` (400ms, read once) on hover, at once on keyboard focus, and without the delay for 300ms after a neighbour's closed; never on touch. `<Tooltip shortcut="mod+k">` shows the keys as a `KbdGroup` after the label and names them in `aria-keyshortcuts` on the trigger. A `Tooltip` with no `TooltipProvider` above brings its own; a `TooltipProvider`'s `delayDuration` sets the delay of every Tooltip under it that sets none of its own. `--radius` corners (6px operations, 10px presentation). `APPROVED 2026-12-13 D-82` An `IconButton` names itself in one by default: its `label`, with `shortcut` when it has one; `tooltip={false}` gives the bare button, where the words already show or the button sits in a Tooltip of its own. A disabled one shows none. Its tooltip repeats the button's name, so the button does not point at it with `aria-describedby`: a screen reader says the name once. From v5.0.0 the Tooltip is Base UI's: the delay is `delay` on the provider, the root or a trigger (v4's `delayDuration` still maps to it), the 300ms after a neighbour is `timeout`; hover opens it on a mouse only, and focus only when it is a keyboard's. It keeps `role="tooltip"` and describes its trigger while open. `APPROVED 2026-12-16 Δ-229`

### Menus and pickers

A list of actions is a `Menu`; the menu of a row or a card is a `ContextMenu` with the same items; a value chosen from a list is a `Picker`, with its search inside the popup; a field that types to find its value, in a form, is a `Combobox`. A box that is not a list is a `Popover`. `APPROVED 2026-12-13 D-78, D-79`

- **Items.** `--control-height` high (32 on a mouse in `operations`, 44 on touch and below `md`), a 16px icon column, 8px between the parts; a second line grows the item to 48. The active item takes the hover step and a press the pressed step, on the panel's ladder. A disabled item stays focusable with `aria-disabled` and says why on its second line. No accent and no input in a menu. A destructive item goes last, after a separator, in the danger ink. A shortcut shows as a `Kbd` at the item's end, on a fine pointer only.
- **Modal.** Menus, context menus and pickers are modal: a transparent backdrop takes the press that closes them, so that press never lands on the row or the cell under them, and the page does not scroll under them. A `Popover` and a `Combobox` are not. A press on an item or an option inside a row never opens the row (Q2, "Title opens, controls work").
- **Context menus.** A right click, Shift+F10 or the menu key on the focused row, or a long press on touch (500ms), except in a list with a selection, where a long press ticks the row (`APPROVED 2026-12-16 Δ-215`). On a ticked row the menu acts on every ticked row and names the count ("Déplacer 3 travaux vers"). Every action is also on the record's menu or the bulk bar. Focus returns to the row. A page that reads the row from the event reads it on `touchstart` too: a long press opens on the menu's own timer, and iOS sends no `contextmenu`. A right click on the open menu is the menu's: no browser menu draws over it.
- **Pickers.** Triggers: `chip` (a row, a cell, a toolbar), `ghost` (a property in a peek, full width) and `field` (looks like `Input`). The panel is 240 to 320 wide, the search on top. One choice closes on the pick; several stay open, and the trigger shows the count ("3 sélectionnées"). The chosen options come first when it opens and never move while it is open. Every pick applies at once and never confirms; a change the page refuses goes back where the person sees it. Picking what is already chosen changes nothing: no call, no toast. A "Créer « … »" row shows when nothing matches, only where the page can create. Loading keeps the options; its spinner waits `--motion-delay-indicator`. Words follow `<html lang>`.
- **Phones.** Below `md` a `Menu`, a `ContextMenu` and a `Picker` open as a sheet on the bottom edge: full width, top corners `--radius-lg`, a backdrop, a grab handle, at most 70svh, 44px items and the safe area below. It is the same popup, pinned to the edge, so the keys, roles and focus return stay. A `Picker` opened by touch keeps the keyboard down until the search is tapped. A `Popover`, a `Tooltip` and a `Combobox` stay anchored. `APPROVED 2026-12-13 D-80`
- **Links.** An item that opens a page is `MenuLinkItem`, with the router's link (ban 17). `PROPOSED Δ-272`
- **A second line and a detail.** A `Picker` option may carry a quiet second line under its label (`description`, what tells two options apart, such as a carrier's service), which describes the option and grows it to 48 as a menu item's does, and a quiet `detail` at its end in tabular figures (a date, a total), read in its name after the label. `PROPOSED Δ-271`
- **Kbd.** 20px high, 12/16 at weight 500 with tabular figures, `--radius-sm`, on `--muted` with `--kbd-border`. A Mac shows its symbols (⌘ ⌥ ⇧); elsewhere the words, in French "Ctrl", "Alt", "Maj". It is decoration (`aria-hidden`): the control carries `aria-keyshortcuts`. Static twin: `ud-kbd`, with `ud-kbd-group` for keys pressed together. `APPROVED 2026-12-13 D-78`

### Command menu

Everything the app can do is one Ctrl or Cmd+K away: go to a screen, create a record, act on what is in front of the person. `APPROVED 2026-12-14 D-94`

- **One owner.** `CommandMenuProvider` (`command-menu`, in `core` from v5.0.0) is mounted once at the app root and owns Ctrl or Cmd+K, from any screen and any field. The key is never reused for a filter in the page. A visible button may open it (`useCommandMenu().open()`); the job queue shows none (planner's reading).
- **What it lists.** Screens add their commands while they are mounted (`useCommands`), and the screen in front says what it acts on (`useCommandContext`: the highlighted job, or the ticked ones, "3 jobs"). The groups, in order: Recent (the last 5 run, on an empty query only), Actions for the context (a chip in the field; Backspace on an empty field drops it), Go to, Create, then the product's groups. Empty groups hide; at most 50 rows.
- **Finding.** Every key filters: accents and case are ignored, a word start ranks above a match inside a word, the label above the keywords (codes, the other language's words). A server search runs 150ms after the last key; a "Recherche…" row while it waits, a "La recherche a échoué. Réessayer" row when it fails.
- **Keys.** Up and Down move and wrap; Enter runs and closes, or opens a sub-list ("Changer le statut…"); Escape leaves a sub-list, then closes. Tab stays in the field. On close the focus goes back to where it was, or to the new page's heading after a Go to.
- **An action runs after the menu closes**, so its toast and its undo land on the page (see "Toasts and undo"). Archive applies at once with "Annuler"; a delete, an invoice or money confirms first, never from the menu alone (Kaleb: "Apply now, 8s Annuler toast (Recommended)").
- **Look.** A modal in the top third, `min(720px, 100vw - 32px)` wide; the field 48 high at 16/24 (56 under 768px); rows 40, 44 on touch and under 768px, with a 16px icon, the label, a quiet second text and the keys as `Kbd` at the end. The highlighted row takes the popup hover tone, never the accent. Under 768px it fills the screen and shows a ghost × named "Fermer" or "Close" after the nearest `lang`. It opens on `standard` and closes on `fast`, as every Dialog does.
- **For a screen reader.** The field is the combobox, the highlighted row its `aria-activedescendant`; each group is a `group` named by its heading; the count is said politely ("12 résultats"); the dialog is named "Menu des commandes". An item in another language than the menu's ("Dashboard" in a French menu) says so with `lang`, on its label and its description, so a screen reader reads it in that language (WCAG 3.1.2). `PROPOSED Δ-273`

### Toasts and undo

A toast acknowledges; it never carries the only copy of something the person must act on. `APPROVED 2026-12-13 D-77`

- **Place.** Bottom end, 16px from the edges plus the safe area, 340 wide (the screen minus 32 on a phone), up to 3 at once, at `--z-toast`. A screen with a standing bottom bar sets `--toaster-inset-bottom` on `<html>` to its height and owns it; no registry part writes it; the phone `BulkBar` lifts the toasts by its own `--bulk-bar-inset`, and the toasts sit above the higher of the two (`PROPOSED Δ-249`). Behind the front toast, a collapsed stack's toasts hold no control; the stack opens on hover and when the focus enters it (`PROPOSED Δ-250`). A polite region, named "Notifications" while it holds a toast (`PROPOSED Δ-250`); an error that stops the work is assertive. While a `Dialog`, a `Sheet` or a `Drawer` is open, everything outside it is inert, so the toasts render inside it, in its toast slot: those already on screen move in with them, and an Undo toast's Annuler is a Tab stop of the open dialog's (a `ConfirmDialog` included, `APPROVED 2026-12-16 Δ-211`). A toast fired with `from` copies that element's region (its `data-density`, `data-density-default` and `data-scenario`), as a popup does, so a toast fired in a compact region or the task scenario looks as that region does.
- **A toast.** On `--popover` with `--shadow-3` and `--radius-lg` (a tick's hold, and any toast from the task tool, `--task-radius`, D-65 departure 1). The tone's icon (Badge B's, one per tone) with its word for a screen reader; the title 14/20 at 500 as a noun and a past participle ("Commande archivée"); an optional muted line; at most one ghost action and a ghost close. Never the accent. No countdown bar, but a tick's hold.
- **Time.** Success and info stay `--toast-duration` (5s); an undo `--undo-window` (8s); an error that needs action stays until closed. Every timer waits while the pointer is on the toasts or the focus is in them.
- **Undo.** A status, an owner, a due date, a method, a move between groups and an archive apply at once (a step that closes, finishes or hands something off confirms instead: "Never undo.", `PROPOSED D-117`): `toast.undo(title, onUndo)` shows "Annuler", whose `aria-keyshortcuts` and `title` name Ctrl+Z (⌘Z on a Mac); the toast shows no keycaps, so its message keeps its line (`PROPOSED Δ-291`). It puts the change on the document's undo stack, the last 20. Ctrl or Cmd+Z undoes the newest change while its toast shows and after it closed, but never in a text field, a select or an editable region, whose own undo wins. An undo shows "Annulé" with the change as its line, in the undo toast's language; an undo that fails shows "Impossible d'annuler" until closed. `reason` turns a failure into the caller's words, the line under it in place of the change ("Maya l'a déjà expédiée"); a raw error message never shows on its own. `PROPOSED Δ-279` A tick in a task list keeps its hold (D-65): 3s (`--task-undo-window`) with the scenario's countdown bar, nothing sent until it ends, and an undo inside it sends nothing.
- **Redo.** Ctrl or Cmd+Shift+Z, or Ctrl+Y, redoes the change undone last, with the same guard as Ctrl+Z (never in a field, a select or an editable region), and shows "Rétabli : <title>" for 5s; a redo that fails shows "Impossible de rétablir" until closed. Only a change given `redo` can come back. A new change empties the redo stack. `toast.undo(title, onUndo, { redo, group })`: `group` makes a new toast of the group replace the open one, each change still its own entry. The static twin gets it too (`udStatic.redo`). `APPROVED 2026-12-16 Δ-238` (amends D-77 through D-88)
- **Never undo.** A delete with no trash, an invoice, a payment or a refund, anything sent outside the app and a NocoDB delete confirm first (`ConfirmDialog`, "Dialogs and sheets") and never go on the stack. A confirm also replaces the undo when a step closes, finishes or hands something off (closing a Boutique, finishing an order, sending to production), when others see the effect at once, or when a warning must be read first, with the neutral confirm; small everyday edits keep the quiet undo (`PROPOSED D-117`, amends D-115).
- **Static twin.** `ud-toast` in a `ud-toast-region`, run by `udStatic.toast` and `udStatic.toast.undo` on the same `undo-core.ts` (see "Static pages"). `APPROVED 2026-12-13 D-83, Δ-114`

### Choosing a select

`Select` (`select`) is Base UI's listbox from v5.0.0 (Radix's until v4.3.0), drawn in the page. `NativeSelect` (`native-select`) is the platform's own `<select>`, dressed as `SelectTrigger`: the same tokens, height, radius, focus ring, hover, press, disabled and invalid states, and the same chevron. Ban 9 allows it because it lives in `components/ui`; application code uses it, never a bare `<select>`. `APPROVED 2026-10-26 D-43`

Choose `NativeSelect` for:

- A long list. The platform's picker scrolls, types ahead and fits the screen better than a list drawn in the page.
- A dense grid of many selects, such as one per table row. An open list locks the page's scroll (Radix's also set `pointer-events: none` on `<body>`; Base UI's writes `scrollbar-gutter` on `<html>` when the window has a classic scrollbar, D-110), so every choice makes the browser restyle every element of the page, and the cost grows with the page. A native select changes nothing on `<body>`.
- Phones, where the system picker serves better than a list drawn in the page.

Choose `Select` when an option needs more than a line of text, such as an icon or a second line, or when the list must look the same on every platform. Below `md`, `NativeSelect` text is 16px, as `Input`'s is: iOS zooms the page into a smaller field on focus. `APPROVED 2026-10-26 D-43`

Measured again from v5.0.0, when `Select` became Base UI's listbox (D-110): an open `Select`, `Dialog` or `Sheet` no longer touches `pointer-events` on `<body>`; Base UI's lock writes `overflow: hidden` on `<body>` and, with a classic scrollbar, `scrollbar-gutter: stable` on `<html>`, which restyles the whole page as it opens and as it closes. On D-43's page (about 4,780 elements, classic scrollbar) one open and Escape of a `Select` restyled 10,329 to 10,368 elements against 2,153 to 2,157 for v4.3.0's Radix one; with `scrollbar-gutter: stable` already on `<html>`, 78 to 113. On a phone, a Mac, or an operations screen whose document does not scroll, the lock costs what the list changes (168 to 244 elements). The choice above is unchanged: Kaleb accepted the cost (D-110, question 70: "Accept it"), so no page reserves the scrollbar's room. A press outside an open `Select` still never reaches what is under it (R69). `APPROVED 2026-12-16 D-110`

A free text with suggestions fetched as one types (an address) is `Autocomplete`; a value picked from a known list stays a `Combobox` or `Picker`. The text is the value: a suggestion only fills it. It asks 150ms after the last key, from two characters, and shows only the newest text's suggestions, in the server's order; "Recherche…" while it waits, "La recherche a échoué." with "Réessayer" when it fails. Nothing is highlighted until the arrows move, so Enter keeps the typed text. It is anchored under the field, on a phone too, as a `Combobox`. `PROPOSED Δ-270`

### Choosing one of a few

`ChoiceGroup` (`choice-group`) shows one choice as buttons, for a few short options read at a glance: a garment's sizes, a product's options, its colours as swatches (`variant="swatch"`). A long list, past a dozen or so, is a select. `APPROVED 2026-10-26 D-49` Options a person chooses by what each carries, such as each option's price, are rows (`variant="rows"`). `APPROVED 2026-10-27 D-59`

- It is a radio group with one Tab stop: the chosen choice, or the first that can be chosen. The arrow keys move and choose, Home and End jump, and the group stops the keys it handles, so a listener on the page, such as a gallery's, never sees them.
- Each button holds its label alone, centred, `--control-height` high. What the buttons do not carry, such as a surcharge or the sizes a colour cannot be made in, is the note under the group, which the group points at with `aria-describedby`.
- In rows each choice is a row of its own at every width, in the text of where it sits (the body's, on a page): a radio mark, a 2px ring that thickens to 5px when chosen, then the label at the start, wrapping inside the row, and its `detail` at the end. A detail is a short figure, such as the price, drawn semibold in the numeric pair (`--font-numeric`, `--font-numeric-variant`). Where it does not fit beside the label's least room (8ch) it moves under the label, so a long one never squeezes the label; `false`, `true`, `null`, a blank string and an empty list are no detail, so pass `undefined` for none. Its name is its label, then its detail, so the price is heard where it is seen. A row presses with the subtle scale of a wide surface (`--motion-press-scale-subtle`). Rows read no column query: the group then sizes as any block does. `APPROVED 2026-10-27 D-59` In `operations` the rows are one group: one box on `--border` and `--radius`, the rows parted by `--row-divider` lines, as a table's; `presentation` keeps a box per row. `PROPOSED Δ-319`
- A row may also carry a `description`: a quiet second line under the label, lined up with it past the mark, which describes the radio and is not part of its name (static `ud-choice-description`); buttons and swatches take none. `PROPOSED Δ-271`
- A choice that cannot be had is disabled, dashed and struck through, and says so in words: `unavailableLabel` follows its label for a screen reader.
- A disabled group, such as one whose choice is saving, keeps its choice and its chosen look; the other choices take the disabled surface. With `name` it posts as a native radio group: the chosen value, or nothing while nothing is chosen or the group is disabled.
- Its columns are explicit: one row when every choice gets 4rem; otherwise rows of one count, the last at most one shorter, never one choice alone on a row, in the fewest rows, unless rows of one count would take two rows more than filling the rows: then the rows fill, the last never alone. A cell never goes under the touch target. Container queries in `dist/tokens.css` lay them out, so the group needs the stylesheet of its own release.
- It takes the width of its parent, never of its choices, and wraps there by the column rule, on a phone too: in a grid, a list item, a `fieldset` or a dialog it is never wider than its parent. Where the parent's width comes from its content (a table cell, an inline-block, `width: fit-content`, a flex or grid item sized by its content, an absolutely positioned box), the group asks for three touch targets, 9.25rem, or one row of its choices where that is narrower, and lays out its rows in that width.
- Static twin `ud-choice-group` (`data-variant` `button`, `swatch` or `rows`; a swatch's colour through `--swatch`), written by `udStatic.markup.choiceGroup` or the Python `choice_group` and `swatch_picker`, and run by `dist/ud-static.js` on the same core, `choice-group-core.ts`: the columns, the width it asks for, the keys and a `change` event; with `name` a hidden input posts the choice. `APPROVED 2026-12-13 D-83`
- Two to five views or modes in a toolbar, such as a list's scope or list and table, or a setting of two to five short words, such as Thème, are segmented (`variant="segmented"`): a track on the field fill, the segments the control's height, the chosen one a knob inset 4 with the card fill, the selected edge and a 600 label whose width is kept, so choosing moves nothing. No slide. It takes the width of its segments and scrolls sideways in a narrower parent. The keys and the core are the other variants'. Static `ud-choice-group data-variant="segmented"`. `APPROVED 2026-12-14 D-93`

Several choices each on or off on its own, such as the properties a list shows, are a `ToggleGroup` (`toggle-group`): `aria-pressed` buttons, one Tab stop and the arrows, the control's height, the strong edge at rest; on is the selected fill and edge plus a check, never the fill alone. A long list of options is a Picker with several choices instead. Static `ud-toggle-group`: each toggle a `<label class="ud-toggle">` around a native checkbox, no script. `APPROVED 2026-12-14 D-93`

### Showing photos

One gallery shows a product's photos everywhere: the registry `Gallery` (`gallery`) in React, and `dist/ud-gallery.js` with the same markup on a page without a build. Both run Swiper 14.3.0 with one behaviour (`gallery-core.ts`) and wear one skin, `ud-gallery` in `dist/tokens.css`; Swiper's own stylesheet loads beside the tokens, before or after them. Build no other carousel or thumbnail swapper. `APPROVED 2026-10-26 D-54`

- Every photo comes in copies with their widths (`srcSet`, such as 160, 640 and 1200px) for the slide's width (`sizes`), with its own alt text ("Front, Heavy Tee, White"), and its thumbnail is named by its view ("Front", "Back"). In the registry `Gallery`, every photo waits until it is near, the opening one too, so a page of cards never fetches every card's photo at once; `priority` loads the page's main image at once and fetches it first. `dist/ud-gallery.js` writes UDesign Pages' markup, byte for byte as its generator does: its opening photo loads at once and the others wait, since a product page's gallery sits at the top. `APPROVED 2026-10-27 D-61`
- Nothing moves while it opens: the square slide and the thumbnail row hold their room before Swiper starts, and another set of photos, such as another colour's, opens in the same box on its first photo.
- A photo with a background of its own fills the square edge to edge, and so does its thumbnail: `fit: "cover"` (static: `data-fit="cover"` on its slide and its thumbnail). In the card's margin it would sit as a box with the card around it. It is cropped to the square and keeps its `focus`, a CSS object-position (the centre by default; "50% 20%" keeps the top). A cut-out, such as a mockup on a transparent background, keeps the default, `contain`: all of it, inside the margin, on the card. Which photo is which is the page's to say: the gallery never guesses. `APPROVED 2026-10-27 D-63`
- Over a covered photo the dots take the colour that reads on what most of the photo under them is: white (`--on-dark-photo`) on a dark photo, ink (`--on-light-photo`) on a light one, read from the photo once it has loaded (`data-tone` on `.ud-gallery-main`). On the card they keep the theme's. A photo from another origin without CORS cannot be read and keeps the theme's dots. `APPROVED 2026-10-27 D-63`
- A covered photo can be seen whole, since the square crops it: a quiet button in the square's top corner ("Voir la photo entière", a small disc of the card in a touch target, shown only on a covered photo) opens it as it is, the whole photo as large as the screen allows, over the backdrop, with nothing around it but a button to close. It opens at once on the copy the slide shows and takes the widest copy once loaded. Escape, a click anywhere and the close button close it; the focus comes back to the button. `APPROVED 2026-10-27 D-63`
- The photo moves on `--motion-duration-standard`, at once under reduced motion. The dots report the position; a swipe, the arrows on a mouse, the thumbnails and the arrow keys move it.
- The arrow keys move only the gallery that has the focus, else the one under the pointer, never every gallery on screen, and Page Up and Page Down scroll the page. A widget that handles the arrows itself, such as `ChoiceGroup`, stops them before a gallery sees them. `APPROVED 2026-10-26 D-55`

### Listing specifications

Labels and their values read at a glance, such as a product's specifications, are a `DescriptionList` (`description-list`, static `ud-description-list`): each label semibold beside its muted value, on a grid as wide as the longest label and the rest, `--space-3` between rows and `--space-4` between the columns, within 72 characters. A long value wraps inside its column. A line without a label is a list, not a description. `APPROVED 2026-10-26 D-57`

The facts of a record in operations, such as the peek's code, client, methods and quantity, are `DescriptionList variant="dense"` (static `ud-description-list ud-description-list-dense`): labels 12/16 in the quiet colour at 500, values 14/20 in ink, 8px between rows and 12px between the columns, no 72-character cap. The list is its own container: under 20rem each label sits over its value. The presentation list above stays the default. `APPROVED 2026-12-16 D-98` (amends D-57)

**`avatar`** (registry `Avatar`, static `ud-avatar`) is a person's first initial, uppercased with Quebec French rules, in a circle on the brand tone (`--tone-brand-surface`, `-border`, `-foreground`). **Use when** a person's name stands beside it, as a sender is signed: the name is always written next to it and the avatar never stands alone. It is decorative, `aria-hidden="true"`, since the name carries the meaning. With no letter to show (an empty or whitespace-only name) it renders nothing: the React `Avatar` returns null, and the static markup omits the element. Two sizes: `md` (2rem, the default) and `lg` (2.5rem, `ud-avatar-lg`). `APPROVED 2026-11-07 D-64` A third, `sm` (1.5rem, 11/12 type, `ud-avatar-sm`), is a person in a list row, such as a job's owner. `APPROVED 2026-12-16 D-104` (amends D-64)

### Copying a text

A text a person needs elsewhere, such as a link to share, an order number or a code, gets a `CopyButton` (`copy-button`, static `ud-copy`) beside where the page shows it. Both run one core, `copy-core.ts`. `APPROVED 2026-12-13 D-83`

- It is a `Button`, `outline` by default, `secondary` or `ghost`, never the accent: a copy is never the screen's one action. Its words are "Copier" (or the caller's, "Copier le lien") with the copy icon; an icon-only copy keeps its name in `aria-label`.
- A press writes the text to the clipboard. It then says "Copié" with a check until it loses the focus, or the pointer leaves it while it has none, and a polite region says "Copié" once. Never the check alone.
- When the browser refuses, it says "Copie impossible" and selects the text where the page shows it (`selectTarget`, static `data-ud-copy-from`), so the person copies it by hand.
- Its words follow `<html lang>` (French by default, English "Copy", "Copied", "Couldn't copy") and each is also a prop.

### Records

A record is one thing a list holds (an order, a lead, a job) on its own page. Wave 4 slice 4 (W4-22 to W4-27). `APPROVED 2026-12-16 D-97, D-101, Δ-207 to Δ-209`

- **The record page.** `RecordLayout` (static `ud-record`): the header (the title, its one status, the client under it; the due date comes up there only once late, `PROPOSED Δ-309`), then the properties, then the main column (tabs, lines, activity). From 1024px the header and the main column, at most `--content-max`, sit beside a sidebar of `--record-side-width` (18.5rem), sticky in the pane and met on a 1px `--border` rule. No card, no shadow (D-71). From 1024px the record's top inset is on its header and its sidebar, so the sidebar's rule meets the line above it; the page gives the record no top padding there (`PROPOSED Δ-309`). Under 1024px the sidebar comes after the header as a Disclosure, "Détails", open from 768 to 1023px and closed under 768px, so a phone reaches the record's body first (planner's reading); a static page stacks it open, with no fold. The properties come right after the title in the document at every width.
- **The property list.** `PropertyList`, `PropertyGroup`, `Property` and `PropertyFoot`: a `<dl>`, each label 12/16 muted over its value, the value its control (a full-width ghost trigger, 32 high on a mouse, 44 on touch and under 768px, its text 14/20). No row lines (D-70), no card. An empty value names its action ("Ajouter une échéance"), never a dash. A read-only value is plain text with a lock, a 24px ghost button (44 on touch) named "Pourquoi verrouillé" whose Tooltip says the reason; a press shows the reason under the value, since a Tooltip never opens on touch. Past 12 properties a Search filters them by label. The foot says who made the record and when it last changed ("Créée il y a 3 jours par Jules · Modifiée hier"), each time a focusable `RelativeTime`. A static page shows a record's facts read-only in `ud-description-list`.
- **The edit model.** A picked value applies on pick and the page offers "Annuler" through `toast.undo` (8s, then Ctrl or Cmd+Z): status, owner, due, payment (Kaleb, Q3: "Apply now, 8s Annuler toast (Recommended)"). A text is an `EditableText`: a button drawn as its text with the ghost hover; a click, Enter or F2 edits in place in the same type size, its text selected. Enter saves (several lines: Ctrl or Cmd+Enter), Tab saves on the blur and moves on, Escape puts the value back; the focus returns to the value. An unchanged value saves nothing; an empty required one stays in edit with its message. While the save runs the new value shows with a Spinner and `aria-busy` (ban 15). A refusal puts the old value back, says why in an error toast that stays until closed, and returns the focus to the value. Deletes, invoices and money confirm first ("Toasts and undo").
- **A section that folds.** A section that folds and holds its own buttons beside the fold, such as a garment line with Dupliquer and Retirer, or a project group with Détails and its progress, is a `Fold`: its toggle is a button in the heading (the chevron, then the title), its quiet facts after the title and its actions beside the toggle, never inside it; the actions are ghost or secondary, never the accent. A heading that only shows or hides text under it is a `Disclosure`. `PROPOSED Δ-276`
- **Who else is viewing.** Who else has a record open shows as a `Presence`, fed by the page's live feed: in the record's header, up to three small avatars overlapping, then a "+n" tag; in a row's meta, a success dot. The avatars are hidden, and the whole is one image named by one sentence ("Aussi sur cette fiche : Jules, Maya, Léa et 2 autres"), a Tab stop whose Tooltip says the same on hover and on keyboard focus. In a `ListRow`'s meta the dot is out of the Tab order (`tabIndex={-1}`): the list keeps its one Tab stop, the row's title, and the title's description, its meta, carries the sentence. The dot sits over the title's stretched press, as the row's controls do, so a mouse's hover still opens its Tooltip; on touch and in selection mode a tap goes through to the row. Nobody shows nothing. Under D-113's terms, this amends D-64: an avatar stands alone here, named by the sentence its group carries. `PROPOSED Δ-277` (amends D-64)
- **The timeline.** `Timeline` (static `ud-timeline`): what happened to the record and the comments on it. Each day an `<h3>` ("Aujourd'hui", "Vendredi 12 décembre") over an `<ol>`; each event a round badge (32px, 16 condensed) holding its icon in its tone, a neutral one with a 1px `--border` edge, on a 2px `--border` thread that runs from the first badge to the last, then who in 600, what changed, and when, at 14/20, then its actions. The words carry the meaning, never the icon (ban 11). "4 événements masqués" folds older events and shows them in place, the focus on the first. In a column under 28rem the actions drop under the text. In the record it sits in the "Activité" tab.

### Boards and grids

Wave 5 (v5.0.0): the board (slice 3) and the edit grid (slice 4).

**The board.** `Board`, `BoardColumn` and `BoardCard` (static `ud-board`), not in `core`: work that moves through stages (jobs through production) as columns of cards, the order in a column its priority. A column is a `--board-column` well, 280 to 320 wide (`--board-column-width`, 18rem, clamped), `--radius-lg` corners and no border; a card is a `--board-card` on it, with no border, one ladder step above it in dark (Kaleb, cards: "No border ever, tone in content (Recommended)"). Cards are 12 inside (8 compact, from `--row-height`), 8 apart, `--radius-lg`; the title is the body size at 500, two lines at most, then the meta line: the due date (`DueDate`, due or Overdue) and the owner (`Avatar` `sm` in a ghost `Picker`) at its end, its first name beside the initial (Kaleb, question 73: "Show the first name beside it", as D-64 and D-104 say). The meta line is one line: on a narrow card the name gives way first, cut with an ellipsis, and the due date stays whole. No code and no description on a card: they are in the peek (Kaleb, labels: "E. Show less (Recommended)"). The board scrolls sideways on its own, never the page; the edge that hides a column fades, as the view tabs' does (`PROPOSED Δ-316`); each column's list scrolls under a sticky 36px header: the status icon, the name, the count, the page's ghost "+" and "•••" (Replier, then the page's items) on one line, and a sum ("38 pièces") on a second line under the name, so the name and the limit never give way to it. A limit is advisory: "4 / 6", "6 / 6" in ink at it, the warning icon and "Plein" in the warning tone over it, and a drop is still allowed. A folded column is a 44px strip, its name set vertically with its count, a button with `aria-expanded` that still takes drops at its top. An empty column says "Aucune commande"; a loading one shows three skeleton cards. Hover is `--board-card-hover`; a locked card shows a lock and does not lift. `APPROVED 2026-12-16 D-111, Δ-231` (with his change on the drag, `APPROVED 2026-12-16 Δ-247`) Without `onMove` the board is read-only (a view others move): no lift, no moves in the menu, Enter opens. `readOnly` says it either way and wins over `onMove`; the instruction becomes "Flèches pour parcourir, Entrée pour ouvrir.", and a card whose menu would hold only moves has no "•••". `PROPOSED Δ-269`

- **Moving a card.** Three ways, each enough alone (WCAG 2.1.1 and 2.5.7, planner's reading). The pointer: a mouse or pen drags after 4px, a touch after a 500ms long press within 8px (before that the touch scrolls). A mouse or pen press held still for 200ms (`DRAG_HOLD_MS`) already shows the lifted look on the card where it sits, before it moves (Kaleb: "as soon as the click is long enough to be a move then it appears"; Δ-247); a touch shows it at its long press. A release with no move still opens the card, and a quick click shows nothing new. The ring is an outline, kept in `Highlight` under forced colours; only its shadow eases in, and not under reduced motion. A copy on `--shadow-3` follows the pointer, the card's place stays empty, the target column takes a 2px inset `--interactive-selected-border` line and the others slide on `standard` to open the slot (nothing slides under reduced motion). Within 48px of the board's sides it scrolls sideways, within 48px of a list's ends the list scrolls. A drop outside every column, Escape or a cancelled pointer puts the card back; a press under 4px opens it. Pointer events only, no HTML drag and drop. The keyboard: below. The menu: the card's "•••" holds "Déplacer vers…" (the columns), "En haut de la colonne" and "En bas de la colonne", one tap each; under 768px and on touch it always shows, and it is the phone's main way. The Board only draws: `onMove({ value, from, to, index, via })` gives the move, the page applies it at once and offers "Annuler" for 8s (Kaleb, Q3: "Apply now, 8s Annuler toast (Recommended)"); a refusal puts the card back and says why.
- **Keys.** The cards are one Tab stop, the highlighted card's title (roving `tabindex`); a column's own buttons keep theirs (slice's reading: a button no key reaches fails 2.1.1). J and K or Down and Up move in the column, Right and Left to the card at the same place in the next column that has cards, or its last; Home and End the column's ends, Ctrl+Home and Ctrl+End the board's. Enter or O opens. Space lifts the card; then the arrows move its slot (Left and Right to the next column, a folded one taking it at its top), Space or Enter drops, Escape, Tab, a press or the focus leaving cancel. S opens the status `Picker` over the card, the columns its options, and the card lands at the top of the one picked; A opens the owner; Shift+F10 or the menu key the card's menu. Escape with nothing lifted is the page's (the peek closes). `data-single-keys="off"` turns J, K, O, S and A off; the arrows, Space and Enter stay. The highlight follows the moved card to its new place.
- **What it says.** The board is a `region` named by `label`; each column a `<section>` named by its heading, which holds a hidden count ("4 commandes sur 6", "Plein" when over) while the visible "4 / 6" is `aria-hidden`; the cards a `<ul role="list">` of `<li>`; each title a button (or a link with `href`) that points at one hidden instruction: "Espace pour soulever, flèches pour déplacer, Espace pour déposer, Échap pour annuler. S pour changer de colonne." One polite region says each step: "120 t-shirts DTF soulevée. En production, position 2 sur 6.", "À faire, position 1 sur 4.", "Déplacée vers À faire, position 1.", "Déplacement annulé." The words follow the nearest `lang`, French or English (`board-core.ts`).
- **Phones.** Under 768px the board snaps by column, each `calc(100% - 3rem)` wide so the next one's edge shows; targets are 44; a held card scrolls the board one column at its edge, and the page never scrolls sideways.

**The edit grid.** Lines a person enters and corrects from the keyboard, such as a job's cost lines or a price grid, are an `EditGrid` (`edit-grid`, not in `core`: it adds `@tanstack/react-table` ~9.3.1 and fires toasts). It is separate from `DataTable`, which people read and act on, and draws with `Table`'s cells, so the header, the fills and the light row line (D-70) are Table's. Wave 5 slice 4 (W5-20 to W5-24). `APPROVED 2026-12-16 D-112, Δ-235 to Δ-238`

- **Structure.** A `<table role="grid">` with `aria-label`, `aria-rowcount` and `aria-colcount`. Column headers carry `aria-sort`; the first column's cells are row headers (`<th scope="row">`), the rest grid cells, `aria-readonly` where read only (computed, locked, or `editable(row)` false). A `<tfoot>` holds the sums. The header and the first column stick, on the fill under the table (see "Data tables"). Rows are `--row-height` (44, 36 compact). Figures end-aligned in tabular figures. "+ Ajouter une ligne" (a ghost Button) sits after the grid, outside it.
- **Columns.** TanStack column definitions with `meta`: `label`, `kind` (`text`, `number`, `money`, `choice` with `options`, `toggle`, `computed` with `format`), `width`, `minWidth`, `sum`, `required`, `validate(value, row)` (a message or null), `editable(row)`, `groupable`, `hideable`, `align`, and `decimals` (2 or 3, for unit costs: a money column, or a computed `format: "money"`, is shown, typed, rounded and summed at them, 2 by default; "0,035 $" stays 0,035). `PROPOSED Δ-266` A choice is a `NativeSelect` (D-43); a toggle is a `Checkbox` in the cell, 32 on a mouse (Kaleb: "32 everywhere on a mouse (Recommended)"), since a Switch's track is wider than a narrow column (slice's reading).
- **Focus.** One Tab stop: a roving `tabindex` on the active cell. Tab enters at the last active cell, the first editable one the first time. The focus sits on the cell while navigating and in the editor while editing; it is never lost to `<body>`, after a commit, a refusal, a menu or a delete.
- **Navigating.** Arrows move one cell and stop at the edges; Home and End the row's first and last; Ctrl+Home and Ctrl+End the grid's; Page Up and Page Down by the rows in view. Enter or F2 edits (the caret at the end; a choice opens its list); on a header Enter opens its menu; on a toggle Enter, F2 and Space toggle. A printable key edits, replacing the value. Delete and Backspace clear an optional cell; a required one refuses with its message. Ctrl or Cmd+C copies the cell's text and +V pastes one value, read as the column reads it (a bad value refuses). Alt+Left and Alt+Right on a header narrow or widen it by 16px, said in the live region. Shift+F10 or the menu key opens the row's menu (Dupliquer, Supprimer la ligne). Tab and Shift+Tab leave the grid. A grid binds no J and K: they type.
- **Editing.** Enter and Shift+Enter commit and move down or up; Tab and Shift+Tab commit and move to the next or previous editable cell, wrapping rows; Escape puts the value back and keeps the focus on the cell; a blur commits. The arrows move the caret. A choice commits on its pick. Figures read either language's marks ("1 234,50", "1,234.50", "$12.50", "12,50 $"); money is rounded half away from zero (1,005 to 1,01) and summed in cents, or in thousandths at `decimals: 3`.
- **States.** Pending: the new value shows at once with a `Spinner` at the cell's end and `aria-busy` (ban 15); the line's Total and the footer's sums count it at once and go back if the save is refused, as a spreadsheet does (Kaleb, question 69: "Count it at once"); the refusal's toast is all that is said, and only the saving cell is busy. Invalid: the editor stays with `aria-invalid`, the danger outline and its message under the cell, placed so rows never move, tied by `aria-describedby`. Refused (the save rejects): the value comes back, `toast.error` says why, the focus stays. Locked (`locked(row)` returns the reason): a lock in the row header, a 24px ghost button (44 on touch) whose Tooltip says the reason, and every cell of the row read only. A key that would change a locked or calculated cell, or a press on the lock (a Tooltip never opens on touch), shows the reason under the cell in `--muted-foreground`, not the danger tone, as well as saying it; the next key or move clears it. A required cell left empty (a line added, then Escape) is drawn invalid, with "Obligatoire" under it while it is the active cell. `APPROVED 2026-12-16 D-112`
- **Undo.** Each commit applies at once and fires `toast.undo` with the change ("Coût unitaire : 12,50 $") and the line's name (Kaleb: "Apply now, 8s Annuler toast (Recommended)"). The grid's toasts share a group, so a new edit replaces the open toast while every edit stays on the stack: Ctrl or Cmd+Z walks back one at a time and Ctrl or Cmd+Shift+Z or Ctrl+Y redoes (see "Toasts and undo"). A delete confirms first (`ConfirmDialog`) and never goes on the stack. It follows the record's edit model and reuses `edit-core.ts`.
- **The header menu.** A ghost trigger on each header: Trier croissant, Trier décroissant, Retirer le tri; Grouper par cette colonne (where `groupable`), each group a heading row with its count and sums; Masquer la colonne, which comes back through the page's `DisplayOptions` (the first column never hides). One column sorts at a time.
- **Widths.** A pointer drag on each header's end, or Alt+arrows, from `minWidth` (64 by default) to 640. Kept per grid in `localStorage` as `ud-grid-widths:<id>`.
- **Under 768px.** Only the list mounts (`ResponsiveCollection mount="one"`): `ListRow`s with the line's name as the title, the last summed column as the meta and the row's "•••" menu, 25 a page with the phone `Pagination`, the totals under the list. A row opens a full `Drawer` of `Property`s: `EditableText` for text, number and money, `NativeSelect` for a choice, `Switch` for a toggle (the drawer has the room), the locked and computed values read only. The commit, the refusal and the undo are the grid's: a value the column refuses keeps the field open with its message, as on a desk; a figure's field is `inputMode="decimal"` and 16px (D-43), and it starts with the exact figure, as the desk's does, while the drawer shows the rounded one ("0,035" under "0,04 $", `EditableText`'s `editValue`; `PROPOSED Δ-286`). Nothing scrolls sideways.
- **Words.** French by default, English with `lang="en"`: "Ajouter une ligne", the menu's items, "Obligatoire", "Nombre invalide", "<ligne> : non enregistré".
- **Static twin.** None: a static page edits through a form of `ud-table` rows with `ud-input` cells that posts to the server.

### Static pages

A page without a build (UDesign Pages, the Shop Floor, a generator's output) uses the `ud-*` twins in `dist/tokens.css` and one script, `dist/ud-static.js`, for the parts that need one: `ud-dialog`, `ud-sheet` and the confirm, `ud-toast` with undo, `ud-choice-group`, `ud-copy` and `ud-checkbox`'s partly checked state, and the Mac keycaps of `ud-kbd`. It also runs `ud-alert-dismiss`, which hides its alert after a cancelable `ud-dismiss` event and moves the focus on, and from v5.2.0 Space on a static `ud-list-row`'s title (Δ-296), the filter row's phone sheet (Δ-294), the board's faded edges (Δ-316) and `ud-appearance` (Δ-320), each `PROPOSED`. It is built from `js/static/*.ts`, one module a part, with no framework and no network; it mounts on `DOMContentLoaded` and gives `window.udStatic` (`mount(root)` for markup added later, `open`, `close`, `toast`, `toast.undo`, `undo`). Each part runs the core its React twin runs (`choice-group-core.ts`, `copy-core.ts`, `undo-core.ts`), so the two cannot drift, and each module writes its markup (`udStatic.markup`); `breadcrumbs`, `descriptionList`, `pagination` and `listRow` write the markup of parts that need no script (`PROPOSED Δ-297`). `dist/ud-gallery.js` stays its own file, since it carries Swiper. `APPROVED 2026-12-13 D-83`

- **Generators.** `dist/py/udstatic` writes the same markup from Python, byte for byte the script's for the same inputs, every text through `html.escape`: `choice_group`, `swatch_picker`, `product_tile`, `dialog`, `sheet`, `confirm`, `toast_region`, `copy_button`, `checkbox`, `kbd`, `filter_bar`, `filter_chip` and `filter_add` (`PROPOSED Δ-282`), `code_block` (`PROPOSED Δ-283`), `metric_card` (`PROPOSED Δ-284`), `metric_group` (`PROPOSED Δ-306`), `appearance` (`PROPOSED Δ-320`), and `breadcrumbs`, `description_list`, `pagination` and `list_row` (`PROPOSED Δ-297`). Copy it beside the generator; it needs nothing outside the standard library.
- **Dialogs and sheets.** A native `<dialog class="ud-dialog">`, `data-size` `sm`, `md` (the default) or `lg`, or `<dialog class="ud-sheet">` with `data-side` `right` (the default), `left` or `bottom`; a button with `data-ud-open="its id"` opens it, modal. Escape, a press on the backdrop and `data-ud-close` close it, the focus returns to the opener, and the page does not scroll under it. `data-ud-held` holds it open while its action runs (D-40). A confirm is `role="alertdialog"` around a `method="dialog"` form, Cancel first and focused; a press outside does nothing; its confirm sends an `ud-confirm` event whose `detail.waitUntil(promise)` holds it while the action runs. The same look, sizes, corners and motion as `Dialog`, `ConfirmDialog` and `Sheet`.
- **Toasts.** One `<div class="ud-toast-region" role="status">` in the page from the start, so the first toast is read; `udStatic.toast(title, {tone, description})` and `udStatic.toast.undo(title, onUndo)` show it there (in the top layer as a manual popover where the browser has them), or in the open dialog's slot, with the 8s window and Ctrl or Cmd+Z after it closed. The words follow `<html lang>`. The rules are "Toasts and undo".
- **Product tile.** `ud-product-tile` on `ud-pressable ud-card` is one product in a grid: its photo (`--tile-ratio`, square by default; `data-fit="cover"` as in "Showing photos"), its name, and one meta line. A link when it opens the product; a button with `aria-pressed` when it picks one on the page; `aria-current` marks the product the page shows. It has no React component: in React it is `Pressable` around the link with a `Card` inside. `APPROVED 2026-12-13 Δ-134`
- **A figure.** `ud-metric-card` on `ud-card` is `MetricCard`'s twin: `ud-metric-card-label`, the figure in `ud-metric-card-value` (the figures' face at weight 600, `min(--text-h1, 1.5rem)`: 20px in operations, 24 in presentation, Δ-306), then `ud-metric-card-change` and `ud-metric-card-detail` on one line that wraps. The change carries `data-tone` (`positive`, `negative`, `neutral`) for its metric colour and `data-trend` (`up`, `down`, `flat`, by default the tone's) for its arrow, lucide's as inline SVG with `aria-hidden`, and `ud-metric-card-trend`, the direction word only a screen reader hears, from `metric-core.ts` (Δ-146). The card carries no tone (D-71). `udStatic.markup.metricCard` and the Python `metric_card` write it; it needs no script. `PROPOSED Δ-284` `ud-metric-group` holds several in one surface parted by 1px lines, written by `udStatic.markup.metricGroup` and the Python `metric_group`; inside a card a figure is flat. `PROPOSED Δ-306`
- **Filters, tabs and the search.** `ud-filter-chip` with `ud-filter-chip-field`, `ud-filter-chip-op`, `ud-filter-chip-value` and `ud-filter-chip-remove` (an empty button, the x drawn by the stylesheet) is a set filter; its parts are links or buttons the page wires, such as the remove as a link to the address without that filter. `ud-link-tabs` and `ud-link-tabs-item` are link tabs ("Tabs and link tabs"). `ud-search` takes `ud-search-clear`, a `type="reset"` button or a link to the address without `q`, after its field; it shows while the field holds text and needs a placeholder. `APPROVED 2026-12-14 Δ-153` A page that adds and changes its filters without a reload writes the filter row, `ud-filter-bar`: its chips, whose operator and value are native selects in the chip's segments, one value a chip (a single field says "is" as text, as in "Filters and views"; operators are English in every language), then `ud-filter-add`, "+ Filtre" as a native select in the ghost button's look. The script sends a bubbling `ud-filter-add` event `{ field }` from the row on a choice in the list or on Enter, never on the arrow keys of the closed select, which Chromium on Windows turns into a change each; leaving the select puts "+ Filtre" back. A chip's remove sends a cancelable `ud-filter-remove` `{ field }`, then takes the chip away and gives the focus to "+ Filtre". The operator and the value fire their native `change`; the page applies the filters itself. Its words are `FILTER_BAR_WORDS`, which live in `view-state.ts` so both twins say the same. The row wraps; under 768px its selects' text is 16px. `PROPOSED Δ-282` With `drawer`, under 768px the row folds into « Filtres (n) » and a bottom `ud-sheet` that holds its chips and "+ Filtre" while open, with "Effacer" (a cancelable `ud-filter-clear` `{ fields }`) and "Terminé", the twin of the React phone drawer. `PROPOSED Δ-294`
- **List and detail.** `ud-list-detail` is the peek's twin: `ud-list-detail-list` beside `ud-list-detail-panel`, an `<aside>`, from 1024px, sticky, `--peek-width` wide (360px at least) behind a 1px seam; under 1024 the item stacks under the list. The open item comes from the server (`?item=`), or on a plain file from `:target`: each item in the panel is an `<article id>`, the targeted one shows, else the first. The open row's title carries `aria-current="true"`. Its facts are `ud-description-list ud-description-list-dense`, its people `ud-avatar ud-avatar-sm`. No J and K, no resize and no drawer: those need script. `APPROVED 2026-12-16 Δ-202`
- **Native controls.** A static page has no `components/ui`, so a native control wears its twin: a checkbox `ud-checkbox` (its 20px box in a 44px target, the `--border-strong` edge, ink when ticked (Δ-299), `indeterminate` set by script), a `<select>` `ud-native-select`. Ban 9 allows that and bans a bare one. A choice of a few is `ud-choice-group`, not native radios. `APPROVED 2026-12-13 D-84` Several choices each on or off are `ud-toggle-group`, native checkboxes drawn as toggles. `APPROVED 2026-12-14 D-93`
- **A record.** `ud-record` with `ud-record-header`, `ud-record-side` (an `<aside>` named "Propriétés") and `ud-record-main` is a record's page with no script: the sidebar beside the main column from 1024px, stacked open after the header under it. `ud-timeline` (its days, `ud-timeline-items`, `ud-timeline-item` with `ud-timeline-badge` and `ud-timeline-body`) is its activity, every event written out or older ones behind a link; `ud-steps` and `ud-disclosure` are the static `Steps` and `Disclosure`. `APPROVED 2026-12-16 Δ-209`
- **A board.** `ud-board` holds `ud-board-column` sections, each with `ud-board-column-header` (its heading with the name and a hidden count, `data-slot="board-column-count"`; `ud-board-limit` with `data-at` or `data-over`) over `ud-board-cards`, a `<ul>` of `ud-board-card`, each a `ud-board-card-title` link and a `ud-board-card-meta` line, whose owner is an `aria-hidden` initial followed by the first name in `data-slot="board-card-owner-name"`, shown beside it (question 73) and cut with an ellipsis on a narrow card. `data-collapsed` folds a column to its 44px strip. Under 768px it snaps by column; the region takes `tabindex="0"`, so a keyboard can scroll it even when it holds no link. It shows the columns as they stand: no drag, no keys and no menu, which need script. In forced colours a card takes a 1px line of the text colour. `APPROVED 2026-12-16 Δ-232`

### Every other item

One line for each registry item with no entry above, saying what it is for. The rules that bind them are the sections above and below: "Interaction states", "Contrast and accessibility" and "Registry components".

- `button`: the action control. Its variants are the `button-primary`, `button-secondary` and `button-outline` entries above, and `ghost`, `destructive` and `link`. `wrap` lets a label take two lines, balanced and centred, the height a floor, for a French label in a narrow column (static `ud-btn-wrap`; an icon button ignores it). An icon inside is 16px, never shrinks and takes no press, unless it sets a `size-*` class of its own (static: a `.ud-btn` svg). `APPROVED 2026-12-16 D-105` (Kaleb, Boutique Q8: "Design system adds a wrapping size"; GlobalVision Q8: "Yes, before the release (Recommended)")
- `card`: `CardDescription` is a block, so it may hold a list or a second paragraph; static `ud-card-description` on any element. `APPROVED 2026-12-16 D-105`
- `badge`: a short label in one tone, `subtle` (the tag, the default), `solid` or `icon`. A status is the `status-badge` entry above; which look a label on a row takes is "Labels on a row". `APPROVED 2026-12-13 D-72, D-75`
- `alert`: a message block in any tone, with an optional tone icon, actions, a dismiss and a flush form (see "Feedback primitives"). `APPROVED 2026-12-13 Δ-115`
- `input`: a one-line text field.
- `textarea`: a text field of several lines, which the person can resize.
- `field`: a label, help text and error text around one control, tied to it for assistive technology. `FieldSet` groups related fields under a `FieldLegend`, a heading `--space-4` above what it heads (or, with `variant="label"`, a label `--space-2` above); `FieldGroup` stacks fields `--space-4` apart; `FieldTitle` names a group of controls that one label cannot, through `aria-labelledby`. shadcn's names and props. `APPROVED 2026-12-16 Δ-246`
- `checkbox`: a box that is checked, unchecked or partly checked, with a 44px touch target. Static twin `ud-checkbox`, a native checkbox drawn the same way (see "Static pages"). `APPROVED 2026-12-13 D-84` Ticked and some are ink (`--foreground`) with the tick in the page colour, never the accent: a tick repeats down a list. `APPROVED 2026-12-19 Δ-299` (amends D-84; Kaleb: "Ok for ticked checkboxes") `ud-checkbox-field` lines the box up with the text above it, the words `--space-2` after it; `CheckboxField` is its React twin (`PROPOSED Δ-304`). Its large tile, `ud-checkbox-tile`, a label around a `ud-checkbox` and its words, is one press target at least a touch target plus 12px above and below, for a list someone confirms item by item on a touch screen; ticked takes the selected boundary and fill, never the accent. `PROPOSED Δ-190`
- `switch`: a setting that is on or off.
- `slider`: a value picked along a range, with a 44px touch target.
- `tooltip`: a short label shown on hover after 400ms and at once on keyboard focus, never on touch; an optional shortcut shows as keycaps (see "Overlays"). `APPROVED 2026-12-13 D-82`
- `popover`: a box anchored to its trigger for content that is not a list, such as a short form or a preview; non-modal, on Base UI, never a menu (see "Overlays"). `APPROVED 2026-12-13 D-78`
- `menu`: a list of actions opened from a button; modal, no inputs, a destructive item last after a separator (see "Menus and pickers"). `APPROVED 2026-12-13 D-78`
- `context-menu`: the menu of a row or a card, opened by a right click, Shift+F10, the menu key or a long press; a shortcut, never the only path (see "Menus and pickers"). `APPROVED 2026-12-13 D-78`
- `kbd`: a keycap naming a shortcut beside the control it runs; decoration, with `aria-keyshortcuts` on the control. `APPROVED 2026-12-13 D-78`
- `combobox`: a field that types to find its value in a list, for a form (see "Menus and pickers"). `APPROVED 2026-12-13 D-79`
- `picker`: a value picked from a list with the search inside the popup, in a row, a cell, a peek or a toolbar; applies at once, never confirms (see "Menus and pickers"). `APPROVED 2026-12-13 D-79`
- `toaster`: the toasts, bottom end, and the undo model: a change that applies at once offers "Annuler" for 8s, and Ctrl+Z undoes it after the toast closed (see "Toasts and undo"). `APPROVED 2026-12-13 D-77`
- `copy-button`: copies a text a person needs elsewhere and says "Copié"; never the accent (see "Copying a text"). `APPROVED 2026-12-13 D-83`
- `confirm-dialog`: the alert dialog before a change that cannot come back; its title states the action and the confirm repeats it, red for a delete, neutral for a step that deletes nothing (see "Dialogs and sheets"). `APPROVED 2026-12-13 D-81` `APPROVED 2026-12-16 D-115`
- `drawer`: a bottom sheet for a phone task with a few fields, closed by a swipe down (see "Dialogs and sheets"). `APPROVED 2026-12-13 D-80`
- `tabs`: views of one area, switched in place; `variant="underline"` for the sections of a page or a record (see "Tabs and link tabs"). `APPROVED 2026-12-14 D-92`
- `link-tabs`: the sections of a page, or a list's saved views, as links in the underline look (see "Tabs and link tabs"). `APPROVED 2026-12-14 D-92`
- `search`: one field that finds within a list, with its clear button and Escape (see "Filters and views"). `APPROVED 2026-12-14 D-95`
- `filter-bar`: `FilterBar`, `FilterChip`, `AddFilter` and `FilterDrawer`, a list's filters as chips that exist only while set, with the state in the address (see "Filters and views"). `APPROVED 2026-12-14 D-90`
- `table`: rows of data under column headers. A wide table scrolls inside its own region. Its sticky header and sticky leading columns (`sticky="start"`) take the fill of the surface under the table (`APPROVED 2026-12-14 D-89`, see "Data tables"). Its caption starts at its start. In a card its first and last cells take the card's inset, and its total row the card's own fill, marked by its rule and its weight. `PROPOSED Δ-292, Δ-310`
- `edit-grid`: `EditGrid`, lines entered and corrected from the keyboard, as a job's cost lines: one Tab stop, the cell keys, sums, each change applied at once with "Annuler"; a list and a drawer under 768px (see "Boards and grids"). `APPROVED 2026-12-16 D-112`
- `data-table`: a table of records on TanStack Table 9: one sorted column, visible columns, one grouping with sums, the selection, the title cell that opens the row, the row's menus, and virtual rows past 1,000 (see "Data tables"). `APPROVED 2026-12-14 D-89`
- `pagination`: the pages of a long list or table, one line on a phone, the numbers on a desk (see "Data tables"). `APPROVED 2026-12-14 D-95`
- `list-row`: `ListRows`, `ListRow`, `ListRowGroup`, `ListRowMeta`, `ListRowCheck` and `ListRowsSelectAll`, a list someone works through: the title opens the row, the controls work in place, J and K move a highlight (see "Lists and rows"). `PROPOSED D-86`; `ListRowsSelectAll`, the visible "Tout sélectionner", `PROPOSED Δ-264`
- `bulk-bar`: the actions for the ticked rows, floating at the foot of a list or in a table's view bar; applies at once with its undo (see "Lists and rows"). `PROPOSED D-87`
- `toggle-group`: several choices each on or off on its own, such as the properties a list shows (see "Choosing one of a few"). `APPROVED 2026-12-14 D-93`
- `saved-views`: `ViewTabs`, a list's saved views as link tabs, with the unsaved dot and the view menu (see "Saved views and display"). `APPROVED 2026-12-14 D-91`
- `display-options`: `DisplayOptions`, how a list shows its view: group, sort, switches and visible properties behind one "Display" button (see "Saved views and display"). `APPROVED 2026-12-14 D-91`
- `dialog` and `sheet`: a modal window, and a panel from an edge that is full width on a phone (see "Dialogs and sheets").
- `icon-button`: an action shown by its icon alone, with the label it requires, which shows in a tooltip on hover and keyboard focus (see "Overlays"). `APPROVED 2026-12-13 D-82`
- `metric-card`: a figure and its change, positive, negative or neutral, kept apart from the status tones.
- `metric-group`: `MetricGroup`, several figures read together in one surface parted by 1px lines: two or more figures side by side; inside a card a figure is flat (see "Metric roles"). `PROPOSED Δ-306`
- `empty-state`: what an empty list or search shows, by its cause (no results, nothing yet, an error), with at most one way forward (see "Feedback primitives"). `APPROVED 2026-12-14 D-95`
- `progress`: how far a known amount of work has gone, as a bar with the value in words; indeterminate while the amount is not known (see "Feedback primitives"). `APPROVED 2026-12-14 D-95`
- `due-date`: `DueDate`, when something is due and where that stands, one mark for every list, peek and record. Row form: the date in the colour around it, muted in a meta line and ink in a property value ("ven. 18 déc.", `PROPOSED Δ-311`), or the word alone, "Bientôt" in 1 or 2 days, "Aujourd'hui", "En retard"; full form, the word and the date ("En retard · mer. 9 déc."). Overdue is the warning tone in Badge B's look, its fixed icon beside the word (D-65 system-wide, D-72); a date that is not late is words alone (D-75); done drops the status. A `<time dateTime>` whose accessible text holds the whole date and the status. A short date shows its year only in another year more than 6 months from today ("ven. 15 janv." in December; Kaleb, question 117, b). Weeks start on Monday. Static: a `<time datetime title>` with the words, `ud-badge ud-badge-warning ud-badge-icon` when overdue. `APPROVED 2026-12-16 D-99`
- `steps`: `Steps`, where someone stands in a short sequence they go through once; the React twin of `ud-steps`, the same `<ol>` with the current step `aria-current="step"`. `APPROVED 2026-12-16 Δ-208` Under 40rem the steps go two by two, so no step is left alone on a line. `PROPOSED Δ-321`
- `disclosure`: `Disclosure`, a heading that shows or hides the text under it; a native `<details>` and `<summary>`, the React twin of `ud-disclosure`, with `open` and `onOpenChange` on the `toggle` event. `APPROVED 2026-12-16 Δ-208` In `operations` a disclosure leads with its chevron, as a list group and `Fold` do; `presentation` keeps it at the end, for questions and answers. `PROPOSED Δ-318`
- `property-list`: `PropertyList`, `PropertyGroup`, `Property` and `PropertyFoot`, a record's properties, each label over the value changed in place (see "Records"). `APPROVED 2026-12-16 D-97`
- `record-layout`: `RecordLayout`, `RecordHeader`, `RecordSidebar` and `RecordMain`, a record's page, its main column beside its properties, "Détails" under 1024px (see "Records"); static `ud-record`. `APPROVED 2026-12-16 D-97, Δ-207, Δ-209`
- `editable-text`: `EditableText`, a text changed where it shows, Enter to save, Escape to put it back, "Annuler" for 8s (see "Records"). `labelAs="hint"` inside a heading names the button by the value alone and says the label in its hint (Kaleb, question 124, b); `validate` keeps the field open with the page's own message; `inputMode` names the phone keyboard; under 768px the field's text is at least 16px (D-43). `APPROVED 2026-12-16 D-97` (`validate` and `inputMode`: `APPROVED 2026-12-16 D-112`)
- `timeline`: `Timeline`, `TimelineDay`, `TimelineItem`, `TimelineHidden` and `TimelineComment`, a record's activity and comments (see "Records"); static `ud-timeline`. `APPROVED 2026-12-16 D-101, Δ-209`
- `board`: `Board`, `BoardColumn` and `BoardCard`, work that moves through stages as columns of cards, moved by the pointer, the keys or the card's menu (see "Boards and grids"); static `ud-board`. Not in `core`: one screen's part, as `data-table` is (D-111, Δ-240). `APPROVED 2026-12-16 D-111, Δ-231, Δ-232, Δ-247`
- `relative-time`: `RelativeTime`, when something happened, in words up to 7 days ("il y a 3 heures", "hier"), then the date; the whole date and time in its title and its accessible text, in tabular figures, on one shared minute. `focusable` adds a Tab stop and a Tooltip where the time is the only date shown, never in a feed. Static: a `<time datetime title>` with the words. `APPROVED 2026-12-16 D-99`
- `date-picker`: `DatePicker`, a day, or a day and its time, behind the Picker's triggers (chip in a row, ghost in a property column, field in a form); with `due` it shows the DueDate words. The popup, 280 wide: a typed field with what it reads on a live line (before any typing, forms to type after "Essayez :", "Essayez : demain, ven., 19 déc.", so the line never reads as one date; Kaleb, question 131, b), the presets Aujourd'hui, Demain, Lundi prochain, Dans 1 semaine, a Monday-first month (cells `--control-height`, today ringed in `--border-strong` and bold, the chosen day on the selected role, never the accent; a day that cannot be chosen struck through in the disabled ink), Effacer (under 768px beside the presets, so the sheet needs no scroll; Kaleb, question 126, b). In a peek the trigger is ghost, as the status and the owner beside it (question 121, b). Keys: Enter and ArrowDown in the field; arrows, Page Up and Down (Shift for a year), Home, End, Enter in the month; Escape closes and the focus goes back to the trigger. Under 768px it is the Picker's sheet on the bottom edge, the focus on the month. Modal, as the Picker. No static twin: a static form uses `<input type="date">` in `ud-input`. `APPROVED 2026-12-16 D-100, Δ-203`
- `time-field`: `TimeField`, a time typed as people write it ("14h30", "2:30 pm"), shown "14 h 30", with a list of steps (15 minutes) between `min` and `max`, opened on the step nearest the time. A time it cannot read, or out of range, keeps its text with `aria-invalid` and says so under the field. Field (forms) and ghost (a property column). No static twin: a static form uses `<input type="time">`. `APPROVED 2026-12-16 D-100, Δ-204`
- `breadcrumbs`: `Breadcrumbs`, where a page sits: the ancestors as muted links, the page itself in ink (`aria-current="page"`), one line, each label cut at 16rem, the separators drawn by the stylesheet. Under 768px only the parent shows, after a back chevron (lucide ChevronLeft drawn as a 1rem mask, never a text arrow; Kaleb, w4-record-top), 44 high. A crumb may carry a chevron menu of its sibling views. The product's router link goes in `linkAs`, as DataTable's (Kaleb, question 122, b). Static: `ud-breadcrumbs`, the same markup. `APPROVED 2026-12-16 D-102, Δ-205`
- `AppShellHeader`, in `app-shell`: the top of a record or a list page, in the work panel's top. Breadcrumbs, then the actions and the one accent button on the right; the title (the page's `<h1>`, `--text-h1`) with a status icon before it and its one box, the badge, after it, on a row that wraps so the badge drops under a long title (`PROPOSED Δ-312`); a category is words in the description; a muted description; the tabs, which replace the bottom rule. Under 768px the accent goes full width under the title. `APPROVED 2026-12-16 D-102`
- `command-menu`: `CommandMenuProvider`, `useCommands`, `useCommandContext` and `useCommandMenu`, everything the app can do one Ctrl or Cmd+K away (see "Command menu"). `APPROVED 2026-12-14 D-94`
- `responsive-collection`: one collection with its desk and phone layouts given separately; `mount="one"`, the default from v5.0.0, mounts only the one that fits after hydration, and `mount="both"` keeps both in the DOM, one hidden by CSS (`APPROVED 2026-12-14 D-89`; the default `APPROVED 2026-12-16 Δ-241`).
- `lockup`: the logo, the `header-lockup` entry above.
- `page-canvas` and `app-shell`: the page shells, one per profile (see "Profiles").
- `nav-item`: `NavItem`, one page in `AppShell`'s sidebar or its phone sheet, the current one marked with `aria-current="page"` as a tab of the work panel, never the accent; and `NavGroup`, a titled group whose heading folds it away (D-69, proposed). An open group's chevron shows only while its heading is hovered or focused, on a device with hover; a closed group keeps it. `PROPOSED Δ-317` In the rail (see "Layout and responsive behavior") an item shows its label and count in a Tooltip and a group shows every item; `useSidebarMode` and `SidebarToggle` fold it. `APPROVED 2026-12-16 D-103`. While its count loads, `countLoading` holds the counter's room with a placeholder of a figure's size (the Skeleton's muted bar, `PROPOSED Δ-307`), hidden from assistive technology, so nothing moves when the count comes (D-58); `countProps` reach the Counter and the placeholder. In the rail the placeholder leaves the sight with the count. `PROPOSED Δ-275`
- `counter`: a count beside a label, a plain figure in the muted text with no box; nothing shows at 0 (D-72, amended by Δ-307, `PROPOSED`).
- `task-check`: the tick of a task row, inside `data-scenario="task"` only (see "Task tool, D-65").
- `progress-ring`, `rolling-consistency-chip` and `moment`: see "Motion primitives".
- `committed-input`: `CommittedInput`, an always-open field that saves on blur or Enter, never while typing, only when changed; figures read in French and English. `PROPOSED Δ-267` `onCommit` may return, or resolve to, the value the page kept, and the field shows it. `PROPOSED Δ-314`
- `autocomplete`: `Autocomplete`, a free text such as an address with suggestions fetched as one types, anchored under the field (see "Choosing a select"). `PROPOSED Δ-270`
- `appearance-provider`: `AppearanceProvider`, the Appearance setting held once for the whole app, and `useAppearanceContext()`, which its settings section and its pages read (see "Appearance: theme and density"). `PROPOSED Δ-274`
- `appearance-settings`: `AppearanceSettings`, the Appearance section of a product's settings page, theme and density in one order and one set of words, both segmented, reading `AppearanceProvider`; static twin `ud-appearance` (see "Appearance: theme and density"). `PROPOSED Δ-320`
- `fold`: `Fold`, a section that folds with its own buttons beside the fold, such as a garment line's Dupliquer and Retirer; its toggle is a button in the heading (see "Records"). `PROPOSED Δ-276`
- `presence`: `Presence`, who else is viewing a record, a stack of small avatars in its header or a dot in a row's meta (see "Records"). `PROPOSED Δ-277`
- `checkbox-field`: `CheckboxField`, a checkbox and its words on one line, the whole line the press, the box lined up with the text above it; the React twin of `ud-checkbox-field`. `PROPOSED Δ-304`
- `code-block`: `CodeBlock`, a block of code shown exactly as written that scrolls in its own box and copies itself, and `Code`, the inline code of a sentence (see "Typography"). Static twin: `ud-code-block` and `ud-code`. `PROPOSED Δ-283`

## Registry components

The source registry includes these base components: button, badge, alert, card, input, textarea, select, native-select, choice-group, checkbox, switch, slider, field, description-list, dialog, sheet, tooltip, tabs, table, spinner, skeleton, and pressable.

The application patterns are icon-button, status-badge, avatar, metric-card, empty-state, responsive-collection, and gallery. Static batch 1 ships five patterns as `ud-*` classes in `dist/tokens.css` before their React twins: `ud-search`, `ud-progress`, `ud-steps`, `ud-pagination` and `ud-disclosure` (`APPROVED 2026-12-13 D-74`). Wave 3 brings `Search`, `Progress` and `Pagination`; wave 4 brings the React `Steps` and `Disclosure`, with the same markup as `ud-steps` and `ud-disclosure`, both in `core` (`PROPOSED Δ-155` `APPROVED 2026-12-16 Δ-208`). `pagination` is the first in the registry: `Pagination`, in `core`, writes the `ud-pagination` markup (`APPROVED 2026-12-14 D-95`). Pagination is one line on a phone and the numbers on a desk: under 768px "Précédent", "Page 5 sur 12" (`ud-pagination-page`), "Suivant"; from 768px the page links, the current one `aria-current="page"`. `APPROVED 2026-12-13 D-74 amended, Δ-145` (Kaleb, 2026-12-12: "Previous, Page 5 of 12, Next (Recommended)") The page shells are page-canvas (`presentation`) and app-shell (`operations`), with nav-item and counter for the operations sidebar. The `use-appearance` hook sets theme and density on `<html>` (README "Appearance"). The `use-overlay` hook is the overlay foundation `Dialog`, `Sheet`, `Select`, `Tooltip` and every Base UI overlay read (see "Overlays"); it is in `core` and imports no Base UI. `list-row`, with the `use-selection` and `use-shortcut` hooks, is in `core` and imports no Base UI; `use-shortcut` installs `undo-core.ts` for its field guard, so `undo-core.ts` is in `core` too (`PROPOSED D-86, D-88`). `bulk-bar` is in `core` from v5.0.0; in v4 its "•••" and its Pickers kept it out (`PROPOSED D-87`, `APPROVED 2026-12-16 D-109`). `search` and `link-tabs` are in `core` and import no Base UI; `filter-bar` is too from v5.0.0 (its Menu, Picker and Drawer kept it out in v4), and it installs `view-state.ts` (`APPROVED 2026-12-14 D-90, D-92, D-95`). TanStack Table and Virtual belong to the items that use them, never to `core`: `data-table` adds both and is installed by name, `@udesign/data-table` (`APPROVED 2026-12-14 D-89`). `popover`, `menu`, `context-menu`, `combobox`, `picker`, `drawer` and `toaster` are in `core` from v5.0.0, which installs `@base-ui/react` and `sonner` (`APPROVED 2026-12-16 D-109, Δ-240`); in v4 each was installed by name, since it added one of them (`APPROVED 2026-12-13 D-76, D-77`). `kbd`, `confirm-dialog` and `copy-button` are in `core`; `choice-group` and `copy-button` install their cores (`choice-group-core.ts`, `copy-core.ts`), which `dist/ud-static.js` runs too (`APPROVED 2026-12-13 D-83`). Static batch 2 ships `ud-product-tile` as a static pattern with no React twin (see "Static pages"). `icon-button` installs `tooltip`, which shows its label (`APPROVED 2026-12-13 D-82`). The `core` registry item installs the recommended set, shells included. `avatar` is not in `core`: install it by name, `@udesign/avatar`, like the items named next that core leaves out. Neither is `task-check`, the task tool scenario's tick (D-65): install it by name, `@udesign/task-check`, and render it only inside `data-scenario="task"`. The record (v4.3.0): `record-layout`, `property-list`, `steps` and `disclosure` are in `core` and import no Base UI; `editable-text` fires toasts and installs `edit-core.ts`, and is in `core` from v5.0.0 (Δ-240); `timeline` is a product's feed, installed by name (`APPROVED 2026-12-16 D-97, D-101`).

`progress` is in `core` and imports no Base UI; it and `empty-state` render their static twins' classes (`APPROVED 2026-12-14 D-95`). `due-date` and `relative-time` are in `core`; both install `date-core.ts`, the days, times, zones and their words with no React and no library, and neither adds a package (`APPROVED 2026-12-16 D-99, Δ-193`). `react-day-picker` 10 and the `date-fns` it brings belong to the date picker, never to `core` (`APPROVED 2026-12-16 D-100, Δ-192`). `date-picker` is not in `core` (it adds `react-day-picker`); `time-field` is from v5.0.0 (in v4 it added `@base-ui/react`); both install `date-core.ts`. `breadcrumbs` is in `core` and imports no Base UI; `AppShellHeader` ships in `app-shell` (`APPROVED 2026-12-16 D-100, D-102`). `command-menu` is in `core` from v5.0.0 (in v4 Base UI Autocomplete kept it out), and it installs `command-core.ts`, the filter, the order and Recent with no React (`APPROVED 2026-12-14 D-94`).

`board` is not in `core`: a product that shows work in stages installs it by name, `@udesign/board`, with `board-core.ts` (the layout, the keys, the grab, the drop place, the auto-scroll, the limit and the words, no React). `APPROVED 2026-12-16 D-111, Δ-231, Δ-247`

`peek` is in `core` from v5.0.0 (in v4 its phone form, the Base UI Drawer, kept it out). It installs `peek-core.ts` (the width, the mode by width, the step and `?item=` in the address, no React) and `view-state.ts` (the address). `APPROVED 2026-12-16 D-96, Δ-197`

`toggle-group`, `saved-views` and `display-options` are in `core` from v5.0.0 (in v4 each added `@base-ui/react`), and so is the `use-view-state` hook, which reads the Toaster; it installs `saved-views-core.ts` and `view-state.ts` (the filter bar's address model, so a chip and a view write one format), neither with React. `APPROVED 2026-12-14 D-91, D-93`

**`core` in v5.0.0** (`APPROVED 2026-12-16 D-109, Δ-240`): it installs `@base-ui/react` ~1.9.0, `lucide-react` and `sonner` and no `@radix-ui` package; every part composes through `render` and none takes `asChild`. The items that stayed out in v4 only because they added Base UI or sonner are in it: Popover, Menu, ContextMenu, Combobox, Picker, Drawer, Toaster, BulkBar, FilterBar, ToggleGroup, `use-view-state`, SavedViews, DisplayOptions, CommandMenu, Peek, TimeField and EditableText, with their cores. A product bundles only what it imports: every part imported, `core` is 231.3 KB gzip, about what v4.3.0's `core` plus those items installed by name weighed (233.4); without them it is 131.3 (v4.3.0's `core`, 97.3). Still installed by name: `data-table`, `date-picker`, `gallery`, `board`, `edit-grid`, `task-check`, `timeline`, `avatar` and the motion primitives.

**`core` in v5.1.0** (`PROPOSED`): it also installs `committed-input` with `grid-core.ts` (Δ-267), `autocomplete` with `autocomplete-core.ts` (Δ-270), `appearance-provider` with `appearance-script.tsx`, which `use-appearance` installs too, with no "use client" (Δ-274), `fold` (Δ-276), `code-block`, which installs `copy-button` (Δ-283), and `metric-core.ts`, which `metric-card` installs beside it (Δ-284). None adds a package: Autocomplete and `MenuLinkItem` are Base UI parts `core` already holds. `presence` is installed by name, with `avatar` and `tooltip` (Δ-277); `nav-item` now installs `skeleton` (Δ-275). Still installed by name: `data-table`, `date-picker`, `gallery`, `board`, `edit-grid`, `task-check`, `timeline`, `avatar`, `presence` and the motion primitives.

**`core` in v5.2.0** (`PROPOSED`): it also installs `metric-group`, which installs `card` and `metric-card` (Δ-306), `checkbox-field`, which installs `checkbox` (Δ-304), `appearance-settings` with `appearance-core.ts`, beside `appearance-provider` (Δ-320), and `overflow-edges.ts`, which `saved-views` and `board` install (Δ-316). None adds a package.

The motion primitives - progress-ring, rolling-consistency-chip, and moment - are deliberately excluded from `core`, and so is gallery, which adds swiper to an application's dependencies. See "Motion primitives" above; `moment` in particular is gamification-exclusive and should only land in a repository that has declared `data-game="on"`. `APPROVED 2026-10-26 D-54` for the gallery

Registry components must:

- Consume semantic variables only.
- Forward refs where the underlying element supports a ref.
- Preserve `className` extension and useful data attributes.
- Support keyboard operation and visible focus.
- Keep interactive client boundaries local to the component that needs them.
- Use native semantics before adding ARIA.
- Keep touch targets and mobile layout behavior in the source component.

Generated registry JSON is not an authoring surface.

From v5.0.0 no registry part sets `--removed-body-scroll-bar-size`: Base UI's scroll lock writes `overflow: hidden` on `<body>` and, when the window has a classic scrollbar, `scrollbar-gutter: stable` on `<html>`, while a modal overlay is open (`APPROVED 2026-12-16 D-110`). `dist/tokens.css` still registers the property as one that does not inherit, for a product's own Radix parts until they move: setting and clearing it then restyles `<body>` alone instead of every element of the page. Read it on `<body>` only: below `<body>` it is `0px`. `APPROVED 2026-10-26 D-45`

## Showcase acceptance

The showcase must demonstrate:

- Light and dark themes in both design profiles.
- Every tone family in surface and solid treatments.
- Positive, negative, and neutral metrics.
- Eight chart series with readable labels and semantic tooltip treatment.
- Four entity families.
- Hover, pressed, selected, focus, and disabled states.
- Responsive collections, mobile dialogs, and minimum touch targets.
- Empty, loading, error, and populated examples where relevant.
- Motion intensity 1 and 2, in both design profiles and both themes, plus the reduced-motion rendering.
- Every ratified scenario, on its own page, in both themes and at 375px.
- The approval tool (`?approve=<id>`, linked from the toolbar as "Approvals"): every release that changes what people see ships `approvals/<release-id>.json`, and Kaleb approves it there, item by item in live frames (`approvals/README.md`, `APPROVED 2026-12-16 D-114`). The tool page is showcase tooling, not a product screen, so ban 27 does not apply to it (lead's reading).

The historical version selector may show a reduced matrix for releases that predate a semantic role. Current unreleased output must cover the complete matrix.

## Banned design patterns

This is the one numbered list. Bans 1-19 keep the numbers they carried in `udesign-docs/standards/design/udesign-contract.md`, so a citation of "ban N" from before v2.0.0 still resolves. New bans append after the last number and never move. An audit cites each finding by its number.

### From the contract (1-19)

1. `var(--ud-*)` anywhere in consumer source (for example `app/`, `components/`, `lib/`).
2. Raw Tailwind palette utilities (`bg-slate-*`, `text-red-500`, `border-zinc-*`, any `{property}-{palette}-{number}`).
3. Color literals (`#hex`, `oklch()`, `rgb()`, `hsl()`) in app code. Allowed only for genuinely intentional data (map markers, user-picked swatches, product imagery) and must carry a `design-ok: <reason>` comment on or above the line.
4. Raw shadow utilities (`shadow-sm` .. `shadow-2xl`, `drop-shadow-*`). Use `--shadow-1/2/3`: in `operations` for true overlays only (ban 21); `presentation` may also elevate cards.
5. `backdrop-blur` / glassmorphism / frosted translucent panels. Solid semantic surfaces only.
6. Gradient-clipped text (`bg-clip-text`) and decorative gradients used for hierarchy.
7. `uppercase` combined with wide tracking.
8. `vh`, `dvh`, `h-screen` for layout heights. Use `svh`.
9. Native `<select>`, checkbox, radio, range controls outside `components/ui`. On a static page, which has no `components/ui`, a native control wearing its `ud-*` twin (`ud-checkbox` on a checkbox, `ud-native-select` around a `<select>`) is allowed; a bare one is not. A choice of a few is `ud-choice-group`, not native radios. `APPROVED 2026-12-13 D-84`
10. Cool slate/zinc/gray neutrals in any form. UDesign neutrals are warm stone; they come from semantic roles, never restated locally.
11. Color-only communication of status, metric, entity, or chart meaning.
12. Pill-shaping every container. `rounded-full` is for genuine pills (avatars, dots, a switch's track), not cards, inputs or badges (a badge is a 4px tag, D-72).
13. Icon-only interactive controls without an accessible name.
14. Em-dashes in UI copy and docs: use hyphens or colons.
15. An async control with no pending state. A control that awaits and shows nothing until the promise settles is banned regardless of correctness.
16. An interactive element with no pressed state. `:hover` is not a substitute: it does not exist on touch and does not fire for keyboard activation.
17. Internal navigation through a raw `<a href>`. Use the framework's link primitive, so the client-side transition, prefetch, and loading state can run at all.
18. `<Suspense fallback={null}>`, and any other fallback that renders nothing. A boundary that falls back to nothing is a boundary that communicates nothing.
19. A hardcoded duration or easing value in application code (`duration-200`, `300ms`, `ease-out`, a literal cubic-bezier). Duration and easing come from motion roles.

### Added in v2.0.0

20. Tiny interactive targets hidden inside visually compact controls on touch. On a touch pointer or a phone, a control may look shorter than 44px; the hit area behind it may not (see the responsive contract's `--touch-target-min`). On a fine pointer from `md`, operations controls are 32px (`APPROVED 2026-12-13 D-69`, amending D-33; the floor's 40px went with the floor, `APPROVED 2026-12-13 Δ-142`).
21. A shadow, raw or semantic, on an ordinary content card in the operations profile. `--shadow-1/2/3` stay reserved for true overlays (dialogs, menus, popovers) there.
22. Screen-level celebration: full-viewport overlays, particle bursts, confetti, or any reaction beyond intensity 2.
23. Motion as the sole indicator that a state changed. The non-motion signal (state, text, or icon) must exist independent of the animation.
24. Intensity that varies between the presentation and operations profiles.

### Visual tells of machine-generated UI `APPROVED 2026-09-01 D-10`

25. Generic sans-serif paired with cool slate neutrals and a decorative gradient, used together as a default aesthetic.
26. Uniform emphasis: more accent-filled controls than "Emphasis and hierarchy" allows, so no single action reads as the primary one.

### Added with the page shells `APPROVED 2026-09-02 D-20`

27. A screen outside its profile's shell: an `operations` screen not composed in `AppShell`, or a `presentation` screen composed in `AppShell`.

### Added in v3.0.0 `APPROVED 2026-09-29 D-35`

From GlobalVision's UI polish sweep, where 149 of 168 defects were valid components composed badly.

28. A fill role used as a text or icon colour: `--primary`, `--secondary`, `--muted`, `--destructive` or `--accent` as `color` (`text-destructive`, `text-[var(--primary)]`, `color: var(--muted)`). Pair a fill with its `-foreground`; accent text is `--primary-text` and destructive text is `--tone-danger-foreground`. The checker names the replacement.
29. Uncontained content (see "Containment"): content touching a container's edge, a second inset inside a body that already has one, or a card stripped of its own surface to fake either.
30. A toolbar that wraps from `md` up: `flex-wrap` on `AppShellToolbar` without a `max-md:` prefix. It holds one row; what does not fit moves into a menu.
31. A card stretched to a taller neighbour's height, leaving a band under its content (see "Card grids").
32. A scroll region sized by `flex-1` with no definite height above it. It never scrolls and spills over what follows. Every flex ancestor up to a fixed or `svh` height takes `min-h-0`.

### Added in v3.3.0 `APPROVED 2026-10-26 D-50`

33. Spacing off the roles (see "Layout and responsive behavior"), from 8px up: a gap, a stack's `space-*` or a margin of a value between the spacing roles, such as `gap-2.5` (10px), `gap-5` (20px) or `md:gap-12` (48px). Under 8px a stack's half step, 2px or 6px (`space-y-0.5`, `gap-1.5` in a grid), is not a finding. Geometry is not spacing: a control's padding, an icon's gap beside its label, a negative margin, a margin that aligns an icon, a padding role such as `--surface-padding`.

## Known limits

- Registry components are source-owned after installation. Consumers are responsible for merging later updates.
- Automated contrast, interaction, and visual regression coverage must continue to expand alongside the registry.
- Product-specific maps, editors, charts, and domain workflows remain in their applications.
