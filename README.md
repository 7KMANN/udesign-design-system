# UDesign Design System

UDesign provides the semantic design foundation and source-owned React components used across UDesign products. The package supplies DTCG tokens and compiled CSS. Its shadcn-compatible registry supplies component source that each application owns after installation.

Do not source brand values from Icitte. It is a separate product line with its own identity.

**License:** proprietary, UDesign Productions only. See [LICENSE.md](LICENSE.md). Public visibility does not grant permission to use the work.

## What ships in 3.9.0

- A semantic token foundation for light and dark themes.
- Two profiles, `presentation` and `operations`, pinned once per document. They differ in structure: type scale shape, source of hierarchy, page shell, and figures. Controls keep the 44px touch floor on touch in both; on a desktop mouse a compact control and the operations toolbar go to 36px.
- Tone roles for neutral, info, success, warning, danger, progress, and brand states.
- Metric, chart, entity, interaction, surface, and responsive roles.
- A shadcn source registry with 22 base components, six application patterns, two page shells (`page-canvas`, `app-shell`), three motion primitives, and a `core` bundle.
- A plain-JS gallery, `dist/ud-gallery.js`, for pages without a build: the registry gallery's behaviour and skin.
- A responsive showcase that exercises the full theme and profile matrix.

This is not a bundled React runtime library. Registry components are copied into the consuming repository so the application can inspect, adapt, and test its own source while the shared semantic contract remains stable.

## Rules for contributors and agents

Before changing this repository:

1. Read [DESIGN.md](DESIGN.md).
2. Use semantic variables in component and application code. Primitive `--ud-*` variables belong only to token definitions and generated output.
3. Do not hardcode colors in components. If the semantic contract is missing a role, add the role here rather than bypassing it in a consumer.
4. Keep labels in sentence case. Do not use wide-tracked uppercase utility labels.
5. Do not hand-edit generated token CSS, version snapshots, `showcase/public/versions.js`, or registry JSON under `public/r/`.
6. Run the complete build, contract, component, registry type, showcase, and Playwright checks before release.
7. Verify light and dark themes in both the presentation and operations profiles, including the 375px preview.
8. Read [AGENTS.md](AGENTS.md) first. It carries the design rules and routes to [docs/TOOLING-PITFALLS.md](docs/TOOLING-PITFALLS.md) for script failures.
9. The system grows by scenario. A new scenario, token, variant or rule change is built first as a showcase page, shown to the owner in a browser in both themes and at 375px, and approved there; a written description is not approval. Only then record it in `docs/v2/DECISIONS.md` and release. Until then a product must not adopt it. Steps: [DESIGN.md](DESIGN.md) "Scenarios".

## Architecture

The system has three layers:

1. **Primitive tokens** store raw values. They are implementation details and use the `--ud-*` namespace in compiled CSS.
2. **Semantic tokens** describe intent, such as `--background`, `--tone-warning-surface`, `--data-3`, or `--interactive-focus`. Product code consumes this layer.
3. **Registry components** consume semantic roles and are copied into an application through shadcn. Applications can extend those components without changing the shared tokens.

The primitive layer can change while semantic meaning remains stable. A component that reaches through to a primitive defeats that contract.

## Install the tagged token package

Pin the Git dependency to a release tag. Do not install from a moving branch.

```json
{
  "dependencies": {
    "udesign-design-system": "github:7KMANN/udesign-design-system#v3.9.0"
  }
}
```

Import the combined stylesheet once near the application root:

```css
@import "udesign-design-system/dist/tokens.css";
```

Declare one profile and one theme on the document root:

```html
<html data-design="presentation" data-theme="light">
<html data-design="presentation" data-theme="dark">
<html data-design="operations" data-theme="light">
<html data-design="operations" data-theme="dark">
```

The profile is pinned once per document and never switched at runtime; [DESIGN.md](DESIGN.md) "Profiles" has the rule and how to choose. `brand` and `functional` were removed in v3 and select nothing; `udesign-check` flags them. If the attributes are absent, the stylesheet uses the presentation and light defaults. Set both attributes before first paint when possible to avoid a visible theme change during hydration.

