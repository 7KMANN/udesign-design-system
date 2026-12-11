# Component audit: Boutique, UDesign Pages, Shop Floor, status page, Parquet workbench

ECH-527, components phase. Written 2026-12-11 on branch `feat/ops-reskin-proposals`, one commit
past release v3.9.0. Research, not a decision: nothing here is approved or released.

What it is: for every consumer except GlobalVision, which components it takes from the design
system, which it builds itself, and where it has drifted. It ends with the components every
consumer re-invents and what a static (no React) version of each would need for UDesign Pages.

Read with the siblings: `inventory.md` (what the system ships), `modern-trackers.md` and
`workbench.md`. The earlier consumer map is `docs/research/2026-12-ops-reskin/consumers.md`; this
file does not repeat its pins and migration sizes, it goes one level down, to components.

Paths are relative to `C:/Users/Kaleb/WEBDEV/` unless a line says otherwise. Every count was taken
today from the files named. The owner's pick for operations is **B. Clear Ledger with A. Quiet
Canvas's cards**; the inventory file covers what that pick changes in the components themselves.

## The five findings that matter most

1. **Version lag is not the problem; local re-invention is.** From v3.6.0 to v3.9.0 the component
   layer barely moved: `dist/ud-gallery.js` is byte-identical in all five tags, the static twin
   (`css/components.css`) gained only `ud-avatar`, and the registry gained only `avatar` and
   `task-check` (`git diff --stat v3.6.0 v3.9.0 -- css/components.css js/ registry/new-york/ui/`).
   Boutique's 33 copies in `components/ui` are byte-identical to the registry once line endings and
   shadcn's stripped `"use client"` lines are ignored. Every consumer is current on what the system
   ships. What differs is what each one had to build because the system does not ship it.
2. **The same 15 or so components are hand-built four or five times.** Status badges with tones,
   alerts and banners, segmented toggles, tabs, dialogs and drawers, a text-link button, a
   destructive button, a pending button, search fields, metric cards, disclosures, steppers,
   toasts, copy buttons and pagination appear in Shop Floor, UDesign Pages' admin pages, the status
   page admin and the Parquet report, each with its own class names. The static twin's own test
   (`tests/component-css.test.mjs:33-56`) skips most of these with the reason "no generator wrote
   one". That reason is now false: hand-written static pages wrote them.
3. **UDesign Pages does not use the static classes that were made for it.** `ud-page-header`,
   `ud-lockup`, `ud-description-list`, `ud-app-shell` and `ud-avatar` appear on zero UDesign Pages
   pages and in zero generators; `ud-contact-footer` on one page (the font catalogue). The admin
   console and the Selection runner use no `ud-` component class at all. Three older generators
   go further and **redefine** `.ud-btn`, `.ud-btn-primary`, `.ud-btn-secondary`,
   `.ud-btn-outline`, `.ud-badge`, `.ud-h1`, `.ud-h2` and `.ud-label` with pixel values, and add
   look-alike classes (`ud-header`, `ud-lock`, `ud-footer`, `ud-conf`) that are not the system's.
   The site carries 7,607 lines of local CSS in 31 style sources, 168 class families.
4. **The colour swatch picker and the product tile are UDesign Pages' biggest local components**
   (165 and 166 rules across pages), ahead of everything else. The system has both in React
   (`ChoiceGroup variant="swatch"`, `Pressable` plus `Card`) but neither as a static class, so every
   generator writes its own. A static choice group is the single highest-value addition for
   UDesign Pages.
5. **Shop Floor is the richest static consumer and the clearest spec for the static twin.** It
   composes from `ud-` classes and then extends them in exactly the places the twin is missing:
   tone variants on `ud-badge`, a pending state on `ud-btn[aria-busy]`, a destructive and an
   outlined "next step" button, a text-link button, segmented controls, link tabs, an undo toast,
   a checklist tick, a disclosure, a skeleton and a five-step stepper. Its operator screen is a
   full-screen kiosk shell with no system equivalent and no ratified scenario.

## How components reach each consumer

| Consumer | Profile | Components from the system | Tokens | Local styling |
|---|---|---|---|---|
| Boutique, organizer and staff | `operations` (`operations.html`), `AppShell` | 33 registry copies in `src/app/components/ui`, `@udesign` registry pinned `v3.7.1` (`components.json`) | npm `github:...#v3.7.1`, imported in `src/app/styles/operations.css` | Tailwind 4 utilities in TSX; 112 lines of CSS in `src/app/styles/` |
| Boutique, participant | `presentation` (`participant.html`), `PageCanvas` | same copies | same, `participant.css` | same |
| UDesign Pages, generated catalogues | `presentation` | static `ud-` classes and `ud-gallery.js`, copied into `public/design-system/v3.6.0/` | same copy | `<style>` blocks written by Python generators |
| UDesign Pages, hand-written pages and admin | `operations` (admin, runner, font admin), `presentation` or none (older pages) | almost none (see section 2) | four generations of copies: v1.5, v3.1.0, v3.6.0, v3.6.0 functional | `<style>` blocks and per-page `style.css`, up to 790 lines a page |
| Shop Floor (Claude artifact) | `presentation`, set by script on the root | static `ud-` classes, v3.9.0 `dist/tokens.css` inlined | inlined | a second `<style>` block of local CSS |
| Status page and its admin | none set; the v1 functional sheet applies at `:root` | none (v1.3.1 had no components) | npm tarball `v1.3.1`, `tokens-functional.css` | `src/index.css`, 964 lines |
| Parquet workbench report | `functional` (a dead value in v3) | none | embedded `tokens-functional.css` v1.5.0 | `workbench_css.py`, 72 lines (11 KB) of minified CSS |

