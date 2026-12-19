# v5.2.0 slice 3: navigation and choices, records for the lead

Branch `feat/v520-s3`. Findings: Q-03, P-09, Q-02, Q-09, P-08 (the nav group chevrons), Q-07, P-10, P-04,
P-19, P-24, and two small notes (the board's end fade, the queue's two purple statuses). The findings'
text: `docs/research/2026-12-components/v5.2.0-review/live-findings.md` (P-) and `project-findings.md` (Q-).
`Δ-?` numbers are the lead's to give.

## Changelog lines

### Added

- **`appearance-settings`, in `core`** (Q-07, Δ-?): `AppearanceSettings`, the Appearance section every tool uses instead of copying `examples/appearance-settings.tsx`: Thème (Clair, Sombre, Système), then Densité (Standard, Compacte, and Automatique first where `compactScreens` names a screen that opens compact), both `ChoiceGroup variant="segmented"`, then the single keys' switch (D-88, `shortcuts`, on by default where `density` is). It reads the app's `AppearanceProvider` (`useAppearanceContext()`), so each choice applies at once and is kept under the provider's `storageKey`. `density={false}` for a tool with no rows, `heading={false}` inside the D-119 toolbar Dialog, `account` for the account sentence, `lang` and `words` (`AppearanceWords`). The words and the order live in `appearance-core.ts` (no React), which the static twin reads too. The example now composes the part under its own provider.
- **Static `ud-appearance`** (Q-07, Δ-?): `udStatic.markup.appearance({ storageKey, defaultTheme, defaultDensity, density, compactScreens, heading, lang, id })` and Python `appearance(...)` write the same section with two `ud-choice-group data-variant="segmented"`; `dist/ud-static.js` (`js/static/appearance.ts`) reads the stored choice under the section's `data-storage-key` (the tool's own key, so a choice people made before carries over), writes `data-theme` and `data-density` on `<html>` and stores each change as the React hook does (`{ theme, density, singleKeys }`), following the device while Système is chosen. `js/static/choice-group.ts` exports `select(group, value)`, which marks a choice with no `change` event.
- **`overflow-edges.ts`, in `core`** (P-09, Δ-?): `watchOverflowEdges(element)` marks `data-overflow-start` and `data-overflow-end` while content is hidden past an edge (1px of slack, right to left read as its distance), on scroll, resize and a child added. `ViewTabs` and `Board` install it; `dist/ud-static.js` runs it on `ud-board`.
- **A checker warning, `tabs-as-choice`** (Q-03, D-92): a `TabsList` with a `grid-cols-*` class or a background other than `bg-transparent` or `bg-none` is a choice of views drawn as tabs, which is `ChoiceGroup variant="segmented"`. The checker now has a warning level: a warning prints `warning:` and never fails the exit code (`docs/checker-rules.md`).

### Changed

- **`TabsList` defaults to the underline look** (Q-03, amends D-92's v4.2.0 note, Δ-?): with no `variant`, tabs are the words over a 2px line (D-92's sections look). `variant="track"` is deprecated and goes in v6.0.0; a screen that wants it passes it.
  - **For GlobalVision:** 16 `TabsList` call sites take the default and change look at the bump: `app/[lang]/communications/leads/settings/page.tsx:279`, `app/[lang]/finance/accounting/production-costs/components/production-task-manager.tsx:450`, `app/[lang]/finance/accounting/production-costs/page.tsx:1446`, `app/[lang]/maintenance/radicale-sync/page.tsx:328`, `app/[lang]/page-client.tsx:271`, `components/echelon/activity-stream.tsx:65`, `components/echelon/dev/dev-view.tsx:104`, `components/leads/dashboard/daily-briefing.tsx:133`, `components/leads/discovery-map.tsx:658`, `components/leads/lead-form.tsx:562`, `components/leads/settings/leads-settings-dialog.tsx:313`, `components/parcels/parcel-dashboard.tsx:460`, `components/section-page.tsx:306`, `components/ss-activewear/ss-dashboard.tsx:398`, `components/ss-activewear/ss-detail-dialog.tsx:423`, `components/xkeyscore/analytics/competitor-intelligence/competitor-dashboard.tsx:199`. The checker warns on five of them (`grid-cols-*` or a fill): `production-task-manager.tsx:450`, `radicale-sync/page.tsx:328`, `discovery-map.tsx:658`, `lead-form.tsx:562`, `ss-dashboard.tsx:398`; each is a choice of two or three views and becomes `ChoiceGroup variant="segmented"`, or passes `variant="track"` until it moves.
  - **For Boutique:** `src/app/operations/organizer/Dashboard.tsx:531` and `src/app/operations/staff/BoutiqueDetail.tsx:432` take the underline look at the bump.