`dist/tokens-functional.css` remains available for applications that only use the operations profile. The combined stylesheet is for everything else, including review and documentation surfaces that show both profiles side by side, which is the only case where a profile may switch.

## Static HTML, no build step

Both compiled stylesheets carry the component classes (source: `css/components.css`), so a
generated page gets real components from the one file it already links:

```html
<link rel="stylesheet" href="udesign-tokens.css">
<body class="ud-page-canvas">
  <section class="ud-page-section">
    <div class="ud-card"><a class="ud-btn ud-btn-secondary" href="item.html">View details</a></div>
  </section>
</body>
```

A consumer with no npm dependencies copies `dist/tokens.css` **byte-identically** and asserts the
copy matches, the pattern `udesignpages` already uses for canon (`tools/sync-canon.mjs`). Never
edit the copy: a hand-paraphrase is how a rule silently drops. The class list and naming rule are
at the top of the component block in the file; `npx udesign-check` audits the result.

A page that shows a product's photos also links Swiper 14.3.0's bundle and `dist/ud-gallery.js`,
the registry gallery's behaviour built for pages without React. Its skin is already in the tokens;
its markup and API are in the file's opening comment.

## Install registry components

Initialize shadcn in the consuming application and add the tagged namespace to `components.json`:

```json
{
  "registries": {
    "@udesign": "https://raw.githubusercontent.com/7KMANN/udesign-design-system/v3.9.0/public/r/{name}.json"
  }
}
```

Install the complete supported source set through the public `@udesign/core` item:

```bash
npx shadcn@latest add @udesign/core
```

Install a single item by replacing `core` with its registry name:

```bash
npx shadcn@latest add @udesign/button
```

An item that uses another one names it as `@udesign/<name>`: `button` uses `spinner`; `alert`, `status-badge` and `rolling-consistency-chip` use `badge`; `icon-button` uses `button`; `metric-card` uses `card`. shadcn takes that item from the release your namespace points at, the same release as the item you add, so the tag in `components.json` is the one place to change when you upgrade.

The direct tagged URL works without the namespace only for an item that uses no other one, `core` among them:

```bash
npx shadcn@latest add https://raw.githubusercontent.com/7KMANN/udesign-design-system/v3.9.0/public/r/core.json
```

Without the namespace, adding an item that uses another makes shadcn look `@udesign` up in its public directory of registries. Where the directory lists none, the install stops before it writes a file, with `Unknown registry "@udesign". Make sure it is defined in components.json` and the `registries` block to add: add the namespace above and run the command again. Where the directory lists one, shadcn writes that registry into `components.json` and takes the item's dependencies from it, whoever publishes it. So set the namespace yourself before you add an item: the tag you choose is then the release you get. The install test holds both cases against a stand-in for the directory.

Available base items:

`button`, `badge`, `alert`, `card`, `input`, `textarea`, `select`, `native-select`, `choice-group`, `checkbox`, `switch`, `slider`, `field`, `description-list`, `dialog`, `sheet`, `tooltip`, `tabs`, `table`, `spinner`, `skeleton`, and `pressable`.

Available patterns:

`icon-button`, `status-badge`, `metric-card`, `empty-state`, `responsive-collection`, and `gallery` (installed on its own: it adds swiper).

Page shells, one per profile:

`page-canvas` (`presentation`) and `app-shell` (`operations`).

The logo, in `core`:

- `lockup`: the UDesign logo, the brand tile and the outlined name drawn as one SVG that sizes by height.

Installed by name, not in `core`:

- `avatar`: a person's initial in a brand-toned circle, always beside their name, never alone.
- `task-check`: the tick of a task row in the task tool scenario (D-65), rendered only inside `data-scenario="task"`.
- `progress-ring`: a completion ring for a bounded set, with the figures written out, so the meaning never rests on colour or the arc alone.
- `rolling-consistency-chip`: a count over a trailing window, such as "4 of the last 7", in place of a streak.
- `moment`: a bounded reaction for a closed loop, for gamification only: inert without `data-game="on"`.