## 1. Boutique

### Inventory and origin

`udesign-boutique/src/app/components/ui/` holds 33 files: 32 registry items plus `gallery-core.ts`.
Compared with `git show v3.7.1:registry/new-york/ui/<file>` and with `v3.9.0`, using
`diff --strip-trailing-cr`:

- 26 files are identical.
- 6 differ only by the two-line `"use client"` header that shadcn drops when `rsc` is `false`
  (`choice-group`, `dialog`, `gallery`, `select`, `switch`, `tooltip`).
- `gallery-core.ts` lacks its four-line header comment.
- No file carries a local edit. Between v3.7.1 and v3.9.0 the registry only added `task-check.tsx`
  (`git diff --stat v3.7.1 v3.9.0 -- registry/`), so the pin costs Boutique nothing today.
- Not installed: `moment`, `progress-ring`, `rolling-consistency-chip`, `task-check`. Correct: none
  belongs in Boutique.
- The checker, run from this repository against `src/app` (132 files), reports 0 findings.

How often each item is imported by the 65 feature files (`grep -l` on `components/ui/<name>`):

| Used a lot | Used once or twice | Installed, never used |
|---|---|---|
| `button` 37, `alert` 17, `field` 13, `input` 12, `skeleton` 12, `badge` 9, `status-badge` 9, `dialog` 8, `card` 6, `page-canvas` 6, `table` 6, `select` 5 | `choice-group` 3, `spinner` 3, `checkbox` 2, `lockup` 2, `sheet` 2, `switch` 2, `tabs` 2, `textarea` 2, `app-shell` 1, `avatar` 1, `description-list` 1, `gallery` 1, `metric-card` 1, `pressable` 1 | `empty-state`, `icon-button`, `native-select`, `responsive-collection`, `slider`, `tooltip` |

### Local feature components

