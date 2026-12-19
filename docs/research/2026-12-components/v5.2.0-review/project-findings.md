# v5.2.0 polish review: how the tools look on v5

ECH-527. Review only, 2026-12-19. Nothing built, no browser run.

## Read this first

- **What the pictures show.** The projects gallery (`approvals/projects-v5/`, 31 shots) was taken on
  2026-12-17, right after each tool's v5.0.0 move. No tool has merged its v5.1.0 adapt yet
  (GlobalVision is at Task 15 to 22 on `feat/ds-v5.1-adapt`; Boutique, Parquet and the pin bumps wait for
  `_coord/gv-v5.1-done.md`). The plans index says this review waits for the adapted screens. So below,
  each finding says whether v5.1.0 already answers it, and the list should be checked against a fresh
  `?projects` run (`scripts/project-shots.mjs`) once the adapts merge, before it goes to Kaleb.
- **Paths.** Picture paths are relative to `C:/Users/Kaleb/WEBDEV/udesign-design-system/`. Tool paths
  are relative to each tool's repository (GlobalVision's to `.worktrees/ds-v5.1-adapt`).
- **Scope.** Operations profile only. Presentation screens (Pages' client pages, the status page's
  public page, the portal's looks) belong to the presentation track after v5.2 (spec section 3), and
  the portal's restyle is a contained deviation. Under D-116 a design system fix is listed only when it
  helps parts two or more tools use, or is a field, list behaviour or accessibility need.
- **Not a bug:** in `xkeyscore-sync-confirm-375.png` the dimmed backdrop stops at 812px. That is the
  full-page capture of a fixed overlay, not the page.

16 design system findings (Q-01 to Q-16, most visible first), then the verdicts on the known
candidates, every note Kaleb left, and the one-tool list.

---

## Q-01 · A row of figures reads as one block

- **Evidence.** `approvals/projects-v5/boutique-organizer-dashboard-375.png` (top card: Personnes,
  Commandes envoyées, Sans commande, Pièces commandées, Sous-total, Total avec taxes, Ont payé, Reçu).
  Kaleb on `bq-people-phone`: "The first card, each items don't have seperation is that our design
  system like that no outline or whatsoever". Same job drawn four other ways:
  `downpage-admin-1280.png` (five stone tiles), `parquet-filters-1280.png` and
  `parquet-inbound-1280.png` (four tiles), `parquet-latest-1280.png` (four date tiles),
  `gatts-table-1280.png` (an inline strip: "Products 93 · Live inventory units 175,567 units"),
  `portal-a-dashboard-375.png` (tiles with icon boxes, contained), `v5-1-0/F-static-metric-*.png`.
- **What is wrong.** Boutique puts eight `MetricCard`s inside a `Card` (`src/app/operations/organizer/Totals.tsx:46`).
  In operations a card has no border and a card inside a card takes the same `--panel-card` fill, so the
  eight tiles vanish and the figures float with nothing between them, 100px apart. The design system
  forbids a card in a card (D-71) but offers nothing for "several figures in one card", so each tool
  improvises: tiles, a strip, a grid of loose figures.
- **Fix.** A `MetricGroup` exported from `registry/new-york/ui/metric-card.tsx`, static twin
  `ud-metric-group` in `css/components.css` beside `.ud-metric-card` (line 3854), written by
  `udStatic.markup.metricGroup` (`js/static/metric-card.ts`) and Python `metric_group()`
  (`py/udstatic/metric_card.py`). One surface, the figures in cells parted by a 1px `--row-divider`
  (between columns on a desk, between rows when they stack), column counts stepped by a container
  query (1, 2, 4, as Boutique's Totals already does), no tile per figure. Inside a card it takes the
  card's fill; on the panel it is itself one card. A `MetricCard` inside a group drops its own card
  surface and padding (`data-in-group`). DESIGN.md "Metric roles" and the `metric-card` line gain one
  rule: two or more figures side by side are a `MetricGroup`; a lone figure may be a `MetricCard`.
- **Tools.** Boutique (Totals), status page (`src/components/AdminDashboard.tsx:830-843`), Parquet
  (`parquet_tool/workbench_css.py:110`, Full analysis and the date tiles), GlobalVision
  (`components/dashboard/rollup-tab.tsx:93`, `app/[lang]/finance/accounting/personal-costs/components/cost-summary-cards.tsx`,
  `app/[lang]/finance/accounting/company-costs/page.tsx:527`), Gatts (its strip).
- **Risk.** Medium. It changes the approved tile look on the status page, Parquet and GlobalVision.
  `--row-divider` is light by design: check it reads in dark. Cells with a fixed column count leave a
  short last row; the divider must not draw under an empty cell.
- **Recommended:** A, the group with hairlines (one box, figures parted by lines: the "separation"
  Kaleb asked for without a box per figure). **Alternative:** B, keep tiles everywhere: on the panel
  a group is tiles with gaps (today's status page), inside a card the tiles turn white
  (`--panel-card-field`); more boxes, and it bends D-71. C, no design system change: Boutique moves its
  figures out of the card onto the panel as tiles.

## Q-02 · Every choice is its own outlined box

- **Evidence.** `pages-font-admin-1280.png` (Poitrine, Casquette, Manche, Dos: four outlined rows),
  `pages-console-settings-375.png` (Standard, Compact rows), `xkeyscore-sync-confirm-375.png`
  (three upload-strategy rows), `xkeyscore-settings-375.png` (Light, Dark, System as three outlined
  buttons), `boutique-organizer-dashboard-375.png` (Paiement: two rows).
- **What is wrong.** `.ud-choice` draws `border: 1px solid var(--border-strong)` on every option
  (`css/components.css`, the `.ud-choice` block near line 1640), and `rows` keeps it. Four strong
  outlines stacked is the "too many boxes" Kaleb dislikes, and it is louder than anything else on a
  calm operations screen. In `rows` the radio mark already carries the 3:1 boundary that identifies
  the control (`.ud-choice-mark`, `--border-strong`), so the row's own outline is not needed for
  WCAG 1.4.11.
- **Fix.** Under `[data-design="operations"]`, `.ud-choice-group[data-variant="rows"]` draws one
  group: a 1px `--border` edge and `--radius` corners on the group, no border on each row, a
  `--row-divider` between rows; the chosen row keeps `--interactive-selected` and its 5px mark.
  Same CSS serves `choice-group.tsx` and the static twin. DESIGN.md "Choosing one of a few": a setting
  of two to five short words (Theme) is `segmented` too, not outlined buttons (extends D-93, which
  names toolbars only).
- **Tools.** Pages (font admin, console), XKEYSCORE (Settings, Phase 3), Boutique
  (`organizer/PaymentSettings.tsx:102`), status page (`src/components/AppearanceSettings.tsx:56`),
  GlobalVision (`components/shop/projects/new-project-flow.tsx:465,484`,
  `components/shop/supply/order-dialogs.tsx:216`, `components/shop/supply/receive-flow.tsx:346`,
  `components/appearance-settings.tsx:92`).
- **Risk.** Low to medium. D-59 (rows) is approved: keep presentation as it is (Pages' product page
  "Coupe" and Boutique's participant pickers stay boxed). A disabled or unavailable row loses its
  dashed edge; it needs another mark (the struck label stays).
- **Recommended:** A, one outlined group with dividers. **Alternative:** B, no edge at all: a plain
  radio list where the mark and a 600 label carry the choice (calmest, but the row reads less like a
  press target on touch).

## Q-03 · Tabs default to a box inside a box

- **Evidence.** `boutique-entry-375.png` and `boutique-organizer-dashboard-375.png` (Tableau de bord,
  Saisir les commandes: a stone track holding a beige boxed tab with a brown edge). GlobalVision calls
  `TabsList` 17 times; 15 take the default (for example `components/section-page.tsx:306`,
  `components/parcels/parcel-dashboard.tsx:460`, `app/[lang]/page-client.tsx:271`), several re-skinned
  locally (`components/leads/lead-form.tsx:568` `bg-muted/50 border w-full grid grid-cols-2`).
- **What is wrong.** D-92 names two looks: underline for the sections of a page, segmented for a few
  views. `TabsList`'s default is still `track` (`registry/new-york/ui/tabs.tsx:44` and `:72`), kept
  "so no tab changes on re-add" in v4.2.0. It is a third look, close to segmented but not the same (a
  wash fill instead of the white knob), and it is what every tool gets by default.
- **Fix.** Default `variant` to `"underline"` in `tabs.tsx`; keep `track` one release, deprecated;
  rewrite the DESIGN.md "Tabs and link tabs" sentence about the default; a `bin/rules.mjs` warning for
  a `TabsList` carrying `grid-cols-*` or a background (a sign it is really a choice of views, which is
  `ChoiceGroup variant="segmented"`); a "For GlobalVision" and "For Boutique" CHANGELOG line listing
  the call sites.
- **Tools.** GlobalVision (15 sites), Boutique (`organizer/Dashboard.tsx:531` and one more).
- **Risk.** Medium: a pin bump changes 17 screens at once, and the locally re-skinned ones will fight
  the underline styles until each picks underline or segmented.
- **Recommended:** A, flip the default and migrate the call sites at the v5.2.0 bump.
  **Alternative:** B, keep the default, add only the checker warning, and let each tool migrate.

## Q-04 · Phone lists that are not ListRows get no separation

- **Evidence.** `boutique-organizer-dashboard-375.png` (the people cards under « Liste des
  personnes »), `boutique-entry-375.png` (eight shop entries). Kaleb on `bq-people-phone`: "same thing
  for Liste des personnes its not too optimized". v5.1.0's answer: `v5-1-0/A-phone-separation-phone.png`
  (approved, option "divider").
- **What is wrong.** D-118 is built as `.ud-list-row + .ud-list-row:has(...)` (`css/components.css:2416`),
  so it reaches `ListRow`, DataTable's and EditGrid's phone lists, and nothing else. Boutique keeps
  its people, shop entry and kit cards as cards (Kaleb's pick 4), and its adapt plan (Task 6, "one
  local class on their `<ul>`, with the design system's `--row-divider-width` and `--row-divider`")
  re-creates the rule in Boutique's CSS: a second home for a design system rule (spec anti-goal).
- **Fix.** A class `ud-divided` in `css/components.css` beside the D-118 block: under 768px,
  `.ud-divided > * + *` takes `border-block-start: var(--row-divider-width, 1px) solid var(--row-divider)`
  and the same top padding; `data-divided="always"` keeps it at every width. DESIGN.md "Lists and
  rows", "The look": a list of items that are not `ListRow`s takes `ud-divided`.
- **Tools.** Boutique (`organizer/People.tsx`, `organizer/ShopList.tsx`, `organizer/KitGrid.tsx`:
  three lists). No second tool shows a phone list of cards today; it qualifies as a list behaviour
  (D-116) and because the alternative is a local copy of a design system rule.
- **Risk.** Low.
- **Recommended:** A, the shared class, and Boutique's Task 6 uses it instead of its own.
  **Alternative:** B, accept Boutique's local class as contained. The rest of his note (three
  buttons and a lone check per card) is Boutique's own: see the tools list.

## Q-05 · A ticked box spends the accent in every row

- **Evidence.** `downpage-admin-1280.png`: in one viewport, Save (the accent), the « Public » tick
  and two ticked route rows: four accent fills. `xkeyscore-sync-confirm-375.png` (two ticked
  includes beside the accent Run button).
- **What is wrong (a rule conflict to settle).** DESIGN.md "Emphasis and hierarchy": "In
  `operations` the accent never appears in chrome, navigation, or any repeated block" and "A repeated
  element never carries the accent". But a ticked box fills with `--primary`:
  `.ud-checkbox:checked` (`css/components.css:1998`) and `checkbox.tsx`
  (`group-data-[checked]:bg-[var(--primary)]`). The same file's `ud-checkbox-tile` says "never the
  accent fill". The two rules disagree; the screens follow the checkbox.
- **Fix.** Option A: in operations the ticked box fills with `--interactive-selected-border`, the
  colour every other selected thing already uses (a ticked row's bar, a chosen choice, the current
  tab), its check in a foreground that holds 3:1; add the pair to `tests/contrast.test.mjs`. Option B:
  keep the accent and write the exemption into "Emphasis and hierarchy" (a tick is state, not an
  action, and does not count against the budget).
- **Tools.** Every tool with ticks: status page, XKEYSCORE, Boutique (« Payé »), Pages, Parquet,
  GlobalVision (ListRow and DataTable checks).
- **Risk.** Medium: the most common control in a list; contrast work in both themes.
- **Recommended:** A (accent stays for the one commit, as D-09 says). **Alternative:** B.

## Q-06 · A checkbox and its words sit apart

- **Evidence.** `boutique-organizer-dashboard-375.png` (« Payé »: the box 12px in from the names above
  it, the word 32px after the box), `xkeyscore-skip-toast-375.png` ("Require auth session": 25px gap),
  `pages-font-admin-1280.png` ("Autoriser un texte long plus petit", "Afficher hors filtre"),
  `downpage-admin-1280.png` (« Public », tight). Four spacings for one pairing.
- **What is wrong.** The 20px box sits centred in a 44px target, so the box starts 12px in from the
  column and its label starts after the target's far side. The static twin has `ud-checkbox-field`
  (`css/components.css:2038`, gap `--space-1`); React has no counterpart, so each tool lays out
  `Checkbox` plus a label itself.
- **Fix.** `CheckboxField` in `registry/new-york/ui/checkbox.tsx` (a `<label>` around `Checkbox` and
  its words, the twin of `ud-checkbox-field`); both pull the target out on the start side,
  `margin-inline-start: calc((var(--touch-target-min) - 1.25rem) / -2)`, so the box lines up with
  the text above, and the label sits `--space-2` after the box. The whole line stays the press.
- **Tools.** Boutique, XKEYSCORE, Pages, status page, GlobalVision.
- **Risk.** Low: the negative margin moves the hit area into the container's padding; it must not
  meet an `overflow: hidden` edge (the focus ring would clip).
- **Recommended:** A as above. **Alternative:** B, a `label` prop on `Checkbox` instead of a new export.

## Q-07 · The Appearance setting is drawn five ways

- **Evidence.** `boutique-appearance-menu-375.png` (a menu of checks: Clair, Sombre, Système;
  Standard, Compacte), `parquet-appearance-375.png` (a dialog, segmented, "System, Light, Dark" in
  that order, "Default, Compact"), `pages-console-settings-375.png` (segmented theme, density as rows
  "44 px rows"), `xkeyscore-settings-375.png` (outlined buttons, no density), `gatts-table-1280.png`
  (a sidebar fold "Appearance ›").
- **What is wrong.** DESIGN.md D-70 makes Appearance one setting with fixed words, but the design
  system ships it as `examples/appearance-settings.tsx` to copy ("Copy the parts you need"), and static
  tools cannot copy React. Result: seven local copies (GlobalVision `components/appearance-settings.tsx`,
  status page `src/components/AppearanceSettings.tsx`, the rest hand-built) with different order,
  words and controls.
- **Fix.** A registry item `appearance-settings` (from the example, in `core` beside
  `appearance-provider`), and a static twin `ud-appearance` written by `udStatic.markup.appearance`
  and Python `appearance()`, run by a new `js/static/appearance.ts` that writes `data-theme` and
  `data-density` and stores under the tool's own key (a prop). One order and one set of words, both
  segmented (with Q-02); `density={false}` where a tool has no rows; the D-119 toolbar button opens
  it in a Dialog.
- **Tools.** All seven.
- **Risk.** Medium: words need Kaleb's approval (Boutique's build is gated on approved words); each
  tool's storage key must carry over or people lose their choice.
- **Recommended:** A, the part and its twin. **Alternative:** B, fix the words and order in the
  example and DESIGN.md only, and list each tool's fix in the CHANGELOG.

## Q-08 · A static filter row stacks every control on a phone

- **Evidence.** `gatts-filters-375.png`, `gatts-grid-375.png`: search, category, margin, « In stock
  only », sort and Grid/Table: six boxed controls (about 220px) before the first product.
- **What is wrong.** React lists fold their filters into « Filtres (n) » and a bottom Drawer under
  768px (Δ-152). The static `ud-filter-bar` (v5.1.0, Δ-282) only wraps, so a static tool on a phone
  shows every control at once.
- **Fix.** `ud-filter-bar` gains a phone form: under 768px a ghost « Filtres (n) » button opens the
  chips in a bottom `ud-sheet`, with « Effacer » and « Terminé », the twin of `FilterDrawer`; written
  by `udStatic.markup.filterBar({ drawer: true })` (`js/static/filter-bar.ts`) and
  `filter_bar(drawer=True)` (`py/udstatic/filter_bar.py`), styled in `css/components.css`.
- **Tools.** Gatts (moving to `ud-filter-bar` at v5.1.0), Parquet (Full analysis).
- **Risk.** Low to medium: the sheet must keep the native selects' 16px text and the focus return.
- **Recommended:** A as above. **Alternative:** B, a rule only: under 768px a static page shows
  search and « + Filtre » and moves sort and view into one select.

## Q-09 · A fold's chevron looks like a link

- **Evidence.** `parquet-filters-1280.png` and `parquet-inbound-1280.png` ("Latest observed feed
  attention ›"), `parquet-latest-1280.png` ("Availability changes … ›", "Ongoing low stock ›"),
  `gatts-table-1280.png` ("Appearance ›" in the sidebar).
- **What is wrong.** `.ud-disclosure > summary::after` draws the chevron at the row's end, turned to
  point right while closed (`css/components.css:1336-1348`). A right chevron at the end is how a row
  that opens another page looks. The design system's other folds lead with the chevron: the list
  group toggle (`.ud-list-group-toggle::before`) and `Fold` (Δ-276, "the chevron, then the title").
- **Fix.** `::after` becomes `::before`, no `margin-inline-start: auto`, in `.ud-disclosure > summary`
  (and the twin `disclosure.tsx` follows the class); the rotation stays. Under `[data-design="presentation"]`
  the end chevron may stay for FAQ-style text.
- **Tools.** Parquet, Gatts, GlobalVision (`components/echelon/panel/detail-panel.tsx`,
  `components/settings-view.tsx`, `app/[lang]/communications/sms/_components/status-panel.tsx` and
  four more), `RecordLayout`'s « Détails ».
- **Risk.** Low. `.ud-record-side > .ud-disclosure` has its own margins (lines 2994-3020): recheck.
- **Recommended:** A, lead with it in operations. **Alternative:** B, keep it at the end but pointing
  down (closed) and up (open), so it never reads as "go".

## Q-10 · On a phone, the side panel's body slides under its header with no edge

- **Evidence.** `downpage-undo-toast-375.png` and `downpage-delete-confirm-375.png`: the code line
  "udesignproductions.com" is cut through its letters under "1 of 2"; `downpage-log-panel-375.png`
  (unscrolled) shows the same header with nothing under it.
- **What is wrong.** In drawer mode the peek header is sticky on `--surface-raised` with no bottom
  edge (`registry/new-york/ui/peek.tsx:429-433`). Scrolled a few pixels, text is sliced by an
  invisible line, which reads as a rendering fault ("never provisional", D-11).
- **Fix.** The header draws a 1px `--border` bottom edge once the body has scrolled: a sentinel at
  the top of `PeekBody` with an IntersectionObserver sets `data-scrolled` on `[data-slot="peek-header"]`;
  no edge at rest.
- **Tools.** Status page, GlobalVision (its list pages move to the Peek column in the adapt).
- **Risk.** Low.
- **Recommended:** A, the edge on scroll. **Alternative:** B, a permanent edge under the header in
  drawer mode.

## Q-11 · The status most rows share takes a box on every row

- **Evidence.** `boutique-staff-list-1280.png` (« Pas de brouillon » on 10 of 13 rows),
  `boutique-appearance-menu-375.png` (the same list on a phone), `boutique-entry-375.png` and
  `boutique-organizer-dashboard-375.png` (« Aucune commande » ×4, « Envoyée » ×4).
- **What is wrong.** "Labels on a row" (D-75) allows one box per row for the status, and these follow
  it. But a column of identical boxes, or a box saying something is absent, is noise: Kaleb's "too many
  labels". The rule does not say what the resting state looks like.
- **Fix.** Rule text only, in DESIGN.md "Labels on a row": an absence (no draft, no order) or the
  state most rows rest in shows as muted plain text, or nothing; a box marks a state worth seeing.
  No code: `StatusBadge` already has the tag and the icon looks, and plain text is the page's.
- **Tools.** Boutique today; it guides every list.
- **Risk.** Low; one tool shows it today, so it is a rule clarification, not a part.
- **Recommended:** A, the sentence. **Alternative:** B, leave the rule and fix Boutique alone.

## Q-12 · A table's caption is cut off on a phone

- **Evidence.** `parquet-latest-375.png` (the low stock table: "low-stock or out-of-" cut at the right
  edge); `parquet-latest-1280.png` shows it centred under the table.
- **What is wrong.** `.ud-table caption` (`css/components.css:547`) and `TableCaption`
  (`registry/new-york/ui/table.tsx:200`) keep the browser's centred caption; when the table scrolls
  sideways the caption centres on the full table width, off screen.
- **Fix.** `text-align: start` on both.
- **Tools.** Parquet, Boutique (`organizer/Totals.tsx`, `organizer/KitGrid.tsx`), GlobalVision
  (`components/parcels/parcel-table.tsx`, `components/echelon/projects/project-table.tsx`).
- **Risk.** Very low.
- **Recommended:** as above. **Alternative:** none worth having.

## Shared, but not a look

These came from the tools' gap marks. They are not look-and-feel, but each meets D-116.

## Q-13 · A static row's only control has no keyboard route

- **Evidence.** GlobalVision `_coord/globalvision-adapt.md` "For the design system lead": "the
  workbench `MachineRow` gives its Switch no keyboard route once `ListRows` takes it out of the Tab
  order. GlobalVision binds Space on the row's title". The status page will hit it when it adopts
  `list-row-static` (its marks at `src/components/AdminDashboard.tsx:887,1053`, the « Monitor
  privately / Monitor publicly / × » row in `downpage-admin-1280.png`).
- **What is wrong.** `list-row.tsx` sets every control `tabindex="-1"` (header comment lines 24-25,
  enforced by an observer at 260-274),
  reached by S, A, the context menu or the peek. A static row (Δ-261) has no peek and often no
  context menu, so a Switch or a button in it fails WCAG 2.1.1.
- **Fix.** In a static row (`data-static`), Space on the title presses the row's first control, and
  a row with no context menu keeps its controls in the Tab order; DESIGN.md "Lists and rows", "The
  press".
- **Tools.** GlobalVision, status page. **Risk.** Low. **Recommended:** as above.
  **Alternative:** static rows always keep their controls in the Tab order.

## Q-14 · CommittedInput keeps showing what was typed, not what was kept

- **Evidence.** GlobalVision `lib/finance/calculator-ui/committed-figure.ts:47` (`DS-GAP`,
  `settleFigure` works around it); `docs/research/2026-12-components/v5.1.0-fix-batch.md` "Held for
  v5.2.0".
- **What is wrong.** When the page clamps or rounds a figure, the field shows the typed text until
  `value` moves, so a saved 120 can read 150.
- **Fix.** `onCommit` may return (or resolve to) the kept value; `CommittedInput`
  (`registry/new-york/ui/committed-input.tsx`) shows it. Additive.
- **Tools.** GlobalVision only today (the status page's use is text). It qualifies through D-116's
  "a field" clause. **Risk.** Low. **Recommended:** keep for v5.2.0. **Alternative:** GlobalVision
  marks it contained.

## Q-15 · CodeBlock has no height limit

- **Evidence.** GlobalVision's lead list: "CodeBlock: no max height (GlobalVision's developer data
  lost its 256px cap)". The status page's peek shows response headers and a body in code blocks
  (`downpage-log-panel-375.png`; `src/components/AdminDashboard.tsx:1217-1222`), moving to `CodeBlock`
  at its pin bump.
- **Fix.** `--code-block-max-block-size` (none by default) and a `maxHeight` prop on `CodeBlock`; the
  box already scrolls and is focusable (Δ-283), so it scrolls both ways.
- **Tools.** GlobalVision, status page. **Risk.** Low. **Recommended:** keep, small.

## Q-16 · Markup that tools still write by hand

- **Evidence.** Pages writes `ud-breadcrumbs` and `ud-description-list` in Python
  (`scrapers/hpgbrands/generate_selection.py:425,459`); Parquet writes `ud-pagination` and
  `ud-list-row` as JS strings (`parquet_tool/workbench_js.py:116,130`).
- **What is wrong.** Hand-written markup drifts from the twin at the next release; this is what the
  held Δ-244 helpers were for.
- **Fix.** Python `breadcrumbs()` and `description_list(dense=)` in `py/udstatic/`;
  `udStatic.markup.pagination` and `udStatic.markup.listRow` in `js/static/`. Not `link_tabs()`,
  `board()` or `showcase/static-admin.html`: no tool needs them.
- **Tools.** Pages, Parquet. **Risk.** Low. **Recommended:** the four helpers only.

---

## The known candidates

| Candidate | Verdict | Why |
|---|---|---|
| Metric card groups | **Keep: Q-01** | Five tools draw a group of figures; Kaleb's Boutique note. |
| Autocomplete footer slot | **Drop from v5.2.0** | Only GlobalVision uses `Autocomplete` (`components/leads/address-autocomplete-input.tsx:111`). Mark it contained there; revisit if a second tool shows provider data. |
| CommittedInput `onCommit` returns the kept figure | **Keep: Q-14** | One tool, but a field showing a value that was not saved is a field behaviour (D-116). |
| ConfirmDialog refusal busy words | **Drop from v5.2.0** | Only GlobalVision's shop confirms use `refusal` with actions (`components/shop/lines/lock-confirm.tsx`, `components/shop/shared/confirm-refusal.tsx`). A pending state exists, so ban 15 holds; only the words are borrowed. Contained in GlobalVision until a second tool needs it. |
| "More (n)" (Δ-242) | **Drop** | No tool uses `ViewTabs` (only the installed registry copies in GlobalVision and Boutique). DESIGN.md already lets views scroll sideways. |
| Virtual ListRows (Δ-243) | **Drop** | No tool lists over 1,000 rows in `ListRows`: GlobalVision's 14 ListRows screens are bounded shop lists, Boutique pages by 100, long data is `DataTable` (virtual) or paged. W3-15 stays open in FUTURE-WORK. |
| `static-admin.html` and the Python helpers (Δ-244) | **Split: Q-16** | The page: drop. The helpers: keep the four that replace hand-written markup in Pages and Parquet. |
| Phone list separation | **Partly answered: Q-04** | D-118 covers ListRow, DataTable and EditGrid phone lists. Boutique's card lists stay cards (pick 4) and its plan copies the rule into a local class; ship the shared class instead. The rest of his note is Boutique's (tools list). |

## Every note Kaleb left

| Set and item | His words | Where it stands |
|---|---|---|
| projects-v5 `bq-close-confirm` | "The undo rule night need some lightening a bit in this context its way better to have a confirmer popup rather than immédiate and we also dont want thebundo everywjere this can be dôme in 5.1" | Answered by D-117 (v5.1.0). |
| projects-v5 `bq-people-phone` | "The first card, each items don't have seperation is that our design system like that no outline or whatsoever same thing for Liste des personnes its not too optimized" | Open: Q-01, Q-04, and Boutique's own items below. |
| projects-v5 `bq-staff-slug` | "Why is there a sidebar here?" | Answered by D-119 (v5.1.0); Boutique adapt Task 5 builds it. Gatts qualifies too (tools list). |
| projects-v5 `dp-select-all` | "No select all yet to add later 5.1" | Answered by Δ-264 (v5.1.0); the status page adopts at its pin bump. |
| wave-4 `w4-record-top` | "Yes but the arrow icon is not a propre i on it doesnt look good" | Fixed (lucide ChevronLeft as a mask, D-102); approved in wave 5 (`w5-w4-back-icon`). |
| wave-4 `w4-q131` | (lead's record of his correction) "The date picker was a mistake it was approuved ony thhe record header needs the change." | Closed. |
| wave-5 `w5-board-drag` | "...the selection ring should appear when you long press so as soon as the click is long enough to be a move then it appears not when yo ustart moing..." | Built as Δ-247, approved. |
| wave-5 `w5-q-aschild`, `w5-q-presence` | (recorded by the lead from chat) "Remove it; the codemod converts (Recommended)"; "Build it in v5.1.0" | Done (v5.0.0 codemod; v5.1.0 presence). |
| v5-1-0 `v510-list-static` | "Looks good but the sélection box overlaps" | Fixed; approved in round 2 (`v5-1-0-r2`). |
| v5-1-0 `v510-filter-single` | "Operator follow the universal words meaning english only but yes A" | Built ("is", "is not" everywhere). **Its round-2 item has no answer** in `approvals/v5-1-0-r2.answers.json` (2 of 3 answered), though v5.1.0 is released: worth a tap. |
| v5-1-0 `v510-select-all` | (no note; chose "Shown only once a row is ticked") | Built, approved in round 2. |

No notes in `v5-0-1.answers.json` or `showcase-projects.answers.json`; every other answer in all sets is
an approval with no words.

---

## For the tools, not the design system

One-tool issues. Each is the tool's to fix under D-116 (adopt what exists), at its v5.1.0 adapt or its
v5.2.0 pin bump.

### Boutique

- **People phone card is crowded** (`bq-people-phone`, `boutique-organizer-dashboard-375.png`): each
  person shows three secondary buttons (Nouveau lien, Modifier, Retirer) and a lone « Payé » box on
  its own line with about 50px of air before the buttons. Show less: « Modifier » plus a « ••• »
  menu (Nouveau lien, Retirer last after a separator), « Payé » on the « À payer » line. Plus Q-04
  and Q-06.
- **Shop entry repeats a full-width « Saisir » button eight times** (`boutique-entry-375.png`): the
  person's name should be the press (ListRow's title or the card's own link), no button per card.
- **Staff list « Créer le brouillon » on most rows** and **« + Filtre » alone on a row above the
  table** (`boutique-staff-list-1280.png`): « + Filtre » belongs in the toolbar (DESIGN.md "Filters
  and views"); the per-row action is fine on a desk as ghost text, but on a phone it is a stone box per
  row (`boutique-appearance-menu-375.png`).
- **People filters are two stacked labelled selects** (Statut, Paiement) plus search: use « + Filtre »
  chips and the Filters drawer under 768px.
- **Uneven gaps** in the organizer on a phone (about 60px before « Liste des personnes »), and
  « Copier la liste des personnes sans commande » left-aligned over two lines while every other button
  is centred.
- **Organizer tabs** use the `track` look: switch to underline (Q-03).
- **Stale marks** after v5.1.0: `staff/BoutiqueList.tsx:46` (ListRow `linkAs` exists, Δ-262),
  `staff/PagedList.tsx`, `Flags.tsx`, `History.tsx` (the adapt plan replaces them).

### Gatts

- **Sidebar with one item** (`gatts-table-1280.png`, `gatts-grid-375.png`): `sidebar="none"` per
  D-119 (already in the pin-bumps plan; Gatts was checked and qualifies).
- **Detail dialog tags**: categories as boxes (« doublé », « facile d'entretien »; a category never
  takes a box, D-75), the raw « pdf_https://… » tag (approved for later as a link, `gt-r4-spec-sheet`),
  and the margin « 38.8% » in a tone box (a figure is not a status; plain text or a metric colour)
  (`gatts-detail-1280.png`, `gatts-detail-longtitle-375.png`).
- **Three stacked full-width secondary links** in the detail (Open in Goty Wholesale, View on
  Gatts.com, Full-size photo): ghost or link buttons in one row.
- **Toolbar wraps to two rows on a phone** (`gatts-grid-375.png`): the hamburger goes with the sidebar;
  icon buttons for Export and Sync under 768px.
- **Summary strip**: adopt Q-01's group when it ships.

### Parquet

- **An info alert restating the page's subtitle** at the top of every view (`parquet-latest-1280.png`,
  `parquet-filters-1280.png`): the comparison line under the title already says it; drop the alert or
  make it plain text.
- **Empty sections as full cards** (`parquet-latest-1280.png` lower half, `parquet-latest-375.png`):
  Back in stock, New and removed, Price changes, Feed quality each take a card with « Export CSV » for
  nothing. One line each ("Rien de nouveau"), no export when empty.
- **Figures without grouping** (`parquet-inbound-1280.png`: 18736, 820355): group the digits, as Gatts
  does ("175,567").
- **Phone header** reads « Menu private_agent_dnd » then a second row (`parquet-latest-375.png`): a menu
  icon button and one row.
- **Stale marks** after v5.1.0: `workbench_css.py:110` (MetricCard: `ud-metric-card` shipped, Δ-284),
  `workbench.py:104` and `workbench_css.py:91` (« + Filter »: `ud-filter-bar` shipped, Δ-282). Contained:
  the date tape.

### Pages (Admin Console and font admin)

- **Guide sheet uses the presentation description list** (`pages-guide-sheet-375.png`: bold labels at
  body size) where the operations screens use `ud-description-list-dense` (status page, Gatts).
- **Header on a phone**: the accent « Workflow Prompts » button under the title
  (`pages-guide-card-375.png`) looks like a way to another view, yet it takes the screen's one accent,
  so it reads as the main action. Check what it does; if it navigates, a link tab or a ghost button.
- Contained, as listed: the meter and the grouped swatches. The favourite heart is to be removed.

### Status page

- **« Cancel » with an × in the Monitored routes header** (`downpage-admin-1280.png`) while rows are
  ticked duplicates the bulk bar's close.
- **Public page footer** breaks after « · » (`downpage-public-down-375.png`): presentation track.
- **Stale marks** after v5.1.0: `committed-input` (`AdminDashboard.tsx:197`) and `list-row-static`
  (`AdminDashboard.tsx:887,1053`, `index.css:48`) now exist.

### XKEYSCORE

- **Theme as three outlined buttons, upload strategy as three outlined rows**
  (`xkeyscore-settings-375.png`, `xkeyscore-sync-confirm-375.png`): follows from Q-02 and Q-07.

### GlobalVision

- **Stale `DS-GAP` marks** the adapt should clear by Task 22: `components/shop/settings/machines.tsx:152`
  (static rows exist, Δ-261), `components/shop/supply/orders-list.tsx:47` and
  `components/shop/supply/purchasing-section.tsx:257` (ListRow `linkAs`, Δ-262),
  `components/shop/supply/to-buy-row.tsx:58` (`unselectable`, Δ-263; ticks hidden at rest per Kaleb),
  `e2e/authed/echelon-panel.spec.ts:251` (the Toaster's live section stays by design, per
  `_coord/ds-v5.1-ready.md`: the comment is wrong, the filter stays).
- **One-tool gaps to mark contained**: Combobox create row that waits and keeps its text
  (`components/echelon/list-combobox.tsx:20`), Autocomplete footer, refusal busy words.
- **Design system bugs only GlobalVision meets (SSR)**, worth a patch but not polish: `Picker` and
  `ComboboxInput` read `<html lang>` while rendering, so server and browser disagree (contained marks
  in `categorized-selector.tsx`, `list-combobox.tsx`, `apparel-section.tsx`); `AppearanceScript` reads
  only localStorage while `initial` comes from the cookie, so a cleared storage flashes on every load.
- **15 `TabsList` call sites** on `track` (Q-03).

### Portal

- Contained (its Invoice Ninja restyle). Look A's stat tiles with icon boxes
  (`portal-a-dashboard-375.png`) would read calmer as Q-01's group when it is rebuilt.