Every part that renders an element names itself with `data-slot="<item>-<part>"` (`dialog-content`, `table-head`, `select-item`), after shadcn's convention, so an overlay stylesheet can reach it; static markup is reached by its `ud-*` class. A part that renders another item keeps that item's slot: `IconButton` is `button`, `StatusBadge` and `RollingConsistencyChip` are `badge`, and `MetricCard` is `card` with `data-tone`. A trigger or close used with `asChild` passes its slot to the child, so a `Button` inside `DialogTrigger asChild` is `dialog-trigger`. The slot is written before the caller's props, so a caller can set its own. `DialogContent`, `SheetContent`, `TooltipContent` and `SelectContent` take a `container` element to draw into in place of `<body>`.

Generated JSON under `public/r/` is release output. Edit the registry source and rebuild instead of patching generated JSON.

## Semantic consumption

Use the role that matches the content. Do not choose a token because its current color looks convenient.

```css
.notice {
  color: var(--tone-info-foreground);
  background: var(--tone-info-surface);
  border-color: var(--tone-info-border);
}

.notice:focus-visible {
  outline: 2px solid var(--interactive-focus);
  outline-offset: 2px;
}
```

Tone families use the same shape:

```text
--tone-{neutral|info|success|warning|danger|progress|brand}-foreground
--tone-{neutral|info|success|warning|danger|progress|brand}-surface
--tone-{neutral|info|success|warning|danger|progress|brand}-border
--tone-{neutral|info|success|warning|danger|progress|brand}-solid
--tone-{neutral|info|success|warning|danger|progress|brand}-solid-foreground
```

Use surface roles for elevation and workspace context:

- `--surface-raised` and `--surface-raised-foreground`
- `--surface-sunken` and `--surface-sunken-foreground`
- `--surface-overlay` and `--surface-overlay-foreground`
- `--surface-console` and `--surface-console-foreground`
- `--backdrop` for modal and sheet scrims

Use interaction roles for state rather than opacity-only feedback:

- `--interactive-hover`
- `--interactive-pressed`
- `--interactive-selected`, `--interactive-selected-foreground`, and `--interactive-selected-border`
- `--interactive-focus`
- `--interactive-disabled` and `--interactive-disabled-foreground`

## Metrics, charts, and entities

Metrics distinguish direction from status:

- Positive metrics use `--metric-positive-*`.
- Negative metrics use `--metric-negative-*`.
- Neutral metrics use `--metric-neutral-*`.

Each family supplies `foreground`, `surface`, and `border` roles.

Charts use `--data-1` through `--data-8`, plus `--data-muted`, `--data-grid`, `--data-axis`, `--data-tooltip`, and `--data-tooltip-foreground`. Always pair chart color with labels, values, patterns, or direct annotations. Color alone must not carry meaning.

Entity families use `--entity-1-*` through `--entity-4-*`, with `foreground`, `surface`, `border`, and `solid` roles. Assign an entity family consistently within a product. Do not assume an entity number has the same business meaning in every application.

## Responsive and mobile contract

Registry controls and patterns use the shared responsive variables:

- `--touch-target-min`
- `--control-height`
- `--control-height-compact`
- `--content-gutter-mobile`
- `--dialog-inline-size-mobile`
- `--dialog-block-size-max`
- `--safe-area-bottom`

Interactive targets must be at least `--touch-target-min`. On narrow screens, collections should switch from dense tables to cards or provide deliberate horizontal scrolling with useful sticky context. Dialogs must respect the mobile inline and block-size roles. Bottom actions must include the safe-area inset.

## Token hooks

A hook is a size a component reads, so a profile, a proposal overlay or a region of a screen can change it without editing the component. Each default reproduces today's look, and each reader writes that default after the comma (`var(--row-height, var(--touch-target-min))`), so a page whose tokens predate a hook looks the same. Set a hook on a region, never on one element inside a component. The source is the `hook` group of `tokens/udesign.tokens.json`; `scripts/test-registry.mjs` fails when a hook has no reader.

