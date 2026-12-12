# Component workbench: a plan for the showcase (ECH-527)

Date: 2026-12-11. Status: research and plan only. Nothing here is built, approved or released.

The owner calls the showcase "the preview tool" or "the tool kit live test". This plan turns it into a
component workbench: one page per component, every variant, size and state in a grid, in both themes,
with the proposal overlays, a props playground, the tokens each component reads, and tests that
screenshot it all.

Files read (all under `C:/Users/Kaleb/WEBDEV/udesign-design-system/`): `AGENTS.md`, `DESIGN.md`
("Interaction states", "Components", "Showcase acceptance", "Banned design patterns"), `README.md`
("Showcase"), `showcase/index.html`, `showcase/fixtures.html`, `showcase/examples.html`,
`showcase/static-gallery.html`, `showcase/src/App.tsx`, `main.tsx`, `index.css`, `fixtures-main.tsx`,
`examples-main.tsx`, `showcase/src/pages/*` (headers and imports), `showcase/src/components/*`,
`vite.config.ts`, `tailwind.config.js`, `playwright.config.ts`, `package.json`, `registry.json`,
`registry/new-york/ui/button.tsx` (and the state classes of every registry file), `css/components.css`,
`dist/tokens.css` (selectors), `proposals/index.json`, `proposals/b-clear-ledger/README.md` and
`tokens.css`, `tests/e2e/showcase.spec.ts`, `tests/e2e/components.spec.ts`, `tests/e2e/layout-audit.spec.ts`
(test names), `tests/component-css.test.mjs`. Nothing was modified.

---

## 0. Summary

**Recommendation:** stay in the Vite and React showcase. No tool clearly wins. Port two ideas from
Storybook (the pseudo-state stylesheet rewrite and Chromatic-style "modes"), use what is already
installed (axe-core, Playwright, `dom-accessibility-api`), and add one page per component.

Five findings that shape the plan:

1. **The gallery is a sampler, not a matrix.** `KitchenSink.tsx` shows 27 of the 36 components,
   most of them once. Button shows 3 of its 6 variants and none of its 3 sizes. Hover, pressed and
   focus are never shown in place: you have to mouse over or Tab to see one at a time. Skeleton and a
   standalone Spinner appear nowhere in the showcase. DESIGN.md "Showcase acceptance" asks for
   "Hover, pressed, selected, focus, and disabled states".
2. **Part of the showcase shows an imitation, not what ships.** `showcase/src/components/` holds a
   local Button, Card and Badge. Their CSS in `showcase/src/index.css` (lines 534 and 632) redefines
   `.ud-card` and `.ud-badge`, the same names as the shipped static classes in `css/components.css`
   (lines 82 and 96), and loads after the tokens. So on every showcase page the shipped static card and
   badge are overridden. Login, Dashboard, Analytics, the tone grid and the "Interaction" section are
   built from the imitation.
3. **Screenshots are taken but never compared.** `showcase.spec.ts` writes 48 full-page screenshots
   (3 viewports x 4 pages x 4 profile and theme pairs) to the test output folder. No test calls
   `toHaveScreenshot`. No test emulates touch. The axe loop skips the task, print and four
   operations pages. `fixtures.html` and `examples.html` link no fonts, so the component tests measure
   in the system fallback, not Geist.
4. **Everyone else draws the grid, and forces the states with a stylesheet rewrite or DevTools.**
   Radix Themes' playground shows every component in every variant and size. Histoire lays out a
   "props matrix". Geist's Button page has a "Types and sizes comparison". Storybook's pseudo-states
   addon rewrites every `:hover` rule into a class selector so a story can show the state; Chrome's
   DevTools protocol can force `:hover`, `:active` and `:focus-visible` on a node for tests. Primer runs
   a Playwright screenshot of every story in 9 themes, but in the default state only.