- **The view tabs fade at the edge that hides views** (P-09, Δ-?): `ViewTabs`' nav fades its last 32px (`--space-8`) while views are hidden past its end, and its first 32px once scrolled (a mask, so it reads any background).
- **The board fades at the edge that hides columns** (small note, Δ-?): `Board` and static `ud-board` fade the same way while columns are hidden past an edge. Forced colours keep the fade (a mask reads only alpha); the Δ-98 test now exempts these gradients.
- **Rows read as one group in operations** (Q-02, Δ-?): `ChoiceGroup variant="rows"` (and `ud-choice-group[data-variant="rows"]`) under `data-design="operations"` is one box on `--border` and `--radius`, its rows parted by `--row-divider` lines, as a table's; the chosen row keeps its mark and fill, the focus ring sits inside the row. Presentation keeps a box per row.
- **A disclosure leads with its chevron in operations** (Q-09, Δ-?): `ud-disclosure` (and `Disclosure`, which writes it) draws the chevron before the title under `data-design="operations"`, as the list group toggle and `Fold` do; the rotation is kept. Presentation keeps it at the end, for questions and answers.
- **An open nav group's chevron shows on hover or focus** (P-08, Δ-?): `NavGroup`'s chevron, and the static `ud-nav-group`'s, hides while the group is open and the heading is neither hovered nor focused, on a device with hover; a closed group keeps it, a touch device always shows it. It fades on `--motion-duration-fast`.
- **The job queue's band** (P-04, showcase reference screen): no keycap legend and no sort sentence above the rows; the list names its keys in `aria-keyshortcuts` ("J K X Enter Escape"). A filter or a search shows "3 of 14 jobs"; nothing shows when the list is the view, or when nothing is left (the empty state speaks).
- **The job queue's inset** (P-10, showcase): the rows, the view bar, the filter bar and the count start at `--surface-padding` (16), as every list does, not the cells' 12.
- **The job queue's owner on a phone** (P-19, showcase): stacked, the owner is its 24px avatar alone, the name visually hidden (the Picker stays "Owner: Théo"), so the status column lines up.
- **Blanks ordered takes `info`** (small note, showcase `queue-data.ts`): only In production is `progress`, so the queue no longer shows two purple statuses side by side.
- **Steps go two by two under 640px** (P-24, Δ-?): `ud-steps` (and `Steps`) is a two-column grid under 40rem, so no step is left alone on a line; each step's mark keeps its size at the start of its cell.
- **The press screen** (P-24, showcase `OpsFloor`): "Press settings" is `ud-h2` (an `h3` still), its values' size; "Next in queue" tags only a job that waits ("Waiting on patches"), and its rows take 16 above and below.

### Fixed

- None beyond the lines above.

## Decision entries