| Hook | Default | Read by |
|---|---|---|
| `--sidebar-width`, `--sidebar-border-width`, `--toolbar-height`, `--toolbar-padding-x`, `--shell-inset`, `--shell-radius`, `--shell-panel` | 14rem, 1px, `--control-height`, 1rem, 0, 0, transparent | AppShell, `ud-app-shell-*` |
| `--row-height`, `--table-head-height`, `--cell-padding-x`, `--cell-padding-y` | `--touch-target-min`, `--row-height`, 1rem, `--surface-padding` | Table, `ud-table` |
| `--control-padding-x`, `--control-padding-x-compact` | 1rem, 0.75rem | Button, `ud-btn` |
| `--field-padding-x`, `--field-padding-y` | 0.75rem, 0.5rem | Input, Textarea, Select, NativeSelect, `ud-input` |
| `--text-sm`, `--text-sm-leading`, `--text-xs`, `--text-xs-leading` | 0.875rem, 1.25rem, 0.75rem, 1rem | small text in most parts; the `xs` pair in Badge, `ud-badge` |
| `--border-width` | 1px | the hairlines of Card, Alert, Dialog, Sheet and Table, `ud-card`, `ud-table` |
| `--focus-ring-width`, `--focus-ring-offset` | 2px, 2px | every focus ring |
| `--nav-item-height`, `--content-max`, `--peek-width` | `--control-height`, none, 20rem | screens only, until their parts arrive (NavItem in wave 1, the record page and Peek in wave 4) |