5. **Our tokens already allow a four-quadrant grid on one page.** Every profile and theme rule in
   `dist/tokens.css` and in the proposals has a subtree twin (`.design-operations`, `.dark`). With the
   page root on presentation light, one document can show presentation light, presentation dark,
   operations light and operations dark side by side. The matrix will also surface gaps: Button has no
   selected look (`aria-pressed` changes nothing, yet the gallery labels such a button "Pressed
   action").

Section 4 sizes the work in 10 steps. The first useful one is the Button page with its full matrix,
about 1 to 2 days.

---

## 1. The showcase today

### 1.1 Entry points and build

| Document | Script | What it is for |
|---|---|---|
| `showcase/index.html` | `src/main.tsx` -> `App.tsx` | The preview tool. An inline script sets the tokens link, the proposal overlay, `data-theme` and `data-design` from the address before first paint. Loads Montserrat, Geist and JetBrains Mono from Google Fonts. |
| `showcase/fixtures.html` | `src/fixtures-main.tsx` | One component under test per document, `?fixture=<name>`, for `components.spec.ts`. 8 fixtures: `choices`, `choice-rows`, `choices-phone`, `choice-dialog`, `galleries`, `gallery-covered`, `specs`, `footer`. Links `dist/tokens.css`, no fonts. |
| `showcase/examples.html` | `src/examples-main.tsx` | The two reference screens from `examples/` (`OperationsQueue`, `PresentationOrder`), `?screen=operations` or `presentation`, for `layout-audit.spec.ts`. No fonts. |
| `showcase/static-gallery.html` | none (plain HTML) | `dist/ud-gallery.js` with Swiper's bundle, as UDesign Pages links it. Two galleries, one built at runtime, a covered-photo gallery, a native `<dialog>`. |

`vite.config.ts`: root `showcase/`, port 3000. Playwright does not use the dev server: `scripts/e2e-server.mjs`
builds every `showcase/*.html` once and serves the build with `vite preview` on 4173 (`E2E_PORT`). Aliases
`@/components/ui` to `registry/new-york/ui` and `@/lib/utils` to `registry/test-support/utils.ts`, so
the showcase imports the registry source directly. A middleware, in both the dev and the preview server,
serves `/dist/`, `/history/`, `/vendor/swiper/` and `/proposals/` from the repository; a proposal not written yet answers 404 so its
link fails soft. Swiper is pre-bundled so a fixture does not reload under a test. The build goes to
`dist-showcase/` and does not copy `dist/`, `history/` or `proposals/`.

`tailwind.config.js` scans `showcase/`, `registry/new-york/ui/` and `examples/`. Tailwind 3.4.

### 1.2 Controls (App.tsx)

| Control | Values | Address key | Shortcut |
|---|---|---|---|
| Profile toggle | presentation, operations | `design` | `p` |
| Theme toggle | light, dark | `theme` | `t` |
| Page select | 10 pages (table 1.3). Picking an operations page also sets the profile. | `page` | none |
| Viewport select | desktop 1200, tablet 768, mobile 375 | `viewport` | none |
| View segment | Inline (a box narrowed in the window), Frame (one iframe at true width), Compare | `frame=1`, `compare=1` | `c` toggles compare |
| Frames (compare only) | 2 or 3 | `frames=<tokens>:<proposal>,...` | none |
| Tokens select | current worktree, or a release snapshot: 22 tags, v1.0.0 to v3.9.0 | `tokens` | none |
| Proposal select | none, or a proposal from `proposals/index.json`, the recommended one first | `proposal` | `[` and `]` step (in compare, the last frame) |
| Per-frame Tokens and Proposal | as above, one pair per frame | inside `frames` | none |
| Context line | "Presentation profile, light theme, 1200px preview, current tokens" (live region) | none | none |
| Proposal pitch | the proposal's one-line pitch, and "not written yet" if its CSS is missing | none | none |

Other behaviour: `?embed=1` renders the page alone, used by the frames; the parent posts every change
into the running frame, so a theme flip repaints in place, and the frame hands shortcuts back up.
`data-game="on"` is pinned on the root. v1.x snapshots get the pre-D-07 names `brand` and `functional`.
Shortcuts never fire in a field, an open list or a dialog.

Note: `proposals/index.json` is being changed by another agent today (a `b2-ledger-quiet-cards`
folder is appearing). Compare opens on whichever entry is marked `recommended`.

### 1.3 Pages

| `page=` | Label in the select | Profile | Built from | What it shows |
|---|---|---|---|---|
| `system` | System matrix | either | registry and local imitation | `KitchenSink.tsx`, the component gallery. See 1.4. |
| `login` | Form and focus | either | local imitation, raw `<input>` | A sign-in card: two fields, a checkbox, a validation message, a submit and a disabled secondary. |
| `dashboard` | Metrics and collection | either | local imitation | Three metric tiles, a search field, a work-order table that turns into cards. Not the registry `MetricCard` or `ResponsiveCollection`. |
| `analytics` | Charts and entities | either | local Card, custom CSS | A bar chart with 8 series, a legend, entity families. |
| `task` | Task tool | operations | registry plus `task-tool/` | The ratified task scenario (D-65), `data-scenario="task"`: ECHELON today, list, projects, dev views, detail panel, `TaskCheck`. |
| `print` | Print | either | images | The print scenario (D-66): before and after of the PDF header, logo and colour sheet. |
| `ops-queue` | Job queue and peek | operations | registry only | ECH-527 proposal page: Linear and GitHub issue list with a side peek, `Pressable` rows, a row-density select (`data-density`). |
| `ops-record` | Project record | operations | registry only | GitHub issue page and Polaris two-column record: tabs, table, properties side. |
| `ops-table` | Table and density | operations | registry only | GitHub Projects style table, select-all checkbox, density control. |
| `ops-floor` | Shop floor, press screen | operations | registry only | Tablet operator screen at a heat press, `data-density="floor"`. |

### 1.4 The component gallery today (KitchenSink.tsx)

Sections, in order: Intentional surfaces (4 swatches), Complete tone families (7 tones, local Badge,
subtle and solid), Entity distinction (4 chips), "Every shipped component" (registry), Motion,
"Focus, selection, and disabled state" (local imitation), Responsive constraints (5 token names).

What each registry component gets:

| Component | Shown | Not shown |
|---|---|---|
| Button | default "Primary action"; outline with `aria-pressed` "Pressed action"; secondary `pending` "Save draft"; in dialogs and demos | ghost, destructive, link; sizes compact and icon; disabled; any forced hover, pressed or focus. The `aria-pressed` one looks like a plain outline: Button has no selected style. |
| IconButton | one "+" (Add item) | sizes, states |
| Badge | info; progress subtle and success solid in the Moment demo; `wrap` in a 160px card | 5 of 7 tones in the registry Badge (the tone grid uses the local imitation) |
| StatusBadge | progress, `busy` | other tones |
| Tooltip | one, on a secondary button | open state without hovering |
| Alert | warning with title and text; another in the held dialog | other tones, `live` |
| Card | as the container of each group | variants, A's borderless card |
| Field, Input | one invalid field with description and error | rest, focus, disabled, filled vs placeholder |
| Textarea | placeholder | invalid, disabled |
| Select | closed, value "Active" | open list, invalid, disabled |
| NativeSelect | one | invalid, disabled |
| Checkbox, Switch | checked | unchecked, disabled, focus |
| Slider | default and disabled | focus |
| ChoiceGroup | sizes (7, one unavailable, a note), swatches (3, one unavailable), rows (3 with prices, one unavailable) | held (disabled group); the fixtures have it |
| Gallery | 3 photos, contained | covered photos (fixtures have them) |
| Dialog | plain; held while sending (`closeDisabled`, pending button) | |
| Sheet | right side | left side |
| Tabs | 2 tabs | |
| MetricCard | positive | negative, neutral |
| EmptyState | with a secondary action | |
| ResponsiveCollection | one row, table or card | |
| ProgressRing | 3/5, 7/7, 0/4 | |
| RollingConsistencyChip | 4/7, 0/7, 7/7 | |
| Moment | intensity 1 and 2 with a fire button | |

Not on the gallery page (9 of 36): `app-shell`, `avatar`, `description-list`, `lockup`, `page-canvas`,
`pressable` and `task-check` appear only inside the operations pages, the task tool or the fixtures.
`skeleton` and a standalone `spinner` appear nowhere in the showcase (the spinner only inside a pending
Button).

The gallery page also holds two accent-filled buttons on one screen (registry "Primary action" and
local "Save changes"), plus a third disabled one. That is a specimen page, but nothing says so.

### 1.5 Tests that touch the showcase

| Spec | What it checks | Gaps for a workbench |
|---|---|---|
| `tests/e2e/showcase.spec.ts` | Per viewport (375, 768, 1440): opens the Select by keyboard and the Sheet, axe on both; then pages system, login, dashboard, analytics in 4 profile and theme pairs: no horizontal overflow, full axe, a full-page screenshot to the output folder. Also: pending name, badge wrap, held dialog, close button room (2 widths x 2 profiles), native vs Radix select on `<body>`, scroll-lock property, reduced-motion tokens, proposal link order, address round trip, compare frames, device frame, shortcuts. | Screenshots never compared. No forced states. Task, print and the 4 operations pages are outside the axe loop. No touch. |
| `tests/e2e/components.spec.ts` | On the fixtures and the static gallery: ChoiceGroup column layouts, rows, held states, phone parents, dialog; Gallery behaviour in both builds (React and plain JS): keys, modal, Page Down, srcset, skin, motion, layout shift, cover and dots, whole-photo view; DescriptionList. | Measured without Geist. |
| `tests/e2e/layout-audit.spec.ts` | The reference screens: stretched cards, toolbar edge, overflow, empty room, header and footer rows, section spacing, title sizes, sidebar to sheet on a phone. | |
| `tests/component-css.test.mjs` | Every registry item is mirrored by a static class or skipped with a reason (the `MIRROR` map). "Lockstep with the React registry is behavioural, not pixel." | No pixel parity between React and static twin. |
| `tests/contrast.test.mjs` | Token pairs, including the hover and pressed ladder. | Reads token values, not rendered components. |

---

## 2. How the best workbenches and docs sites work

### 2.1 What each shows per component

Y = yes, built in. Addon = through an addon. No = not found. "Unverified" = I could not confirm it.

| Feature | Storybook 11 | Ladle 5 | Histoire 1 (beta) | Primer | shadcn | Polaris (web components) | Geist | Radix Themes playground |
|---|---|---|---|---|---|---|---|---|
| Variant x size grid | by hand in a story | by hand | Y ("props matrix") | by hand, "Features" stories | examples per variant and size | examples per variant | Y ("Types and sizes comparison") | Y (every variant, sizes 1 to 3, accent and gray) |
| Forced hover, pressed, focus | Addon (pseudo-states) | No | No | No (VRT is default state only) | No | No | No | No |
| Props playground | Y (Controls, from docgen) | Y (Controls, from args) | Y (controls) | Y ("Playground" story; docs examples editable, StackBlitz) | No | No | No | theme panel only |
| Live code | Y (source) | Y (source addon) | unverified | Y (editor, copy, "Show full code") | Y (code per example, copy) | Y (HTML per example) | Y (TSX per example) | No |
| Theme switch | Addon (themes), toolbar globals | Y (dark theme) | backgrounds | 9 themes in VRT | site theme toggle | No | unverified | Y (appearance) |
| Density or scaling switch | globals, by hand | No | No | No | style choice in `shadcn create` (Nova compact, Mira dense) | No | No | Y (scaling 90 to 110%, radius) |
| Accessibility panel | Y (a11y addon: axe, violations, passes, incomplete, highlight, vision simulation) | Y (axe) | No | Accessibility tab per component, `@avt` Playwright tests | No | "Best practices", "Limitations" | Best practices | No |
| Token inspector | Addon (Swatchbook: DTCG tokens toolbar, panel, `useToken`) | No | No | separate Primitives docs | No | No | Colors page | No |
| Visual regression | Chromatic (cloud), "modes" per theme and viewport | via Playwright, by hand | No | Playwright `toHaveScreenshot`, every story x 9 themes | No | No | No | No |
| Keyboard demo | play functions, interaction tests | No | No | Accessibility tab | No | No | No | No |
| Mobile frame | Y (viewport, iframe) | Y (width addon renders an iframe) | Y (viewport presets) | No | No | No | No | No |
| Anatomy, do and don't | in MDX by hand | No | Markdown | Y (Guidelines tab: Anatomy, Do and Don't, Best practices) | No | Best practices | Best practices | No |