| Component | File | What it is | System equivalent |
|---|---|---|---|
| `Shell` | `operations/Shell.tsx` | `AppShell` with the lockup in the sidebar, the page's `h1` and one action in the toolbar, one pane | `AppShell`. The sidebar holds only the lockup: no navigation. |
| `useDesktopLayout` | `lib/media.ts` | `matchMedia('(min-width: 48rem)')` so a list draws one layout, table or cards | Replaces `ResponsiveCollection`, which mounts both trees and hides one with CSS. With 500 people that is a thousand rows (the file's own comment). Used by `Entry`, `People`, `BoutiqueList`. |
| `People`, `KitGrid` | `operations/organizer/` | table on desktop, a card per person on a phone, a Radix `Select` per row | `Table` plus cards, by hand. No data-table component. |
| `PagedList`, `RosterState` | `operations/staff/` | search field, first 100 rows, "Afficher 100 de plus", loading and error room | No list, search or pagination component. |
| `Say` | `operations/organizer/Say.tsx` | a one-line live region beside the control that acted, icon plus words | No inline action-result component. |
| `CopyButton`, `KeyField`, `CopyLink` | `components/`, `operations/staff/`, `participant/` | copy to clipboard, the result on the button for two seconds at a fixed width; a link shown once | None. Ported from UDesign Pages' portal script. |
| `Confirm`, `HeldDialog` | `operations/organizer/`, `operations/staff/` | a confirm dialog; a dialog that cannot close while its action runs | `Dialog` with `closeDisabled` and `hideClose` covers the mechanics, not the pattern. |
| `dialog.css` | `styles/dialog.css` | enter and exit motion for `Dialog` and `Sheet` (`boutique-dialog`, `boutique-sheet`), on motion roles | The registry `Dialog` and `Sheet` have no enter or exit motion of their own. |
| `QuantityStepper` | `participant/pickers.tsx` | minus, value, plus, 44px targets, press state | None. |
| `ColourPicker`, `SizePicker`, `OptionPicker` | `participant/` | thin wrappers on `ChoiceGroup` (swatch, button, rows) | `ChoiceGroup`. Good use. |
| `CartBar`, `CartSheet` | `participant/CartSheet.tsx` | sticky bottom bar on `--shadow-3`, opens a `Sheet` | None for the bar. |
| `Notices`, `PreviewNotice`, `InventoryNotice` | `participant/` | banners in tone families, one live region | `Alert` with `tone`. Good use. |
| `Totals`, `ProductionGrid` | `operations/organizer/Totals.tsx` | metric cards and a size-by-product grid | `MetricCard`, `Table`. |
| `History`, `Flags` | `operations/staff/` | version history per person; price gaps | Cards in a `PagedList`. |
| `StaffLink` | `operations/staff/nav.tsx` | the app's link primitive (ban 17), with a leave guard | None: Boutique has no router. |
| link style string | `operations/staff/BoutiqueList.tsx:39` | a 533-character line, nearly all one class string, for a text link in a table with a touch target on coarse pointers | `Button variant="link"` exists; it was not used. |
| `num` | `participant/pickers.tsx:13` | the numeric pair (`--font-numeric`, `--font-numeric-variant`) as a class string, imported by 9 files | `TableCell numeric` covers table cells only. |

### Drift

- **Sizes off the roles.** 123 arbitrary `rem`/`px` values in 23 feature files; `text-sm` 158 times
  and `text-xs` 38 times instead of `--text-*` roles. The checker does not flag either.
- **Skeleton heights per breakpoint.** `operations/organizer/Dashboard.tsx:111-127` sets each
  skeleton's height at seven hand-measured widths (`h-[79.4rem] min-[486px]:max-[542px]:h-[60.4rem]
  ...`) to meet "sized to the content it replaces". Correct, but it breaks on the next copy change.
  A skeleton that copies the real layout (render the real component with placeholder text) would
  not need the numbers.
- **`Select` where the system says `NativeSelect`.** DESIGN.md "Choosing a select" sends a dense
  grid of many selects to `NativeSelect`. `KitGrid` and `People` keep the Radix `Select` on
  purpose: while a list is open, `pointer-events: none` on `<body>` stops the press that closes it
  from landing on "Envoyer" in the next row (`styles/operations.css` comment, ruling R69). The
  system's rule and Boutique's ruling disagree; the rule should name this case.
- **Cards.** `Card` is used in 6 files. Pick A's borderless card reaches Boutique only through a
  registry refresh, since the copies are source-owned.

## 2. UDesign Pages

`udesignpages/` has no build: Python generators in `scrapers/` write static HTML into `public/`,
and hand-written pages live beside them. `agents.md` is the entry point.

### Where each kind of page gets its styles

| Kind | Pages | Tokens | Profile | Local CSS | `ud-` component classes |
|---|---|---|---|---|---|
| Curated selections, `generate_selection.py` | `019e45b8`, `1b8000a7`, `019e9000`, `8b436861`, and `2b767aec` (same family; its generator was not traced) | `design-system/v3.6.0/tokens.css` | `presentation` | 57 to 97 lines a page, identical across a catalogue's product pages | `ud-page-canvas`, `ud-page-section(-band)`, `ud-btn*`, `ud-card`, `ud-pressable`, `ud-badge`, `ud-gallery`, `ud-table` (size chart), type helpers |
| Older catalogues, `generate_catalog.py` family | `019e34a7` (HPG), `2b1a3e5c` (toques), `019d7262` | v3.6.0 | `presentation` | 113 to 287 lines | redefines `ud-btn*`, `ud-badge`, `ud-h1`, `ud-h2`, `ud-label`; adds `ud-header`, `ud-lock`, `ud-footer`, `ud-conf`, `ud-copy`, `ud-client-name`, `ud-u` |
| Full HPG catalogue, `generate_full_catalog.py` | `7d9488db` (1,448 HTML files) | v3.6.0 | `presentation` | `catalog.css`, 225 lines, 40 class families | `ud-btn*`, `ud-card`, `ud-input`, `ud-page-section`, `ud-pressable` |
| Admin console | `f613d8ca/index.html` | v3.6.0 | `operations` | 646 lines | none (only the shared perf snippet names `.ud-btn`) |
| Selection runner | `4b9e2a1c/index.html` + `selection/engine.js` | v3.6.0 | `operations` | 790 lines | none |
| Font admin | `f613d8ca/admin/019d0d36-....html` | v3.6.0 | `operations` | 585 lines | `ud-input` 11, `ud-badge` 11, `ud-btn*` 18, `ud-empty-state`, type helpers |
| Font catalogue | `019d0d36/index.html` + `font-engine.js` | v3.6.0 | `presentation` | 251 lines | the most complete user: page canvas, sections, band, card, badge, empty state, contact footer |
| Order forms ("Bon de commande") | `5417491f`, `621534a5` | `v3.6.0/tokens-functional.css` | `functional` (dead) | 627 and 570 lines | none; loads `html2pdf.js` from cdnjs |
| Older hand pages | `019d1c56`, `59155feb`, `8f1e29c4`, `f7a2c8b9` | v3.6.0 | none set on most | 374 to 693 lines | few |
| Legacy pages | `019e229c`, `86f8cd2c`, `d19b7163`, root `index.html` | v1.5 `design-system/udesign-tokens.css` | none | per-page `style.css` | none |
| One page on v3.1.0 | `019d6d47` | `@import '../design-system/v3.1.0/tokens.css'` inside `style.css`, plus Google Fonts | none | 287 lines | none |

The v3.6.0 copy is faithful: the SHA-256 of `tokens.css`, `tokens-functional.css` and
`ud-gallery.js` in `public/design-system/v3.6.0/manifest.json` match the files on disk and
`git show v3.6.0:dist/tokens.css`.

### How the gallery is used

- Pages link Swiper 14.3.0 from `public/shared/gallery/swiper-14.3.0/` and
  `design-system/v3.6.0/ud-gallery.js`; the skin comes with `tokens.css`. Generators emit the
  markup through `scrapers/shared/ud_gallery.py` (`head()`, `gallery()`, `default_colour()`), kept
  equal to `udGallery.markup()` in the script.
- Every generated product page carries one: 144 of 147 pages in the seven generated catalogues
  counted, plus the full HPG catalogue's product pages (sampled). Each also calls
  `udGallery.show()` or `setPhotos()` from its own colour swatches: the swatches are page code
  (`public/shared/gallery/README.md`, "Colour swatches stay page code").
- Two older pages (`019d6d47`, `d19b7163`) run the v3.6.0 `ud-gallery.js` with the older standalone
  skin `public/shared/gallery/ud-gallery.css`, because their token files (v3.1.0 and v1.5) do not
  carry the gallery skin. Moving them to the v3.6.0 tokens retires that file.
- Other photo viewers remain, against D-54 ("Build no other carousel or thumbnail swapper"): a
  lightbox in `019d1c56` and `59155feb` (no `ud-gallery` at all), a lightbox `lb-gallery` beside
  `ud-gallery` in `8f1e29c4/style.css`, and a product modal with a gallery inside in `f7a2c8b9`.
  They are hand pages that predate the ruling.

### The generators that write markup

| Generator | Writes | Notes |
|---|---|---|
| `scrapers/shared/ud_gallery.py` | the gallery block | The model to copy: one Python function, one JS function, one string. |
| `scrapers/shared/ud_perf.py` | fonts `<link>`, prefetch script, `perf_css()` | `perf_css()` adds tap-highlight removal, `user-select: none` on controls, `::selection` in `--highlight`. The system ships none of these; every page carries them. |
| `scrapers/shared/ud_images.py` | WebP copies 160/640/1200 and `srcset` | No markup of its own. |
| `scrapers/hpgbrands/generate_selection.py` (994 lines) | 5 curated catalogues, index plus one page per product | Token-based and closest to the system. Builds its own `.lockup` header with the "Préparé pour" client pill, `.swatch` picker (`aria-pressed`), `.specs` as a `dl`, `.sizes` table, back link, footer. Uses no `ud-page-header`, `ud-lockup`, `ud-description-list` or `ud-contact-footer`. |
| `scrapers/hpgbrands/generate_full_catalog.py` (260) + `catalog.js` | the 1,448-page HPG catalogue | A whole catalogue browser in `catalog.css`: a native `<dialog>` of filters, facets with their own search, active-filter tags, sort, pagination, density toggle, breadcrumb, search field, quick discovery, tiles. |
| `scrapers/hpgbrands/generate_catalog.py` (498), `scrapers/dmlcreation/toques/generate_catalog.py` (432), `scrapers/other/019d7262-.../generate_catalog_pages.py` (386) | 3 older catalogues | Redefine the system classes listed above. Examples from `generate_catalog.py:183-350`: `.ud-h1 { font-size: 32px }`, `.ud-btn { font-family: var(--font-display); font-size: 14.5px; padding: 11px 20px; border: 1.5px ...}`, `.ud-btn:active { transform: scale(0.98) }` (a literal, not `--motion-press-scale`), `.ud-badge` drawn as accent text on an ink pill. A page that links v3.9.0 next to these keeps the local look. |
| `scrapers/dmlcreation/hats/generate_catalog_html.py` (633) and five scripts in `scrapers/other/019d7262-.../` | archived or one-off pages | `ud-text`, `ud-mark` look-alikes. |

### Local CSS components: the count

Measured with a script that reads every `<style>` block and local `.css` file of the live pages
(each catalogue's index, one product page, the admin pages, 31 sources in all), takes the first
class of each selector and groups by its first word (`.modal-header` counts as `modal`):

- **7,607 lines** of local CSS, **168 class families**.
- Biggest files: Selection runner 790 lines, `8f1e29c4/style.css` 693, admin console 646,
  order form `5417491f` 627, font admin 585, order form `621534a5` 570, `019d1c56` 494.
- Biggest families, by rule count across pages:

| Family | Rules | What it is | System equivalent |
|---|---|---|---|
| `product` | 166 | product layout, tile, info | `ud-card` + `ud-pressable`, no tile pattern |
| `swatch` / `swatches` / `colour` | 165 / 13 / 18 | colour picker, `aria-pressed` buttons | `ChoiceGroup variant="swatch"`, React only |
| `card` | 68 | cards | `ud-card` |
| `pdf`, `matrix`, `qty`, `summary`, `total` | 56, 35, 18, 22, 10 | order forms: size matrix, quantities, PDF export | none |
| `btn` | 47 | local buttons beside `ud-btn` (admin, runner, older pages) | `ud-btn` |
| `filter`, `facet`, `pagination`, `sort`, `search` | 35, 6, 9, 7, 10 | catalogue browsing | none |
| `footer`, `confidential` | 35, 10 | footers, the "Confidentiel" tag | `ud-contact-footer`; DESIGN.md names a `confidential-footer` with no static class |
| `header`, `lockup`, `brand`, `hero` | 33, 19, 24, 28 | page headers, typed or local lockups | `ud-page-header`, `ud-lockup` |
| `modal`, `dialog`, `close`, `lightbox` | 26, 13, 10, 4 | dialogs, viewers | none static |
| `gallery` | 25 | the older viewers above | `ud-gallery` |
| `tag`, `badge`, `status`, `outcome`, `tone` | 19, 10, ... | tone labels | `ud-badge` (neutral only) |
| `specs`, `spec`, `details` | 22, 12, 20 | specification lists | `ud-description-list` |
| `blocked`, `envelope`, `error`, `canon` | 12, 11, 2, 2 | runner result and error panels | none (`Alert` in React) |

### The admin pages, component by component

| Page | Hand-built components | System equivalent |
|---|---|---|
| Admin console | `.sidebar` and `.nav-item` (collapses to icons at 1024px), `.stats-container` and `.stat-value`, `.page-card` with a live `iframe` preview, `.btn`, `.btn-primary`, `.btn-secondary`, `.copy-tooltip`, `.tag-badge` with four lifecycle tones, `.empty-state`, `.error-box`, a native `<select class="select-input">`, `.modal-overlay`, `.modal-card`, `.close-btn`, `.prompt-textarea`, `.footer` and `.confidential-tag` | `ud-app-shell` sidebar, `MetricCard`, `ud-card` + `ud-pressable`, `ud-btn`, `StatusBadge`, `ud-empty-state` (duplicated by name), `Alert`, `NativeSelect`, `Dialog`, `ud-input`. Hardcoded radii 4, 6, 8, 10, 12, 16px and 5 shadows. |
| Selection runner | `.topbar` with `.back-link`, `.status-badge` and `.badge-*`, `.toggle-group` (Client Mode / Phone Pilot), `.q-card` with `.progress-bar`, `.option` (a `div` with `role="radio"` or `role="checkbox"` and `tabIndex=0`), `.btn`, `.btn-primary`, `.btn-ghost`, `.hud` side panel, `.candidate-row` with score bars, `.hgate-tag`, `.soft-tag`, `.compliance-opt`, `.envelope` and `.outcome-pill` in four tones, `.candidate-card`, `.field-list`, `.blocked-view`, `.export-bar` | `PageHeader`/toolbar, `StatusBadge`, a segmented control (none), `ChoiceGroup variant="rows"` (React only, and single choice only: the runner also needs multi), `ud-btn`, a pane, a meter (none), `Badge`, `Alert`, `ud-card`, `ud-description-list`, `ud-empty-state`. 27 hardcoded radii, 8 shadows. |
| Font admin | `.topbar`, `.count-pill`, `.workspace` two panes, `.unit-switch` (segmented), `.chip` toggle chips with a danger variant, six native checkboxes in `.toggle-row` (ban 9), `details.advanced-drawer`, `.share-card` with a URL and copy, `.preview-search`, `.admin-card` with excluded, pinned and shrink states, `.tone-ok/warn/bad/info`, `.status-banner` | uses `ud-input`, `ud-badge`, `ud-btn*`, `ud-empty-state`; the rest has no static equivalent |
| Font catalogue | a local `.lockup` with `.client-pill`, `.style-pills` filter chips, `.font-tile`, a native `<dialog class="font-dialog">` with its own close button | `ud-page-header`, chips (none), `ud-card` + `ud-pressable`, no static dialog |

## 3. Shop Floor

A Claude artifact (slug `65108b3e-7731-4163-b53c-a82364d3a667`), owned by another account; this one
is an invited editor. 3,287 lines. Read lines 1 to 2,958 (both style blocks, the markup and most of
the script); the last 330 lines, the rest of the script, were not read.

### What it takes from the system

- `dist/tokens.css` v3.9.0 inlined "unchanged". It is the released file: `.ud-btn` pads with
  `var(--space-4)`, not the `--control-padding-x` hook this branch adds.
- Profile `presentation`, set by a script on the root, with fonts from Google Fonts.
- Classes used: `ud-page-canvas`, `ud-page-header`, `ud-lockup` (inline SVG), `ud-page-section`,
  `-band`, `-compact-top`, `ud-btn`, `ud-btn-primary`, `ud-btn-outline`, `ud-input`, `ud-badge`,
  `ud-card`, `ud-pressable`, `ud-table`, `ud-table-scroll`, `ud-table-numeric`, `ud-empty-state`,
  `ud-h1` to `ud-h3`, `ud-label`.

### What it extends or hand-builds

| Group | Local class | What it is | Missing from the static twin |
|---|---|---|---|
| Buttons | `.step.ud-btn` | the outlined "next step" button, verb first, arrow after | an outline variant with weight |
| | `.destr.ud-btn` | destructive, `--tone-danger-solid` | `ud-btn-destructive` |
| | `.lnk`, `.lnk.danger`, `.lnk.plain` | a text button or link with a touch target and press state | `ud-btn-link` |
| | `.ud-btn[aria-busy="true"]` | pending: label transparent, spinner by `::after`, shown after `--motion-delay-indicator` | Button `pending` in static form |
| Status | `.ud-badge[data-tone=...]` | info, success, warning, danger, progress tones | tones on `ud-badge` |
| | `.need`, `.risk`, `.warn`, `.err`, `.late` | inline status lines and callouts with an icon | `Alert` in static form |
| Navigation | `.tabbar`, `.tab[aria-current="page"]` | sticky link tabs with count badges | link tabs |
| | `.seg`, `.langsw` | segmented control, `aria-pressed` (owner filter, language) | a segmented control |
| | `.jump` | jump-to-section chips in entity tones | chips |
| Lists and cards | `.jcard.ud-pressable` | a job card: selected (`aria-current`), at-risk border | selected state on `ud-pressable` |
| | `.split`, `.panel.ud-card` | list beside a sticky detail panel from 1024px | a list/detail layout |
| | `.mlist`, `.mrow`, `.row`, `.grp`, `.ln` | rows with a chevron and one action at the end, grouped rows, size lines | a row pattern |
| | `.ud-card.list` | a card holding a divided list | |
| Forms | `.find` | search input with an icon | a search field |
| | `.fld`, `.two`, `.editor`, `.block` | field, two-column form, sunken inline editor | `Field` in static form |
| | `.cg [role="radio"]` | choice buttons (`ud-btn-outline`) with roving focus in script | `ChoiceGroup` in static form |
| | `.confirm` | inline confirm on the danger surface | |
| | `.tick`, `.vcheck` | `role="checkbox"` buttons: a checklist tick, a large check tile | a checkbox |
| Feedback | `.toast` | undo toast, 3 s hold, live region | a toast |
| | `.skel` | skeleton on `--motion-duration-ambient` | `ud-skeleton` |
| | `.done > summary` | disclosure with a rotating chevron | a disclosure |
| | `.steps` | a stage stepper (`aria-current="step"`) | a stepper |
| Operator screen | `.op`, `.op-top`, `.op-steps`, `.op-body`, `.op-a`, `.op-b`, `.op-bar` | a fixed full-screen shell: top bar, five-step bar, one or two panes, a bottom bar with Back, the step's action and Next; adapts to portrait, landscape, short screens and the on-screen keyboard | no shell; a floor or kiosk scenario |
| | `.cz` | a count tile: tap adds one, hold types a number, tone by state | none |
| | `.op-fig`, `.op-pgb`, `.op-thumbs`, `.op-zoom`, `.op-bgs` | a page and design-file viewer: zoom, arrows, thumbnails, checkerboard, white or black background | the gallery does photos; this is a document viewer |
| | `.op-alert`, `.op-gate`, `.op-win`, `.op-prog`, `.op-sum`, `.op-facts`, `.opmini`, `.op-seg`, `.op-lang` | solid alerts, a gate checklist, a success block, a progress bar, a sticky total, a facts `dl`, a mini stepper, a segmented switch with counts, a language button | `Alert`, a progress bar, `ud-description-list` (not used) |

### Drift against the rules

- **Two accent-filled controls on the job page.** The header's "New job" (`ud-btn-primary`) stays
  visible on a job's page (`$("#newjob").hidden=!canWrite||!db||route.v==="new"`) while the panel
  shows "Start production" or "Continue production" as `ud-btn-primary prodgo`. Rule 5 allows one.
- **`--space-5` is not a token** (`.prodgo{padding-inline:var(--space-5)}`). The declaration is
  invalid at computed time, so that button's inline padding falls to 0 instead of the
  `.ud-btn` value.
- **A colour literal** without `design-ok:` in `.op-bar`'s `box-shadow: ... rgba(27,27,27,.45)`
  (ban 3). The checkerboard and white or black backgrounds are literal on purpose and say why in a
  comment, but not in the `design-ok:` form the checker reads.
- **Another viewer** with thumbnails and arrows (`op-fig`), next to D-54's single gallery. It
  shows pages and print files, not product photos, so it may be a legitimate second component;
  that is for the owner to rule.
- **Profile.** Operated all day by staff, built as `presentation` by the owner's call (the code
  comment says so). The operator screen is in effect an unratified scenario.

## 4. Status page admin and Parquet workbench

### Status page admin (`udesign-downpage/`, pinned `v1.3.1`)

- React 18.3, Tailwind 3.4, Vite 5, a Cloudflare Worker. `src/index.css` imports
  `udesign-design-system/dist/tokens-functional.css` from the v1.3.1 tarball. No `data-design` on
  `index.html` or `admin.html`.
- Correction to `consumers.md` (rows 20 and 88, "Drop the Tailwind 3 palette and the 964-line `index.css`"): the separate palette in `tailwind.config.js` (`ok`, `warn`, `down`,
  custom shadows) is dead. No file uses those utilities, and the TSX uses no Tailwind layout
  utilities either. The real styling is the 964-line `index.css`, and it is token-based: no hex
  value, no `rgba()`, no `var(--ud-*)`, so it can stay and move to the new tokens. It reads 72 custom properties; every one exists in v3.9.0
  except six it defines itself (`--pill-*`, `--status-*`).
- `src/components/AdminDashboard.tsx` (1,039 lines, 138 `className`s) builds: `.admin-shell`, a top
  bar, `.admin-card`, `.sum-card` metric cards in ok, degraded and down tones, `.svc-row` rows that
  expand into `.svc-detail` fields, `.admin-bulk-bar`, custom checkboxes (`.admin-cb`,
  `.checkbox-hit`), a `.toggle` switch, `.force-sel` (a hand-built dropdown menu) plus two native
  `<select>`s, a `.log-table` with pagination and a row detail, `.admin-toast`, `.sp-banner` in four
  tones, `.sp-pill` status pills, a bilingual input with presets, `.login-box`, `.sp-btn-primary`,
  `.sp-btn-ghost`, `.sp-btn-icon`, a skeleton and a spinning icon.
- **What it would need:** a pin move to the current tag (tokens swap with almost no CSS loss), a
  profile per entry (`operations` for the admin, `presentation` for the public page), and then
  either the React registry (`Switch`, `Checkbox`, `Select` or `NativeSelect`, `Table`,
  `MetricCard`, `StatusBadge`, `Alert`, `Dialog`, `Button`) or the static classes. The registry is
  written against Tailwind 4, as in Boutique and GlobalVision; whether it compiles under Tailwind
  3.4 was not checked (unverified). Moving the app to Tailwind 4 first is the safer order.

### Parquet workbench report

Path: `C:/Users/Kaleb/UDesign/UDesign Files - MAIN FILES/ARCHIVES/SLOW_ARCHIVES/CODE/OUTILS/ParquetManagement/`.
Python (`parquet_tool/workbench.py`, `workbench_css.py`, `workbench_js.py`) writes one offline HTML
report with ECharts 6.1 and fflate. Not in git.

- `data-design="functional"` (a value v3 ignores) and an embedded `assets/tokens-functional.css`,
  "UDesign Functional v1.5.0". Its CSS reads 31 custom properties; all exist in v3.9.0.
- Hand-built: a header with a typed lockup (`.lockup`, "UDESIGN" in Montserrat with
  `letter-spacing:.06em`, ban 7 and not the `Lockup` SVG), `.mode-nav` tabs, a date `.tape` of
  `aria-pressed` buttons, a `.rail` with navigation and eight native `<select>` filters, a
  `.metric-grid`, `.panel` cards, tables with a sticky header and first column and sortable header
  buttons, `.pagination` with a page-size select, a `.drawer` (`role="dialog"`), `.notice`, a
  `.status` dot in three tones, a `.detail-meta` `dl`, a skip link, a theme select, print styles.
  `min-height: calc(100vh - 160px)` is ban 8. Global `button` and `select` styles stand in for
  component classes.
- **What it would need:** exactly what UDesign Pages needs, because it is also static: the token
  file of a current tag, `data-design="operations"`, and static classes for tabs, a drawer, a
  native select, metric cards, a status badge with tones, an alert, a sticky-header table and
  pagination. A Python helper like `ud_gallery.py` could write the same markup for both.

## 5. Components every consumer re-invents

GlobalVision is covered in its own file. "Built" means a local implementation exists.

| Component | Boutique | UDesign Pages | Shop Floor | Status admin | Parquet | Static version needs |
|---|---|---|---|---|---|---|
| Status badge in tones | registry `StatusBadge` | `.tag-badge`, `.badge-*`, `.outcome-pill`, `.tone-*` | `ud-badge[data-tone]` | `.sp-pill` | `.status` dot | CSS only: `data-tone` on `ud-badge` for the seven tone families, label always present (ban 11). |
| Alert, notice, banner | registry `Alert` | `.error-box`, `.envelope`, `.blocked-card`, `.status-banner`, `.canon-note` | `.risk`, `.warn`, `.op-alert` | `.sp-banner` | `.notice` | CSS only: `ud-alert` plus tone and an icon slot. The page adds `role="status"` only when the alert is news (D-48). |
| Text-link button | local class string | `.back-link`, `.text-link`, `.card-title` | `.lnk` | `.sp-link-btn` | none | CSS only: `ud-btn-link`, a touch target high, press and focus states. |
| Destructive button and inline confirm | `Confirm` dialog | | `.destr`, `.confirm` | `.svc-delete-btn` | | CSS only: `ud-btn-destructive`; a confirm block on the danger surface. |
| Button pending | registry `pending` | none (static pages rarely wait) | `ud-btn[aria-busy]` | `.is-spinning` | | CSS only: a `.ud-btn[aria-busy="true"]` rule (label transparent, width kept, spinner after `--motion-delay-indicator`). The page sets and clears the attribute. |
| Segmented control, toggle group | none | `.toggle-group`, `.unit-switch`, `.style-pills`, density | `.seg`, `.op-seg`, `.op-bgs` | `.lang-switch` | `.tape`, theme select | CSS for `aria-pressed` buttons in a group. Single choice with arrow keys is `ChoiceGroup` and needs script (below). |
| Tabs, view navigation | registry `Tabs` | admin `.nav-item` | `.tab[aria-current]` | | `.mode-nav`, `.rail nav` | Link tabs (`<a aria-current="page">`) need CSS only. In-page tab panels need roving focus: script. |
| Sidebar navigation | `AppShell`, sidebar empty | admin `.sidebar` | | `.admin-shell` | `.rail` | `ud-app-shell` exists and no static consumer uses it. It needs a `ud-nav-item` class with `aria-current` and a count slot. |
| Dialog, drawer, sheet | registry plus its own motion CSS | `.modal-*`, `font-dialog`, `filter-dialog`, product modal, lightboxes | none (by design: "Nothing is edited in a modal") | | `.drawer` | A native `<dialog>` opened with `showModal()` already makes the page inert, closes on Esc and moves focus in ([MDN `<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog)). Needed: `ud-dialog` and `ud-sheet` classes on `--backdrop`, motion roles for enter and exit, the close button the gallery's `ud-gallery-view-close` already draws. Light dismiss by `closedby="any"` is documented there; its browser support was not checked (unverified), so a few lines of script may be needed. |
| Search field | `Input` in `PagedList` | `.preview-search`, `.search-field` | `.find` | | `.catalog-search` | CSS only: `ud-search` wrapper with an icon slot and the `ud-input` inside. |
| Select | registry `Select` | admin `.select-input`, full catalogue sort | | `.force-sel` plus native | 9 native selects | CSS only: `ud-native-select`, dressed as `NativeSelect` (same chevron, states, invalid border). The test says it "waits for one"; three consumers now have one. |
| Checkbox, check row | registry `Checkbox` | 6 native checkboxes (font admin), runner `role="checkbox"` divs | `.tick`, `.vcheck` | `.admin-cb` | | Needs a ruling first: ban 9 forbids a native checkbox outside `components/ui`, and a static page has no `components/ui`. Either a `ud-checkbox` class on a native input becomes the static twin (as `NativeSelect` is for selects), or a `role="checkbox"` button plus script. |
| Metric card | registry `MetricCard` | `.stats-container`, `.stat-value` | `.op-sum`, `.op-n` | `.sum-card` | `.metric` | CSS only: `ud-metric-card` with a label, a figure in the numeric pair, an optional delta in metric tones. |
| Disclosure | none | `details.advanced-drawer`, full catalogue `details` | `.done > summary` | `.svc-detail` expand | `details.attention` | CSS only on `<details>`/`<summary>`: marker removed, chevron turned on `--motion-duration-fast`, press and focus states. |
| Toast, undo | `Say` (inline instead) | `.copy-tooltip` | `.toast` (3 s undo, `UNDO_MS=3000`) | `.admin-toast` | | CSS for `ud-toast` plus a small script for the hold timer and the live region. |
| Copy button | `CopyButton` | admin Copy, font admin `.share-card` | `copy` action | | | Script: a `data-ud-copy` attribute; the result on the button at a fixed width, as Boutique's `CopyButton` does. |
| Skeleton, spinner | registry | | `.skel` | `.sp-svc-skel`, `.is-spinning` | | CSS only: `ud-skeleton`, `ud-spinner` on the motion roles. The test's "a static page has nothing loading" is false for Shop Floor and the status page. |
| Stepper, progress | none | runner `.q-progress`, `.progress-bar` | `.steps`, `.op-steps`, `.opmini`, `.op-prog` | | | CSS only: `ud-steps` (an `ol` with `aria-current="step"`), `ud-progress` (`role="progressbar"`). |
| Pagination, "show more" | `PagedList` | full catalogue `.pagination` | | `.log-pagination` | `.pagination` | CSS only for the controls; the page owns the paging. |
| Colour swatch picker | `ChoiceGroup variant="swatch"` | `.swatch`, 165 rules | | | | Script plus CSS: a static `ChoiceGroup`. Its container-query columns already ship in `dist/tokens.css` (from `css/registry.css`); it needs the item classes and a small script for roving focus, Home and End, and stopping the arrow keys before the gallery (as `gallery-core.ts` expects). |
| Product or job tile | `Pressable` + `Card` | `.product-card`, `.tile`, `.font-tile`, `.page-card` (166 rules) | `.jcard` | | | CSS only: a tile pattern on `ud-pressable ud-card` (image ratio, title, meta line, selected state). |
| Page header with client co-brand | `PageHeader` | `.lockup` with "Préparé pour" client pill, `ud-header` look-alikes | `ud-page-header` (used) | `.sp-brand` | typed `.lockup` | `ud-page-header` and `ud-lockup` exist. Missing: a client slot (logo or name pill) beside the lockup, and a static `confidential-footer`, which DESIGN.md names but `css/components.css` does not draw. |
| Specification list | `DescriptionList` | `.specs dl` | `.op-facts` | | `.detail-meta` | Exists as `ud-description-list`. No static consumer uses it; generators need to be pointed at it. |