- **Δ-? (Q-03, amends D-92):** `TabsList`'s default is `underline` from v5.2.0; `track` is deprecated and goes in v6.0.0. A `TabsList` restyled with a grid or a fill is a choice of views, which is `ChoiceGroup variant="segmented"`; the checker warns (`tabs-as-choice`). Pending Kaleb's answer to `v520-tabs-default` (as built: underline).
- **Δ-? (P-09 and the board note):** a part that scrolls sideways fades the edge that hides content (`--space-8`, a mask), the start too once scrolled: `ViewTabs`, `Board`, `ud-board`. One core, `overflow-edges.ts`.
- **Δ-? (Q-02, amends D-59):** in operations, `ChoiceGroup` rows are one group with row dividers, not a box per row.
- **Δ-? (Q-09):** in operations a disclosure leads with its chevron; presentation keeps it at the end.
- **Δ-? (P-08, amends D-69's NavGroup):** an open group's chevron shows on hover or focus only, on a device with hover.
- **Δ-? (Q-07, amends D-70 and Δ-274):** the Appearance section is the registry part `appearance-settings` with the static twin `ud-appearance`, one order and one set of words, both choices segmented; tools stop copying the example. Pending Kaleb's answer to `v520-appearance` (as built: Clair, Sombre, Système; Automatique, Standard, Compacte).
- **Δ-? (P-24):** `ud-steps` and `Steps` go two by two under 40rem.

## DESIGN.md sentences

- **"Tabs and link tabs", the Underline bullet (line 633):** replace the last two sentences, "The prop's default stays `track` in v4.2.0, so no tab changes on re-add; the record page's Overview, Files and History use `underline`.", with: "It is `TabsList`'s default from v5.2.0; `variant="track"` is deprecated and goes in v6.0.0. A `TabsList` restyled with a grid or a fill is a choice of views, which is a segmented `ChoiceGroup`: the checker warns (`tabs-as-choice`). `PROPOSED Δ-?`"
- **"Saved views and display", The tabs (line 626):** replace "Views past the width scroll sideways." with "Views past the width scroll sideways, and the edge that hides views fades (`--space-8`), the start too once scrolled. `PROPOSED Δ-?`"
- **"Boards and grids", The board (line 802):** after "The board scrolls sideways on its own, never the page;" add "the edge that hides a column fades, as the view tabs' does (`PROPOSED Δ-?`);".
- **"Choosing one of a few", the rows bullet:** add at its end: "In `operations` the rows are one group: one box on `--border` and `--radius`, the rows parted by `--row-divider` lines, as a table's; `presentation` keeps a box per row. `PROPOSED Δ-?`"
- **"Choosing one of a few", the segmented bullet (line 754):** after "such as a list's scope or list and table," add "or a setting of two to five short words, such as Thème,".
- **"Records" or wherever `ud-disclosure` is described (line 836 names it):** add "In `operations` a disclosure leads with its chevron, as a list group and `Fold` do; `presentation` keeps it at the end, for questions and answers. `PROPOSED Δ-?`"
- **The `nav-item` entry (line 899):** after "a titled group whose heading folds it away (D-69, proposed)." add "An open group's chevron shows only while its heading is hovered or focused, on a device with hover; a closed group keeps it. `PROPOSED Δ-?`"
- **"Appearance: theme and density" (line 247):** replace "`examples/appearance-settings.tsx` is the settings section products copy ("Apparence": Thème, Densité)." with "The settings section is the registry part `appearance-settings` (static `ud-appearance`, written by `udStatic.markup.appearance` or Python `appearance()`): Thème (Clair, Sombre, Système), then Densité (Standard, Compacte; Automatique first where a screen opens compact), both segmented, then the single keys' switch. Tools no longer copy it. `PROPOSED Δ-?`"
- **"Components" list, after the `appearance-provider` line (line 905). Required: `node scripts/test-registry.mjs` fails until DESIGN.md names the item.** "- `appearance-settings`: `AppearanceSettings`, the Appearance section of a product's settings page, theme and density in one order and one set of words, both segmented, reading `AppearanceProvider`; static twin `ud-appearance` (see "Appearance: theme and density"). `PROPOSED Δ-?`"
- **The `core` paragraph (line 914):** add "`appearance-settings` and its `appearance-core.ts` are in `core` beside `appearance-provider`; `saved-views` and `board` install `overflow-edges.ts`, which is in `core` too."
- **Steps (wherever `ud-steps` is described):** "Under 40rem the steps go two by two, so no step is left alone on a line. `PROPOSED Δ-?`"

## What another slice owns, and what s3 needs from it

- **s2 (`OpsCosts`, P-10):** `showcase/src/pages/ops/ops-costs.css`: `@media (max-width: 767.98px) { .oc-costs { padding-inline: 0; } }`, so the cost lines keep their own 16 and the page's 16 is not added (ban 29).
- **s1 (`edit-grid`, P-10):** `registry/new-york/ui/edit-grid.tsx`, the phone row (about lines 1615 to 1630): the "•••" goes in `ListRow actions` at `--control-height`, its 44px target from a `::before` hit area (`inset: -6px`), so the row is about 60px, not 82.
- **s2's baselines:** the nav group chevrons (P-08) change every operations page with a sidebar at a desk width, `ops-costs` and `ops-record` included. Their retaken baselines are listed below; if s2 retakes them too, keep s2's after the merge and retake once more.

## Baselines retaken

One browser session on slot-2 after the code (the coordinator's slot rule), so the baselines are one
commit, `test(e2e): retake the baselines the slice's fixes change`, not each finding's own. 28 files:

- `tests/e2e/pages.spec.ts-snapshots/ops-queue-{1440,375}-{operations,presentation}-{light,dark}-win32.png` (8): P-04, P-08, P-09, P-10, P-19, the queue's tones.
- `tests/e2e/pages.spec.ts-snapshots/ops-board-{1440,375}-{operations,presentation}-{light,dark}-win32.png` (8): the board's fade, P-08.
- `tests/e2e/pages.spec.ts-snapshots/ops-floor-{1440,375}-{operations,presentation}-{light,dark}-win32.png` (8): P-24.
- `tests/e2e/pages.spec.ts-snapshots/ops-record-375-operations-{light,dark}-win32.png` (2): Q-09 (the record's « Détails » leads with its chevron). These two were already behind the page before this slice (the back link's arrow and the due date's year differ from the committed picture), so the retake takes those too. `OpsRecord` is s2's: if s2 retakes them, keep s2's after the merge and retake once more.
- `tests/e2e/board.spec.ts-snapshots/board-matrix-win32.png`: the board's fade.
- `tests/e2e/workbench-controls.spec.ts-snapshots/choice-group-matrix-win32.png`: Q-02.

Not changed: `ops-costs`, `ops-table`, `ops-record` at 1440 and in presentation (their pictures still match).

## Decisions taken in this slice

- The checker's first warning needed a warning level: `level: "warning"` on a finding, printed `warning:`, never in the exit code.
- The fades are a CSS mask (`black` to `transparent`; a mask reads only alpha), so they work on any background and in forced colours.
- Q-02 and Q-09 are CSS under the operations profile only, so React and static change together and presentation keeps its look.
- Q-07: `AppearanceSettings` reads the provider instead of holding state, so a page and its settings section share one choice. The heights moved out of the buttons' words into the note ("44 px en Standard et 36 px en Compacte"), so the segments stay short. The static twin has no switch (a static tool has no single keys) and keeps a stored `singleKeys` as it found it.
- P-10 also moves the queue's view bar, filter bar and count to `--surface-padding`, so one edge runs down the page.
- P-04: the count line is shown only when a filter or a search narrows the view.

## Found in the browser run, and fixed

- P-19's avatar-only owner was a 24px-wide button: at 1024px on touch the list is stacked beside the peek, and "every control 44px or more" failed. The stacked owner keeps `min-inline-size: var(--control-height)` (its own commit).
- P-24: `[font-size:var(--text-h2)]` lost to the unlayered `ud-h3`, so "Press settings" did not grow; it is `ud-h2` now (operations: 16/600, the values' size). Two by two, each step's mark stretched across its cell; `.ud-steps > li { justify-content: start }` under 40rem.
- Q-07: the shortcuts' help was the section's lead size; it is the notes' size now. The workbench's React frames show French (`lang="fr"`), as the static rows do.

## Test results

- Red first, per finding: each finding's tests failed before its code (for example the seven tests of `tests/components/ops-pages-v520.test.tsx`, all red, then green; the checker's `tabs-as-choice` tests; the CSS tests in `tests/component-css.test.mjs`).
- `npm run test:components`: 77 files, 1354 tests. On the last full run two failed under load (a typed search that timed out at 20s, now one paste; `command-menu.test.tsx`'s source count, which passes alone and is not this slice's); the ops page tests and the related suites pass after.
- `npm run test:contracts`: the node tests pass (383, one skipped as before). `node scripts/test-registry.mjs` fails on one assertion only: DESIGN.md "Components" must name `appearance-settings`, which slices may not edit (the line is above). With that line added it passes: "registry contract passed for 87 items".
- `npm run typecheck:registry`, `npx tsc --noEmit`, `node scripts/lint-design.mjs`, `node bin/udesign-check.mjs` on the changed files, `python -m unittest discover -s py/tests` (20 tests): pass.
- Browser, `E2E_PORT=4283 npm run test:e2e:affected -- db761fc --run -- --workers=2`: the whole quick set ran (Q-02's profile rules sit outside any `.ud-*` rule, so the script cannot place them): 923 tests, 911 passed, 8 skipped, 4 failed: the two matrices (retaken), the 1024 touch targets (fixed), and the display-options toggle's fill read mid-transition (passes on the rerun; not this slice's). Then the axe and page picture tests of the specs that draw these parts: 101 tests, 26 page pictures failed as expected and were retaken; the rest pass. After the last fixes: the floor pictures retaken, and `record`, `static-catalog`, `workbench-coverage` and `ops-actions` rerun: 61 passed.

## Open items

- A static page should set the stored theme before first paint; the React side has `appearanceScript()`. A small static helper (or a sentence pointing static pages at `appearanceScript()`'s output in `<head>`) is not built here.
- `README.md` names the new item and its static twin; the README section on Appearance was rewritten to point at the part.
- The workbench's framed pages overflow sideways at 375 (`appearance-provider` already does, and `appearance-settings` inherits it): a `FramedExample` with no `width` is the cell's width, and the cell grows with it. The example kit is not this slice's.
- Approval groups for the lead's `approvals/v5-2-0.json`: `navigation` ("Navigation and tabs"), `choices` ("Choices and settings"), `pages` ("The queue and the press screen").