### 2.2 Notes per tool, with sources

**Storybook.** Storybook 11 shipped on 2026-12-01; v11.0.5 is the latest release on GitHub today.
Its headline is agents: official agent skills, a headless `tools` command, CSF 4 (factory-function
stories), agent-ready docgen and a "UI review page" that shows "all the UI states an agent changed at
once" (https://storybook.js.org/blog/storybook-11/, https://github.com/storybookjs/storybook/releases).
Built in: Actions, Backgrounds, Controls, Highlight, Measure and outline, Toolbars and globals,
Viewport (https://storybook.js.org/docs/essentials). Controls are inferred from the component's
TypeScript props; args go in the address so a state can be linked
(https://storybook.js.org/docs/essentials/controls). Autodocs builds a page from the title,
description, primary story, an ArgTypes table and the other stories
(https://storybook.js.org/docs/writing-docs/autodocs). The a11y addon runs axe-core, shows
Violations, Passes and Incomplete, highlights the failing element, simulates vision impairments, and
can fail tests (`parameters.a11y.test: 'error'`) through the Vitest addon
(https://storybook.js.org/docs/writing-tests/accessibility-testing). 10.3 reworked viewports and zoom
and the UI's own accessibility (https://storybook.js.org/blog/storybook-10-3/). Visual tests go
through Chromatic, a paid cloud service; "every story is automatically turned into a test"
(https://storybook.js.org/docs/writing-tests/visual-testing). Chromatic "modes" snapshot one story
under several globals, such as theme and viewport, each with its own baseline
(https://www.chromatic.com/docs/modes/). The Swatchbook addon shows DTCG tokens in a toolbar and panel
and switches token sets (https://storybook.js.org/addons/@unpunnyfuns/swatchbook-addon,
https://unpunnyfuns.github.io/swatchbook/). A secondary source says the old test-runner does not
work with 11 and the Vitest addon replaces it (https://www.pkgpulse.com/guides/storybook-10-to-11-migration):
unverified against the official migration guide.

**Storybook pseudo-states.** Since Storybook 9 it lives in the Storybook monorepo
(`code/addons/pseudo-states`); the old repository is archived (last release v4.0.3, 2025-03-20). It
"rewrites all document stylesheets to add a class name selector to any rules that target a
pseudo-class", so a story can show a state without a pointer
(https://storybook.js.org/addons/storybook-addon-pseudo-states). In the source, `:hover` becomes
`.pseudo-hover` on the element or `.pseudo-hover-all` on an ancestor, for hover, active,
focus-visible, focus-within, focus, visited, link and target
(https://github.com/storybookjs/storybook/blob/next/code/addons/pseudo-states/src/constants.ts,
https://github.com/storybookjs/storybook/blob/next/code/addons/pseudo-states/src/preview/rewriteStyleSheet.ts).
Limit: "it won't render any of the default user agent (browser) styles". Licence: MIT.

**Ladle.** React only, on Vite, Component Story Format. Built-in addons: accessibility (axe),
background, controls (when a story has args), dark theme, links, MSW, preview mode, right-to-left,
source code, width (https://ladle.dev/docs/addons). The width addon renders the story in an iframe at
414, 640, 768 or 1024px, per story or global (https://ladle.dev/docs/width). Latest release
`@ladle/react` 5.1.1, 2025-11-04 (GitHub releases): slower cadence than Storybook.

**Histoire.** Each story holds variants, shown "in a grid, a list, or a props matrix", with controls,
viewport presets, zoom and backgrounds; the guide lists Vue, React and Svelte
(https://histoire.dev/guide/). Latest release v1.0.0-beta.6, 2026-12-07. A secondary comparison calls
its React support experimental (https://www.pkgpulse.com/guides/storybook-8-vs-ladle-vs-histoire-2026):
unverified.

**Primer (GitHub).** Each component page has Overview, Guidelines and Accessibility tabs, a status
per platform (React, Rails), links to Storybook and source, editable examples with "Open in StackBlitz",
and a props table (https://primer.style/product/components/button). The Guidelines tab has Anatomy,
Do and Don't pairs and Best practices (https://primer.style/product/components/button/guidelines). In
the code, each component has `Default` and `Playground` stories, and a separate `Features` stories
file (https://github.com/primer/react/blob/main/.github/copilot-instructions.md). Its e2e suite runs
visual regression (`@vrt`) and accessibility (`@avt`) tests in Playwright. The Button test loops over
every story and 9 themes (light, dark, dimmed, high contrast and colour-blind sets) and calls
`toHaveScreenshot`; only a separate test reaches hover, by a real `.hover()`
(https://github.com/primer/react/blob/main/e2e/components/Button.test.ts,
https://github.com/primer/react/blob/main/e2e/test-helpers/themes.ts).

**shadcn.** A component page: preview and code per example, install by CLI or by hand, usage,
examples (sizes, variants, icons, spinner, RTL), API reference (https://ui.shadcn.com/docs/components/button).
`shadcn create` (December 2025) lets you pick a library (Radix or Base UI) and one of five styles over
the same components: Vega (classic), Nova (compact), Maia (soft), Lyra (boxy and sharp), Mira (dense)
(https://ui.shadcn.com/docs/changelog/2025-12-shadcn-create). That is our proposals model: one set of
components, several token overlays.

**Polaris (Shopify).** Polaris React is archived; Polaris web components shipped on 2025-10-01
(https://github.com/Shopify/polaris, README). A component page lists use cases, properties, events,
slots, about ten code examples, best practices and limitations
(https://shopify.dev/docs/api/app-home/polaris-web-components/actions/button). The fetched text
showed no rendered preview or playground: unverified whether the live page renders one.

**Geist (Vercel).** The Button page: sizes, a "Types and sizes comparison" grid, shapes, prefix and
suffix, rounded, loading, disabled, link, custom, then best practices (https://vercel.com/geist/button).
Whether it has a preview and code toggle: unverified.

**Radix Themes playground.** Every component on one page, in every variant (solid, soft, surface,
outline, ghost, classic), sizes 1 to 3, accent and gray, with disabled, loading and read-only. A theme
panel sets accent, gray, light or dark, radius (5 steps), scaling (90 to 110%) and panel background,
and copies the result (https://www.radix-ui.com/themes/playground). Scaling is the nearest thing to
our density setting.

### 2.3 Forcing hover, pressed and focus for a matrix

| Technique | How | Good | Limits | Where it fits |
|---|---|---|---|---|
| Stylesheet rewrite (Storybook pseudo-states) | Copy every rule that has `:hover`, `:active`, `:focus-visible`, `:focus-within` or `:focus`, with the pseudo-class replaced by an attribute or class selector. | Any number of cells at once, live in the browser; works on `dist/tokens.css`, the proposal overlay, release snapshots and Tailwind's output alike. | Must re-run when a stylesheet changes; needs tests for complex selectors (`:has()`, group variants); no user-agent styles (ours draw their own ring). | The live matrix. |
| DevTools protocol `CSS.forcePseudoState` | "Ensures that the given node will have specified pseudo-classes whenever its style is computed" (https://github.com/ChromeDevTools/devtools-protocol/blob/master/pdl/domains/CSS.pdl). From Playwright: `page.context().newCDPSession(page)` (https://playwright.dev/docs/api/class-cdpsession). DevTools lets you force `:active`, `:focus`, `:focus-within`, `:target`, `:hover` and `:focus-visible` (https://developer.chrome.com/docs/devtools/css/reference). | The real pseudo-class, nothing rewritten. | Chromium only, tests only, one node per call. The protocol does not list the accepted names; the DevTools list above is the evidence. | Proving the rewrite tells the truth; screenshots. |
| Real input | Playwright `hover()`, `mouse.down()`, `keyboard.press('Tab')`. | Most real. | One element at a time; pressed needs the button held; slow. | Keyboard demos and a few smoke tests. |
| Build-time variant | A Tailwind plugin making `hover:` also match `[data-force~=hover]`. | No runtime work. | Misses the static classes in `dist/tokens.css`, the proposals and the release snapshots; the showcase would compile differently from a consumer. | Rejected. |

### 2.4 Visual regression options

- **Playwright `toHaveScreenshot`** (installed): baselines in `<spec>-snapshots/`, named by browser and
  platform, updated with `--update-snapshots`; `threshold` (default 0.2), `maxDiffPixels`,
  `stylePath`; animations disabled by default, finite ones jump to their end
  (https://playwright.dev/docs/test-snapshots,
  https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-have-screenshot-1).
  Rendering varies by OS and machine, so compare "in the same environment where the baseline
  screenshots were generated". This repository has no CI (`.github/` does not exist), so baselines are
  this Windows machine's (`-chromium-win32.png`).
- **Vitest 4 browser mode** `toMatchScreenshot` (Vitest 4.1 is installed)
  (https://vitest.dev/guide/browser/visual-regression-testing). A second runner for the same job: not
  needed while Playwright drives the showcase.
- **Chromatic**: hosted review and modes, paid, needs Storybook. Not needed.

### 2.5 Verdict: stay in Vite and React

- The showcase already does what Storybook needs addons and custom decorators for: release snapshots,
  proposal overlays, compare frames at true width, and an address that reopens the exact view. The
  owner reviews and approves there (AGENTS.md "Scenarios and changing the system").
- What Storybook would add that we lack is portable: the pseudo-state rewrite (MIT, about 300 lines),
  an axe panel (axe-core is installed), controls (a small spec per component instead of docgen).
- Storybook 11 is a second dev server and a large dependency for 36 components with one consumer of
  the tool. Ladle is lighter but has fewer features and a slower cadence. Histoire's React support is
  uncertain.
- Revisit if: hand-written specs drift from the components (docgen would help), or the owners want a
  hosted review queue like Chromatic, or Storybook's agent tools (MCP, review page) become something the
  team's agents need.

---

## 3. The proposed workbench

### 3.1 Principles

- It shows what ships. Specimens import `registry/new-york/ui/` and link `dist/tokens.css`; the static
  twin is shown with the shipped `ud-*` classes. No local imitation (finding 2).
- It is a review and documentation surface, so it may switch profiles and show both side by side
  (AGENTS.md rule 6).
- A matrix is a specimen sheet: it shows the accent-filled variant many times. Composed examples and
  do and don't panels still obey rule 5. Every matrix is labelled "Specimen". Owner decision Q1.
- Every workbench control follows the rules it shows: a press state, `:focus-visible`, motion roles,
  tokens only.
- One source per fact. The workbench reads `registry.json`, `css/components.css`, the static twin list
  (`MIRROR` in `tests/component-css.test.mjs`, to be moved to a shared data file), DESIGN.md decision
  numbers and the proposal index. It restates none of them.

### 3.2 Navigation and address

- A left rail with two lists: **Components** (36, grouped) and **Pages** (the 10 pages today, plus the
  two reference screens from `examples/`). A filter field on top, `/` to focus it.
- Groups: Actions (Button, IconButton), Status (Badge, StatusBadge, Alert, Spinner, Skeleton,
  ProgressRing, RollingConsistencyChip, Moment), Fields (Field, Input, Textarea, Select, NativeSelect,
  Checkbox, Switch, Slider, ChoiceGroup), Content (Card, MetricCard, EmptyState, DescriptionList,
  Table, ResponsiveCollection, Pressable), Overlays (Dialog, Sheet, Tooltip), Navigation (Tabs),
  Media and identity (Gallery, Avatar, Lockup), Shells (PageCanvas with PageSection, PageHeader,
  ContactFooter; AppShell), Scenario (TaskCheck).
- Each item shows small text markers, never colour alone: "core" or "by name", "static twin", "matrix"
  when it has one.
- Address: `?component=button&section=matrix&...` beside today's keys. `page=` keeps working. Props
  from the playground go in `props=variant:secondary,pending:1`, so a link reopens a state, as
  Storybook's args do.
- New toolbar controls: **Density** (none, compact, default, comfortable, floor: sets `data-density`
  on the specimen region; says "this token set defines no density" when `--row-height` does not change),
  **Quadrants** (current, or all four), **Measure** (overlay of heights and paddings).
- `App.tsx` is already 800 lines: the workbench lives in `showcase/src/workbench/` and App only routes
  to it.

### 3.3 One page per component

Sections, in this order, with an in-page index (Primer's layout):

| Section | What it holds | Source of truth |
|---|---|---|
| Header | Name, the "use when" line, registry name, `npx shadcn@latest add @udesign/<name>`, in `core` or not, **ships as** (React registry; static class `ud-*`; plain JS for the gallery), source file link, the D-nn decisions and bans that govern it. | `registry.json`, the `MIRROR` list, DESIGN.md |
| Anatomy | The component large, each `data-slot` part outlined and numbered (button, spinner, label; card, card-header, card-title, card-content, card-footer), with measured height, padding and radius. | `data-slot` attributes already in the registry (29 distinct) |
| Matrix | Variants x sizes x states, see 3.4. React row and static-twin row where a twin exists. | the component spec |
| Playground | Controls for every prop in the spec, text presets, live JSX and static HTML, see 3.7. | the component spec |
| Tokens | The tokens it reads, by state, with live values per quadrant, see 3.6. | parsed registry source and `css/components.css`, computed styles |
| Accessibility | axe results for the matrix, name and role per cell, touch-target sizes, the keyboard contract. | axe-core, `dom-accessibility-api` (both installed) |
| Do and don't | Live pairs, each citing its rule, see 3.8. | AGENTS.md, DESIGN.md |
| Compare | The matrix in 2 or 3 frames, one token set or proposal each, see 3.9. | the existing compare frames |
| Tests | The tests that cover it and its screenshot baselines. | test names, snapshot folder |

### 3.4 The matrix

**Axes.** Rows are variants, columns are states. Sizes are a second block (all sizes x all states for
the selected variant), or all at once with "Full". Each component's spec lists its axes. Button:
6 variants x 3 sizes x 6 states, 108 cells per quadrant.

**States and how each is produced.**

| State | How | Applies to |
|---|---|---|
| rest | nothing | all |
| hover | forced: `data-ud-force="hover"` (3.5) | interactive |
| pressed | forced: `data-ud-force="active"` | interactive (rule 2) |
| focus-visible | forced: `focus-visible` and `focus` | interactive |
| disabled | the real prop or attribute (`disabled`, `aria-disabled`) | interactive |
| pending | the real `pending` prop | Button, IconButton; n/a elsewhere |
| selected | the real state: `aria-checked`, `data-state="checked"` or `"active"`, a ChoiceGroup `value`, `aria-current` | Checkbox, Switch, Tabs, ChoiceGroup, TaskCheck, nav items. Button: n/a with the reason "no toggle look" (a finding to fix or accept) |
| error | `aria-invalid="true"` plus `FieldError` | Input, Textarea, SelectTrigger, NativeSelect |
| combinations | selected + hover, error + focus-visible, disabled + selected (a held ChoiceGroup) | per spec |

A cell that does not apply shows "n/a" and its reason in words, so a gap is visible, not hidden.

**Quadrants.** The page root stays presentation light. Presentation dark is a `.dark` wrapper,
operations light a `.design-operations` wrapper, operations dark `.dark .design-operations`. Every
profile and theme selector in `dist/tokens.css` and in `proposals/*/tokens.css` has this subtree twin
(checked today: none is root-only). Media queries still answer the window: `(pointer: fine)` and
`(min-width: 768px)` cannot differ per cell. A true 375px or touch view is a frame (3.9). Release
snapshots older than v3 use the old profile names, so they are shown in frames only.

**Density and proposals.** The density control sets `data-density` on the matrix region. The proposal
overlay already applies to the whole document, so the matrix restyles with it. Measure mode prints
each cell's height under it, which is what decides B's 32px mouse and 44px touch controls.

**React and static.** For the 14 components with a static twin (button, card, badge, table, input,
textarea (shares `ud-input`), empty-state, pressable, lockup, page-canvas, app-shell, avatar, gallery,
description-list), a second row
renders the same variant with `ud-*` markup. This makes the "behavioural, not pixel" lockstep visible,
and lets a test measure it (3.10). This matters for UDesign Pages, which uses only the static twin
and `dist/ud-gallery.js`.

**Component spec, a sketch.** Data in one file, React in another, so the Playwright tests can import
the data without React:

```ts
// showcase/src/workbench/specs/button.ts (data only)
export const button = {
  name: 'button',
  group: 'Actions',
  axes: {
    variant: ['default', 'secondary', 'outline', 'ghost', 'destructive', 'link'],
    size: ['default', 'compact', 'icon'],
  },
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled', 'pending'],
  notApplicable: { selected: 'Button has no toggle look: aria-pressed changes nothing', error: 'not a field' },
  rules: ['rule 2', 'rule 3', 'rule 5', 'ban 13', 'ban 15', 'ban 16', 'ban 26'],
  staticTwin: { default: 'ud-btn ud-btn-primary', secondary: 'ud-btn ud-btn-secondary', outline: 'ud-btn ud-btn-outline', ghost: 'ud-btn ud-btn-ghost' },
} satisfies ComponentSpec

// showcase/src/workbench/specs/button.render.tsx
export const render = ({ variant, size, state, label }: Cell) => (
  <Button variant={variant} size={size} disabled={state === 'disabled'} pending={state === 'pending'}>
    {size === 'icon' ? <Plus aria-hidden="true" /> : label}
  </Button>
)
```

Forced states are set by the cell wrapper, not by the render function. `satisfies` against the
component's props type keeps the axes honest: a removed variant fails the type check.

### 3.5 The forced-state engine

- `showcase/src/workbench/force-states.ts`, ported from Storybook's `rewriteStyleSheet.ts` (MIT), with
  attributes instead of classes so nothing collides with Tailwind's scan: `:hover` becomes
  `[data-ud-force~="hover"]` on the element, or `[data-ud-force-all~="hover"] <selector>` from an
  ancestor cell.
- It reads every same-origin sheet: the tokens link, the proposal link and Vite's style tags. It runs
  again when a link loads (a token or proposal switch) and when Vite adds or replaces a style tag
  (a `MutationObserver` on `<head>`).
- Edge cases our registry has today, each with a unit test: `group-hover` and `group-active`
  (7 uses), `has-[select:active]` (NativeSelect), `[&:active>span]`, and `@media (hover: none)` in
  `dist/tokens.css`.
- It runs only in the showcase. `data-ud-force` never appears in `registry/` or `dist/`.
- Truth check (3.10): a test forces the real state with `CSS.forcePseudoState` on a rest cell and
  compares it with the rewritten cell. Equal pixels prove the matrix shows the real state.

### 3.6 The token inspector

- **Which tokens.** A Vite plugin (virtual module `virtual:ud-token-map`) parses each registry file
  for `var(--x)` inside class strings and keeps the Tailwind variant in front as the state (`hover:`,
  `active:`, `disabled:`, `aria-checked:`, `data-[state=checked]:`, `focus-visible:`) and the
  variants-object key as the variant (`buttonVariants.secondary`). It parses `css/components.css` per
  `ud-*` class and pseudo-class the same way. Output per component: token, CSS property, variant,
  state, file and line.
- **Live values.** For each token, `getComputedStyle(specimen).getPropertyValue(token)` in each
  quadrant (custom properties compute with `var()` already substituted). Shown light and dark side by
  side, plus the value as written in `dist/tokens.css`.
- **Proposal diff.** Tokens the active proposal sets are marked "set by <proposal>", read from that
  stylesheet's rules.
- **Contrast.** Per matrix cell: text colour against the nearest painted background, the focus ring
  against what it sits on, the field border against the field; 4.5:1 for text, 3:1 for boundaries and
  rings (DESIGN.md "Contrast and accessibility"). Reuse the math in `tests/contrast.test.mjs` through
  a shared module, not a copy.
- This is the component-scoped view that Swatchbook gives at the token level.

### 3.7 Playground and live code

- Controls from the spec: radios for variants and sizes, switches for booleans (`pending`,
  `disabled`, `wrap`), a text field for the label with presets: short, long French (Quebec) label,
  one word too long for a phone. Client-facing copy is fr-CA first, so wrapping is tested in French.
- Under the specimen: the JSX it renders (`<Button variant="secondary" pending>Enregistrer</Button>`),
  the static HTML when a twin exists (`<button class="ud-btn ud-btn-secondary">`), each with a copy
  button whose press shows "Copied" in place.
- The playground specimen is a real component: Tab to it, press it, watch pending.

### 3.8 Do and don't, from the rules

Rendered live, so they restyle with every proposal. Each pair names its rule. A "don't" specimen
carries a `design-ok: a "don't" specimen` comment, the exemption form ban 3 already uses.

| Component | Do | Don't | Rule |
|---|---|---|---|
| Button | One `default` per screen; the rest `secondary` or `ghost`. | `default` on every card or row. | rule 5, ban 26 |
| Button | The clicked button shows `pending`, label kept. | A spinner elsewhere, or a button that waits with no change. | rule 3, ban 15 |
| Button | `ghost` in a dense toolbar or table row. | `secondary` blocks repeated across a toolbar. | DESIGN.md "Components" |
| Button | `destructive` for what cannot be undone. | `default` for delete. | DESIGN.md "Components" |
| Button | `link` or the framework's link for navigation. | A raw `<a href>` for internal navigation. | ban 17 |
| IconButton | A name on every icon-only control. | An icon with no name. | ban 13 |
| Pressable | A clickable row or card is `Pressable`. | A `div` with `onClick`; a press state on a `TableRow`. | rule 2 |
| Badge, StatusBadge | The label carries the state; `wrap` in a narrow card. | A coloured dot alone; a badge running past its card. | ban 11, ban 29, D-47 |
| Fields | `aria-invalid` plus `FieldError` words. | A red border alone; a native `<select>` outside `components/ui`. | ban 11, ban 9, D-44 |
| ChoiceGroup | A few short options at a glance. | A list past a dozen (use a select). | D-49 |
| Card (operations) | Once ratified: one tone step off what it sits on, no border, no header band (the owner's pick from A). | A shadow on a content card; a card stretched to a taller neighbour; a second inset. | ban 21, ban 31, ban 29 |

### 3.9 Compare one component between proposals or releases

- The compare frames load `?embed=1&component=button&section=matrix`, so each frame shows only the
  matrix at the viewport's true width, with its own tokens and proposal. The useful default for today:
  none, B, and B with A's cards.
- A "difference" toggle stacks two frames and blends the top one with `mix-blend-mode: difference`,
  so what changed lights up. Unverified on iframes: test it in step 8.
- Releases: `history/<version>/` holds only `tokens.css` (and `tokens-functional.css`), so comparing
  releases compares their tokens under today's component source. The frame header must say so.
  Comparing component source between releases needs the source of each tag (step 10, optional).
- Touch: a frame narrower than 768px shows the touch sizes, since every proposal's mouse sizes start
  at `md`. A touch tablet view needs `pointer: coarse` emulation, unverified (Q5).

### 3.10 Tests and screenshots

A new `tests/e2e/workbench.spec.ts` imports the data-only specs and, for each component:

1. **Coverage, fail-closed.** Every registry item (minus `core`) has a page and a spec, like
   `component-css.test.mjs` does for the static twin.
2. **Truth check.** For hover, pressed and focus-visible, on a few variants: screenshot the rewritten
   cell, then force the real state on a rest cell with `CSS.forcePseudoState` and screenshot it; the
   two match.
3. **Accessibility.** AxeBuilder on the matrix region in each quadrant; `toHaveAccessibleName` per
   cell; pending cells keep their name (D-39).
4. **Touch targets.** Each interactive cell's hit box is at least `--touch-target-min` at 375px.
5. **Screenshots.** `toHaveScreenshot` on the matrix locator, per component x quadrant x {desktop,
   375px} x {no proposal, the chosen proposal}. About 36 x 4 x 2 x 2 = 576 images; run the proposal
   half only while a proposal is under review. Baselines are this machine's.
6. **Static parity.** Where a twin exists, the React row and the static row are compared with a
   tolerance, so drift between them shows as a number.

Determinism first: the documents must load the same fonts, from local files, before any baseline.
Today `index.html` fetches Google Fonts and the fixture and example documents load none.

### 3.11 What stays as it is

The toolbar, the address scheme, the frames and compare, the proposal overlay, `fixtures.html` and
the component tests on it, `examples.html` and the layout audit, `static-gallery.html`. KitchenSink
stays as the "System matrix" overview (surfaces, tones, entities, motion) and links to the component
pages instead of holding one sample of each.

---

## 4. Steps, sized

Each step ships on its own and leaves the showcase working. S is under a day, M one to three days,
L a week or more.

| # | Step | Size | Ships | Done when |
|---|---|---|---|---|
| 0 | Prerequisites: stop the class collision (rename the showcase-only `ud-card`, `ud-badge`, `ud-button` to a showcase prefix, or rebuild Login, Dashboard and Analytics from the registry, Q2); load the three font families from local files in all four documents. | S | The shipped static classes render as they ship; measurements use Geist. | A test reads `.ud-card` and `.ud-badge` on a static specimen and finds the tokens' values; `document.fonts.check('14px Geist')` is true in every document. |
| 1 | Button page: forced-state engine, spec format, the full Button matrix (6 x 3 x 6) with the four quadrants, density, measure, and the static-twin row. Minimal rail with Button only. | M | `?component=button`: the owner can judge B's 32 and 44px controls and every Button state in one view, under any proposal. | Engine unit tests pass for the selectors in 3.5; the matrix shows every cell or an n/a with a reason. |
| 2 | Tests for step 1: truth check, axe per quadrant, names, touch targets, Button screenshots. | S | A baseline that catches any token or proposal change to Button. | `npx playwright test workbench` is green; a deliberate token change fails it. |
| 3 | Component index: the rail with all 36 components and the pages, one page each with a header and the examples moved out of KitchenSink, first examples for Spinner, Skeleton, Pressable, Avatar, Lockup, DescriptionList, TaskCheck, PageCanvas, AppShell. Fail-closed coverage test. | M | Every component has a page. | A new registry item without a page fails the test. |
| 4 | Matrices for the interactive set (IconButton, Input, Textarea, Select trigger, NativeSelect, Checkbox, Switch, Slider, Tabs, ChoiceGroup in 3 variants, Pressable, TaskCheck in its scenario) and tone grids for Badge, StatusBadge and Alert. Screenshots for each. | M | The full state picture of every control. | Each interactive component has a matrix and baselines. |
| 5 | Token inspector: the token map plugin, live values per quadrant, proposal marks, contrast per cell. | M | "Which tokens does this read, and what are they now?" answered per component. | The Button table lists `--primary`, `--interactive-hover`, `--interactive-pressed`, `--control-height` and the rest with their states. |
| 6 | Playground and live code, props in the address, text presets. | M | Try any prop combination and copy the code. | A link with `props=` reopens the same specimen. |
| 7 | Anatomy overlay and do and don't panels for the components in 3.8. | S to M | Each page teaches its rules with live examples. | Every pair cites a rule that exists. |
| 8 | Component compare: frames with `component=` and `section=matrix`, the difference toggle (after a spike), release frames labelled "tokens only". | S | Proposal A vs B vs B2 on one component. | Three frames of the Button matrix side by side. |
| 9 | Overlays and shells: Dialog, Sheet, Tooltip, an open Select, Gallery, PageCanvas, AppShell. One frame per state (open, held, closing), since they portal to `<body>` and cannot sit in a grid cell. | M | The overlays get the same coverage. | Each has frames and baselines. |
| 10 | Optional: component source per release (extract each tag's registry files into `history/<version>/ui/` at release, load them with `import.meta.glob`, add them to Tailwind's scan). | L | True release-to-release compare of a component. | v3.8.0 Button beside the worktree Button. Q4. |

Order of value: 0, 1 and 2 give the owner the Button view for today's decision within about three
days. 3 and 4 give every component a page and a grid. 5 to 10 deepen it.

---

## 5. Questions for the owners

- **Q1. Specimen exemption.** A matrix shows the accent-filled Button many times on one screen.
  Confirm that a labelled specimen grid in the workbench is outside rule 5's count, while composed
  examples and do and don't panels obey it.
- **Q2. The local imitation.** Rebuild Login, Dashboard and Analytics from the registry (more work,
  they then show what ships), or keep them and rename their classes (less work)?
- **Q3. Tool.** Confirm staying in the Vite showcase rather than moving to Storybook 11.
- **Q4. Release compare.** Tokens only (free today), or component source too (step 10, about a week)?
- **Q5. Touch on a tablet.** Is a phone-width frame enough for touch sizes, or is an emulated touch
  tablet (768px or wider, coarse pointer) needed? The second depends on an emulation I could not
  confirm.

---

## 6. Could not verify, or not done

- Storybook 11: the official migration guide was not read; the test-runner claim comes from a
  secondary source.
- Histoire's React support: the official guide lists React, a secondary source calls it experimental.
- Polaris web components: whether the live page renders previews (the fetched text showed code only).
- Geist: whether examples have a preview and code toggle.
- The exact list of pseudo-classes Chromium accepts in `CSS.forcePseudoState`: the protocol does not
  list them; DevTools' own list is the evidence.
- Emulating `pointer: coarse` in Chromium from Playwright (`hasTouch`, `isMobile`, or the protocol's
  emulated media features): no primary source found. Needs a spike before Q5.
- `mix-blend-mode: difference` on stacked iframes: expected to work, not tested.
- Nothing was run: no dev server, no tests. The selector checks on `dist/tokens.css` and the proposal
  overlays were done by reading the files.

---

## Sources

- Storybook 11 announcement: https://storybook.js.org/blog/storybook-11/
- Storybook releases: https://github.com/storybookjs/storybook/releases
- Storybook 10.3: https://storybook.js.org/blog/storybook-10-3/
- Storybook essentials: https://storybook.js.org/docs/essentials
- Storybook Controls: https://storybook.js.org/docs/essentials/controls
- Storybook Autodocs: https://storybook.js.org/docs/writing-docs/autodocs
- Storybook accessibility testing: https://storybook.js.org/docs/writing-tests/accessibility-testing
- Storybook visual testing: https://storybook.js.org/docs/writing-tests/visual-testing
- Chromatic modes: https://www.chromatic.com/docs/modes/
- Pseudo-states addon page: https://storybook.js.org/addons/storybook-addon-pseudo-states
- Pseudo-states source: https://github.com/storybookjs/storybook/blob/next/code/addons/pseudo-states/src/constants.ts and https://github.com/storybookjs/storybook/blob/next/code/addons/pseudo-states/src/preview/rewriteStyleSheet.ts
- Swatchbook addon: https://storybook.js.org/addons/@unpunnyfuns/swatchbook-addon and https://unpunnyfuns.github.io/swatchbook/
- Storybook 10 to 11 migration (secondary): https://www.pkgpulse.com/guides/storybook-10-to-11-migration
- Ladle addons: https://ladle.dev/docs/addons
- Ladle width: https://ladle.dev/docs/width
- Histoire guide: https://histoire.dev/guide/
- Ladle and Histoire comparison (secondary): https://www.pkgpulse.com/guides/storybook-8-vs-ladle-vs-histoire-2026
- Primer Button: https://primer.style/product/components/button
- Primer Button guidelines: https://primer.style/product/components/button/guidelines
- Primer React contributor instructions: https://github.com/primer/react/blob/main/.github/copilot-instructions.md
- Primer React Button VRT: https://github.com/primer/react/blob/main/e2e/components/Button.test.ts
- Primer React VRT themes: https://github.com/primer/react/blob/main/e2e/test-helpers/themes.ts
- shadcn Button: https://ui.shadcn.com/docs/components/button
- shadcn create: https://ui.shadcn.com/docs/changelog/2025-12-shadcn-create
- Polaris React README (archived): https://github.com/Shopify/polaris
- Polaris web components Button: https://shopify.dev/docs/api/app-home/polaris-web-components/actions/button
- Geist Button: https://vercel.com/geist/button
- Radix Themes playground: https://www.radix-ui.com/themes/playground
- DevTools protocol, CSS domain: https://github.com/ChromeDevTools/devtools-protocol/blob/master/pdl/domains/CSS.pdl
- Chrome DevTools CSS reference (forcing states): https://developer.chrome.com/docs/devtools/css/reference
- Playwright CDPSession: https://playwright.dev/docs/api/class-cdpsession
- Playwright visual comparisons: https://playwright.dev/docs/test-snapshots
- Playwright `toHaveScreenshot` options: https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-have-screenshot-1
- Vitest visual regression: https://vitest.dev/guide/browser/visual-regression-testing