- `--border-width` thins surface hairlines only. A control's boundary (a field, a checkbox, a choice, a switch) keeps a literal 1px, so no token can take it away.
- A focus ring drawn inside its control (a field, the table's scroll region) reads the width only.
- A hook whose default is another variable resolves where it is declared. `--table-head-height` follows the profile's `--row-height`, but a region that sets its own `--row-height` sets `--table-head-height` too if its header should follow.

## Tailwind compatibility

The semantic CSS works without Tailwind. Registry source is compatible with Tailwind 3 and Tailwind 4 because state and color decisions resolve through CSS variables instead of framework palette names.

For Tailwind 4, map only semantic roles:

```css
@import "tailwindcss";
@import "udesign-design-system/dist/tokens.css";

@theme {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-primary: var(--primary);
  --color-border: var(--border-color);
  --color-focus: var(--interactive-focus);
}
```

Do not expose primitives through Tailwind theme aliases.

## Compatibility target

- React 18 and React 19 source projects.
- Next.js 15 and 16 App Router projects.
- Vite React projects.
- Tailwind CSS 3.4 and 4.x.
- Modern evergreen browsers with CSS custom properties and container-query support.

Interactive registry components include their required client boundary. The token package itself is plain CSS and is safe to import from server-rendered applications.

The release pipeline compiles the source against React 18 and Tailwind 3, performs a shadcn 3.5 namespaced clean install, adds `alert`, `icon-button` and `metric-card` over it and checks that every file is still this release's, and runs browser checks in Chromium. React 19, Tailwind 4, and framework-specific applications remain supported source targets and should run their own production build after installation.

## Source of truth and generated files

- `tokens/udesign.tokens.json` defines shared primitives and semantic roles.
- `tokens/functional.tokens.json` defines operations-profile overrides.
- `registry.json` defines the shadcn manifest and `registry/new-york/ui/` contains the component and pattern source.
- `DESIGN.md` defines usage rules and accessibility expectations.
- `dist/`, `history/`, `public/r/`, and `showcase/public/versions.js` are generated or release-managed output.

## Build and verify

```bash
npm install
npm run build
node scripts/lint-design.mjs
npm run build:registry
npm test
npm run typecheck:registry
npm run build-showcase
npm run test:e2e
```

`npm run test:e2e` builds the showcase once and serves the build on 127.0.0.1:4173 (`npm run serve:e2e`, `scripts/e2e-server.mjs`), with `dist/`, `history/` and `proposals/` copied when the run starts. Edits made during a run reach the next run. Set `E2E_PORT` to run on another port.

Run `npm run dev` for visual review. Check every design and theme combination at desktop, tablet, and 375px mobile widths. Keyboard through all controls and confirm that focus remains visible.

## Versioning and release

Use semantic versioning:

- Patch: fixes that preserve existing semantic meaning and component APIs.
- Minor: additive tokens, components, variants, or compatible behavior.
- Major: removed or renamed roles, changed meaning, or breaking component APIs.

Release URLs and Git dependencies must use the same tag as `package.json`, `CHANGELOG.md`, history snapshots, and registry output. The release command prepares artifacts but does not replace the required commit, tag, and push checks.

```bash
npm run release -- <patch|minor|major> "what changed and why"
git tag vX.Y.Z
git push origin master --tags
```

## Showcase

The Vite showcase demonstrates tokens and registry patterns across light and dark themes, both profiles, and responsive widths. It is a review surface, not a substitute for automated interaction, accessibility, and visual regression tests. It is also where a proposed scenario, token or variant is shown for the owner's visual approval before it is recorded or released.

Run `npm run dev` and open the address it prints. The toolbar sets the profile, theme, page,
viewport and view; the row above the preview sets what it is drawn with:

- **Tokens:** the current worktree (`dist/tokens.css`) or a release snapshot (`history/<version>/tokens.css`).
- **Proposal:** a candidate overlay from `proposals/index.json`, the recommended one first. It adds
  `proposals/<slug>/tokens.css` as a second stylesheet right after the tokens, so it lays over the
  worktree or any release, and its pitch shows above the preview. A proposal whose stylesheet is not
  written yet changes nothing and says so.
- **View:** *Inline* narrows a box inside the window, so the window's media queries still apply.
  *Frame* shows the page in an iframe at the viewport's true width (1200, 768 or 375px), so a 375px
  check sees a phone's media queries. *Compare* shows the same page in 2 or 3 such frames side by
  side, each with its own Tokens and Proposal; it opens on the worktree beside the recommended
  proposal. Frames wider than their column are scaled down, and all share one height.
- **Shortcuts:** `t` theme, `p` profile, `c` compare, `[` and `]` the previous or next proposal (in
  compare, the last frame's). They do nothing while focus is in a field.

The address holds the whole view (`?page=ops-queue&design=operations&theme=dark&viewport=mobile&tokens=current&proposal=<slug>`,
plus `frame=1` or `compare=1&frames=current:none,current:<slug>`), so a link reopens it exactly.
`?embed=1` renders the preview alone; the frames use it. `npm run build-showcase` does not copy
`dist/`, `history/` or `proposals/`: the built page links them as `../dist/`, `../history/` and
`../proposals/`, so serve the repository root and open `/dist-showcase/`.

**Component workbench** (ECH-527, `docs/research/2026-12-components/workbench.md`): `?component=<name>`
opens one registry component's page in the preview, with a rail of components and pages. The Button
page shows every variant, size and state at once, with the static `ud-btn` twin under each row and
n/a with a reason where a state does not apply. Its address keys: `quadrants=1` (all four profile and
theme pairs side by side), `surface=card|muted|sunken`, `density=compact|default|comfortable|floor`,
`measure=1` (each control's width and height) and `size=<size>`. Hover, pressed and focus visible are
forced by `showcase/src/workbench/force-states.ts`, which copies those rules onto attributes, including
the tokens' and the proposal's. A new page is one file, `showcase/src/workbench/specs/<name>.tsx`;
the format is at the top of `showcase/src/workbench/index.ts`. The showcase's own imitation classes
are `showcase-card`, `showcase-badge` and `showcase-button`, so the shipped `ud-*` classes render as
they ship, and every showcase document loads Geist, Montserrat and JetBrains Mono from local files.