### What a static version needs, by kind of work

1. **CSS only, add to `css/components.css`:** badge tones, `ud-alert`, `ud-btn-link`,
   `ud-btn-destructive`, the `aria-busy` pending rule, `ud-search`, `ud-native-select`,
   `ud-metric-card`, `ud-disclosure`, `ud-skeleton`, `ud-spinner`, `ud-steps`, `ud-progress`,
   `ud-pagination`, `ud-nav-item`, link tabs, a segmented look, a tile pattern, a selected state on
   `ud-pressable`, a client slot in `ud-page-header`, `ud-confidential-footer`. Each one has a
   working local version to start from (table above), and each needs a press state, a
   `:focus-visible` ring and motion roles, which the existing static test already enforces.
2. **A native element plus CSS:** `ud-dialog` and `ud-sheet` on `<dialog>`; the disclosure on
   `<details>`. The static app shell already uses the native `popover` attribute for its phone
   sidebar, so this follows the same path.
3. **A small shared script:** choice group (roving focus, arrow keys, the swatch variant), in-page
   tabs, toast timer, copy button, dialog light dismiss if `closedby` is not enough. Build it as
   `dist/ud-static.js` next to `dist/ud-gallery.js`, from shared cores as `gallery-core.ts` does
   for the gallery, so the React and static behaviour cannot drift.
4. **A Python twin for the generators:** one helper per component, as `scrapers/shared/ud_gallery.py`
   does for the gallery, emitting the same string as the script's `markup()`. Then retire the
   three generators' redefinitions of `ud-btn`, `ud-badge`, `ud-h1`, `ud-h2` and `ud-label`, and
   rename their `ud-header`, `ud-lock`, `ud-footer`, `ud-conf`, `ud-copy`, `ud-client-name` and
   `ud-u` so the `ud-` prefix means the system again.
5. **Housekeeping in the system:** update the skip reasons in `tests/component-css.test.mjs` that
   say "no generator wrote one", and add a `perf_css()` equivalent (tap highlight, `user-select` on
   controls, `::selection`) to the base layer, since every UDesign Pages page carries it.

## Not finished

- Shop Floor lines 2,958 to 3,287 (the end of its script) were not read.
- The full HPG catalogue's 1,448 product pages were sampled (one page), not counted one by one.
- Tailwind 3.4 compatibility of the registry, and browser support for `<dialog closedby>`, were
  not checked: both are marked unverified above.
