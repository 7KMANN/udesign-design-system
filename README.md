# UDesign Design System

UDesign provides the semantic design foundation and source-owned React components used across UDesign products. The package supplies DTCG tokens and compiled CSS. Its shadcn-compatible registry supplies component source that each application owns after installation.

Do not source brand values from Icitte. It is a separate product line with its own identity.

**License:** proprietary, UDesign Productions only. See [LICENSE.md](LICENSE.md). Public visibility does not grant permission to use the work.

## What ships in 5.1.0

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
    "udesign-design-system": "github:7KMANN/udesign-design-system#v5.1.0"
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

Wave 1 (v4.0.0) adds the twins of `Alert` and `Skeleton` (`ud-alert` with its seven tone classes,
`ud-alert-title` and `ud-alert-description`; `ud-skeleton`) and five patterns a generated page
needs before their React twins (wave 3 brings `Search`, `Progress` and `Pagination`; `Steps` and
`Disclosure` move to wave 4, Δ-155, proposed): `ud-search` (a `role="search"` form around one
`ud-input`), `ud-progress` (a `role="progressbar"` with its value in words), `ud-steps` (an ordered
list, the current step `aria-current="step"`), `ud-pagination` (a `<nav>` of page links, the current
one `aria-current="page"`; with `ud-pagination-page`, one line under 768px, "Précédent", "Page 5 sur
12", "Suivant", Δ-145) and `ud-disclosure` (a `<details>` and its `<summary>`). Each class's
markup is in its comment in `css/components.css`, and `examples/static-catalog.html` uses them all
but the skeleton, which a page with nothing loading has no use for (D-74, proposed).

A page that shows a product's photos also links Swiper 14.3.0's bundle and `dist/ud-gallery.js`,
the registry gallery's behaviour built for pages without React. Its skin is already in the tokens;
its markup and API are in the file's opening comment.

Wave 2 (v4.1.0, unreleased) adds static batch 2 and one script for the parts that need one,
`dist/ud-static.js` (D-83, proposed). Link it once, `defer`, after the tokens:

```html
<script src="ud-static.js" defer></script>
<button class="ud-btn ud-btn-ghost" type="button" data-ud-open="guide">Guide des tailles</button>
<dialog class="ud-dialog" id="guide" aria-labelledby="guide-title">...</dialog>
<div class="ud-toast-region" role="status" aria-label="Notifications"></div>
```

`npm run build` writes it twice from the same sources: `dist/ud-static.js`, readable, whose opening
comment documents the parts and the API, and `dist/ud-static.min.js`, the same code minified (about
27 KB, 9 KB gzip, against 60 KB and 16 KB), with its source map `dist/ud-static.min.js.map` beside
it. Both give the same `window.udStatic` (`tests/static-build.test.mjs` holds them to it). Link one,
never both: `<script src="ud-static.min.js" defer></script>`. A page that copies the minified file
copies its map with it, so the browser's tools show the sources.

- `ud-dialog` and `ud-sheet` on a native `<dialog>` (`data-size` sm, md, lg; `data-side` right,
  left, bottom), opened by `data-ud-open="its id"`, closed by Escape, the backdrop or
  `data-ud-close`; a confirm is a `role="alertdialog"` form whose confirm sends an `ud-confirm`
  event: `event.detail.waitUntil(promise)` holds it open while the action runs, and a refusal
  keeps it open with its message. `udStatic.open(id)` and `udStatic.close(id)` work from a script.
- `ud-toast`: `udStatic.toast(title, {tone, description})` and
  `udStatic.toast.undo(title, onUndo, { reason })`, with the 8s window and Ctrl or Cmd+Z after it
  closed; `reason(error)` says why a failed undo failed (v5.1.0, `PROPOSED Δ-279`).
- `ud-choice-group` (button, swatch and rows), `ud-product-tile`, `ud-copy` and `ud-checkbox`.
- `ud-alert-dismiss`, the last child of a `ud-alert`: named "Fermer" or "Close" when it has no
  name, it sends a cancelable `ud-dismiss` event on the alert, then hides it and moves the focus to
  the next control.
- `ud-filter-bar`, a filter row with no React (v5.1.0, `PROPOSED Δ-282`): `ud-filter-chip`s whose
  operator and value are native selects, one value a chip (a single field says "is" as text; operators are English in every language), then
  `ud-filter-add`, "+ Filtre" as a native select in the ghost button's look. A choice or Enter there
  sends a bubbling `ud-filter-add` event `{ field }` from the row, never the arrow keys on the closed
  select; a chip's remove sends a cancelable `ud-filter-remove` `{ field }`, then takes the chip
  away. The page applies the filters itself. The words are `FilterBar`'s (`FILTER_BAR_WORDS`).
- `ud-code-block` and `ud-code`, code shown exactly as written (v5.1.0, `PROPOSED Δ-283`; see
  `code-block` below), and `ud-metric-card` on `ud-card`, `MetricCard`'s figure, change, arrow and
  hidden direction word (v5.1.0, `PROPOSED Δ-284`): markup only, written by
  `udStatic.markup.codeBlock` and `udStatic.markup.metricCard`. `ud-metric-group` holds several
  metric cards in one surface parted by 1px lines (v5.2.0, `PROPOSED Δ-306`), written by
  `udStatic.markup.metricGroup`.
- `udStatic.mount(root)` mounts markup added after the page loaded; `udStatic.markup` writes each
  part's markup.

The markup of each class is in its comment in `css/components.css`, and
`examples/static-catalog.html` uses them all but the alert's forms, which the workbench alert page
shows (`?component=alert`). A Python generator copies `dist/py/udstatic/` beside
it and writes the same markup, byte for byte the script's (`swatch_picker`, `choice_group`,
`product_tile`, `dialog`, `sheet`, `confirm`, `toast_region`, `copy_button`, `checkbox`, `kbd`,
`filter_bar`, `filter_chip`, `filter_add`, `code_block`, `metric_card`, `metric_group`),
every text through `html.escape`, with the standard library only. `dist/ud-gallery.js` stays a
separate file.

## Install registry components

Initialize shadcn in the consuming application and add the tagged namespace to `components.json`:

```json
{
  "registries": {
    "@udesign": "https://raw.githubusercontent.com/7KMANN/udesign-design-system/v5.1.0/public/r/{name}.json"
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

An item that uses another one names it as `@udesign/<name>`: `button` uses `spinner`; `alert` uses `badge` and `button`; `status-badge` and `rolling-consistency-chip` use `badge`; `icon-button` uses `button` and `tooltip`; `metric-card` uses `card`. shadcn takes that item from the release your namespace points at, the same release as the item you add, so the tag in `components.json` is the one place to change when you upgrade.

The direct tagged URL works without the namespace only for an item that uses no other one, `core` among them:

```bash
npx shadcn@latest add https://raw.githubusercontent.com/7KMANN/udesign-design-system/v5.1.0/public/r/core.json
```

Without the namespace, adding an item that uses another makes shadcn look `@udesign` up in its public directory of registries. Where the directory lists none, the install stops before it writes a file, with `Unknown registry "@udesign". Make sure it is defined in components.json` and the `registries` block to add: add the namespace above and run the command again. Where the directory lists one, shadcn writes that registry into `components.json` and takes the item's dependencies from it, whoever publishes it. So set the namespace yourself before you add an item: the tag you choose is then the release you get. The install test holds both cases against a stand-in for the directory.

Available base items:

`button`, `badge`, `alert`, `card`, `input`, `textarea`, `select`, `native-select`, `choice-group`, `checkbox`, `switch`, `slider`, `field`, `description-list`, `dialog`, `sheet`, `tooltip`, `tabs`, `table`, `spinner`, `skeleton`, and `pressable`.

`choice-group` installs `choice-group-core.ts` beside it, the columns and keys `dist/ud-static.js` runs too. A rows choice may carry `description`, a second line under its label (static `ud-choice-description`; a static rows group with descriptions takes an `id` or a `name`) (v5.1.0, `PROPOSED Δ-271`).

Available patterns:

`icon-button`, `status-badge`, `metric-card`, `metric-group`, `empty-state`, `responsive-collection`, and `gallery` (installed on its own: it adds swiper).

`metric-group` (v5.2.0, `PROPOSED Δ-306`): `MetricGroup`, several figures read together in one surface,
parted by 1px lines. Two or more figures side by side are a `MetricGroup` of `MetricCard`s; a lone
figure may be a `MetricCard`. Inside a card a `MetricCard` or a group is a flat figure, with no edge
of its own. Its look is `ud-metric-group` in the token stylesheet, so a page that uses it links
`dist/tokens.css`.

In v4.1.0 (unreleased) two of them grow:

- `alert`: `icon` draws the tone's fixed icon (Badge B's); `AlertActions` holds one or two compact secondary or ghost Buttons; `onDismiss` adds a ghost close named "Fermer" or "Close" after the nearest `lang` (`dismissLabel` wins), and the focus moves to the next control when the alert goes; `flush` runs it edge to edge, square. Static twins: `ud-alert-icon`, `ud-alert-actions`, `ud-alert-dismiss` (its script is in `dist/ud-static.js`) and `ud-alert-flush`.
- `icon-button`: its `label` shows in a Tooltip on hover (after 400ms) and on keyboard focus, never on touch or while disabled; `shortcut="mod+s"` adds the keys; `tooltip={false}` gives the bare button. It installs `tooltip`.

In forced colours (a Windows contrast theme) the selected tab, a pressed toggle Button, the current NavItem and their `ud-*` twins fill with `Highlight` (Δ-118, proposed).

Page shells, one per profile:

`page-canvas` (`presentation`) and `app-shell` (`operations`).

Operations navigation and the Appearance setting, in `core`:

- `nav-item`: `NavItem`, one page in the sidebar or its phone sheet (`current` marks it with `aria-current="page"`, `count` adds a Counter, `render` takes your router's link: `render={<Link href="/jobs" />}`; `countLoading` holds the count's room with a hidden placeholder a figure's size while it loads, and `countProps`, a `data-testid` or a class, reach the Counter and the placeholder, v5.1.0, `PROPOSED Δ-275`), and `NavGroup`, a titled group whose heading folds it away.
- `counter`: a count beside a label, a plain muted figure with no box; nothing shows at 0.
- `use-appearance`: the `useAppearance` hook, `appearanceScript` and `<AppearanceScript />`, theme and density for the whole app (see "Appearance" below). It installs at `components/ui/use-appearance.ts` and `components/ui/appearance-script.tsx`; the second has no "use client", so a server layout imports it (v5.1.0, `PROPOSED Δ-274`).
- `use-overlay`: the overlay foundation (v4.1.0, unreleased): `Dialog`, `Sheet`, `Select`, `Tooltip` and every Base UI overlay read it. A Base UI popup opened in an open dialog or sheet portals into it, positions `fixed` and takes the first Escape; every overlay copies the `data-scenario` and `data-density` of the region it was opened from. No Base UI import. It installs at `components/ui/use-overlay.tsx` (DESIGN.md "Overlays").

Overlays on Base UI, in `core` from v5.0.0 (in v4 each was installed by name, since it added `@base-ui/react` ~1.9.0; D-109, Δ-240):

- `popover`: a box anchored to its trigger for content that is not a list (a short form, a preview). Compose with `render`, not `asChild`: `<PopoverTrigger render={<Button variant="secondary" />}>`.
- `menu`: a list of actions opened from a button, with groups, checkbox and radio items, submenus and a destructive item last. Modal; below 768px it opens on the bottom edge. `<MenuTrigger render={<Button variant="ghost" size="icon" aria-label="Plus d'actions" />}>`. An item that opens a page is `MenuLinkItem`, through the router's link (`<MenuLinkItem render={<Link href="/jobs/42" />}>Ouvrir la fiche</MenuLinkItem>`); it closes the menu when followed (v5.1.0, `PROPOSED Δ-272`).
- `context-menu`: the menu of a row or a card, opened by a right click, Shift+F10, the menu key or a long press. Its items are `menu`'s, so it installs `menu` too.
- `combobox`: a field for a form that types to find its value; `ComboboxInput` renders the registry `Input`.
- `picker`: a value picked from a list with the search inside the popup (`trigger="chip"`, `"ghost"` or `"field"`, one or several choices, an optional create row). It applies at once: return a promise from `onValueChange` and a refusal puts the value back. An option may carry `description`, a quiet second line that describes it (the row grows to 48), and `detail`, quiet figures at its end read in its name (v5.1.0, `PROPOSED Δ-271`). It installs `combobox` too.
- `drawer`: a bottom sheet for a phone task with a few fields: a swipe down closes it, it can rest at snap points, and a focused field stays above the keyboard. `<DrawerTrigger render={<Button variant="secondary" />}>`; `DrawerClose` is an outline Button. A Menu, a Picker, a Select or a Tooltip inside it works as it does elsewhere: it portals to `<body>` as the drawer's child, and the drawer has no transform to clip it.

Lists, in v4.2.0 (unreleased):

- `list-row` (in `core`): `ListRows`, `ListRow`, `ListRowGroup`, `ListRowMeta`, `ListRowCheck` and `ListRowsSelectAll`, a list someone works through. The title is the one press, stretched over the row (a button with `onOpen`, or a link with `href`); the check, the `controls` (ghost Pickers) and the `actions` sit on top and work in place. The list is one Tab stop; J and K move a highlight apart from the ticks; X ticks, Shift ranges, Escape closes the page's peek (`onEscape`) then clears the ticks. Its look is `ud-list-row` in `dist/tokens.css`, the static twin, so the stylesheet of the same release must load (DESIGN.md "Lists and rows"). `ListRowsSelectAll` is a visible "Tout sélectionner" beside the selection's count, shown once a row is ticked. A row with neither `href` nor `onOpen` is static: its title is text in the Tab order, and its controls work in place. `linkAs={Link}` takes the router's link for an `href` title (ban 17). `unselectable="Non payée"` disables a row's check and says why; leave its id out of `useSelection`'s ids. On a phone, rows of two lines take the row divider above them (D-118). (v5.1.0, `PROPOSED Δ-261` to `Δ-264`, `D-118`)
- `use-selection` (in `core`): `useSelection({ ids, total })`, the ticks, the anchor, the range and "Select all 312"; a bulk action receives `selection.action`, `{ mode: "some", ids }` or `{ mode: "all", except }`. It installs `selection-core.ts`, which has no React.
- `use-shortcut` (in `core`): `useShortcut("j", handler, { target, enabled })`, the one way a component binds a key, with the guards (never while typing, in a dialog or a menu, or with single keys off). It installs `undo-core.ts` for its field guard, so `undo-core.ts` is in `core` from v4.2.0.
- `bulk-bar` (in `core` from v5.0.0; in v4 its Menu and Pickers kept it out): the actions for the ticked rows, `placement="float"` at the foot of a list or `"bar"` in a table's view bar. Actions apply at once with `toast.undo`; give a delete `destructive: true` and confirm it with `ConfirmDialog`.
- `search` (in `core`): `<Search label="Chercher un travail" value={q} onValueChange={setQ} />`, the React twin of `ud-search`: a `role="search"` form around an Input of type search, a clear button ("Effacer la recherche" or "Clear search", after `<html lang>`) while it holds text, Escape empties it. Every keystroke applies; Enter calls `onSubmit` and never reloads.
- `link-tabs` (in `core`): `LinkTabs` and `LinkTab`, the sections of a page as links in the underline look (`<LinkTab href="?tab=files" current>`, `render` takes your router's link). `TabsList variant="underline"` (in `tabs`) is the same look for tabs that switch panels in place, and the default since v5.2.0; `track` is deprecated and goes in v6.0.0.
- `filter-bar` (in `core` from v5.0.0; in v4 its Menu, Picker and Drawer kept it out): a list's filters as chips that exist only while set. `useFilterBar({ fields, value, onValueChange })`, then `<AddFilter bar={bar} />` and `<FilterDrawer bar={bar} />` in the toolbar and `<FilterBar bar={bar} count={rows.length} />` above the list. It installs `view-state.ts`, no React, which reads and writes the list's own params in the address and keeps every other one; see "The view state in the address" below. `FilterBarField` takes `single: true` for a field the server reads with one value and no "is not": its chip says "is" as text (operators are English in every language: "is", "is not") and its Picker takes one value, and `readViewState({ fields })` reads its address as one value and "is" (v5.1.0, `PROPOSED Δ-281`).

The view state in the address (v4.2.0, unreleased): `createAddressState(address, { fields, params })` reads and writes `status=hold,production`, `status=!done`, `q`, `sort=-due`, `group`, `cols`, `view` and the page number (`params: { page: "pg" }` when your router owns `page`), keeps every other param, replaces the history entry for a filter, the search, the sort or a display change, and pushes one for a view switch. `useViewAddress(store)` gives the state and its writer. A page without a router passes `browserAddress()`; a Next.js App Router page passes an adapter over its router:

```tsx
"use client"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useMemo, useRef } from "react"
import { createAddressState, type AddressAdapter, type ViewStateConfig } from "@/components/ui/view-state"

export function useNextAddressState(config: ViewStateConfig) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const listeners = useRef(new Set<() => void>())
  const current = useRef(params.toString())
  if (current.current !== params.toString()) {
    current.current = params.toString()
    queueMicrotask(() => listeners.current.forEach((listener) => listener()))
  }
  const address = useMemo<AddressAdapter>(
    () => ({
      read: () => new URLSearchParams(current.current),
      write: (next, mode) => {
        const query = next.toString()
        // Read back at once: the router applies the new address a render later, and a search field
        // would lose its keystrokes in between.
        current.current = query
        const url = query ? `${pathname}?${query}` : pathname
        if (mode === "push") router.push(url, { scroll: false })
        else router.replace(url, { scroll: false })
      },
      subscribe: (listener) => {
        listeners.current.add(listener)
        return () => listeners.current.delete(listener)
      },
    }),
    [pathname, router],
  )
  return useMemo(() => createAddressState(address, config), [address, config])
}
```

Pass a `config` that keeps its identity (a module constant), so the store is made once.

Tables, in v4.2.0 (unreleased):

- `data-table` (not in `core`: it adds `@tanstack/react-table` ~9.3.1 and `@tanstack/react-virtual` ~3.14.34, and `@base-ui/react` ~1.9.0 through its menus): `DataTable`, a table of records on TanStack Table 9. Build the columns with `dataTableColumns<Job>()`, the typed helper; `meta` gives `label`, `numeric`, `sticky: "start"` (with a `width`), `hideable`, `width`, `aggregate: "sum" | "count"`, `groupLabel` and `groupOrder`. One column sorts; `columnVisibility` hides columns; `grouping` is one column, its headings carrying the fold, the count and the sums. `selection` (`useSelection`) draws the check column. A row opens from its title cell (`rowTitle` with `rowHref` and `linkAs`, or `onOpen`); `rowActions(row)` fills the trailing "•••" and the row's context menu. `loading`, `empty={{ cause }}`, `page`/`pageCount`/`onPageChange` or `onLoadMore`, and `mobile` (a `ListRow` per row under 768px, 25 a page). Past `virtualizeAt` (1,000) rows on a mouse from 768px only the rows in view render: give the table a height (DESIGN.md "Data tables" lists the limits). `currentRow`, a `getRowId` id or null, marks the row its Peek shows, as ListRow's `current`: its title is `aria-current`, the row keeps the hover tone, forced colours draw a Highlight frame, and its ListRow gets `current` in the phone list (v5.1.0, `PROPOSED Δ-268`).
- `pagination` (in `core`): `<Pagination page={5} pageCount={12} onPageChange={setPage} />`, or `href={(page) => `?page=${page}`}` for links. The numbers with gaps from 768px, one line under it ("Précédent", "Page 5 sur 12", "Suivant", after the nearest `lang`). It writes the `ud-pagination` markup, so the stylesheet of the same release must load.
- `table` gains `sticky="start"` and `stickyOffset` on `TableHead` and `TableCell` with `stickyColumns` on `Table`, and its sticky parts take the fill of the surface under the table (`--table-fill` on an ancestor wins). `responsive-collection` gains `mount="one"`, which mounts only the layout that fits after hydration.

Views and toggles, in v4.2.0 (unreleased):

- `toggle-group` (in `core` from v5.0.0): `ToggleGroup` and `ToggleGroupItem`, several choices each on or off (`value` is a list). Static twin: `ud-toggle-group`, native checkboxes in `<label class="ud-toggle">`, no script. One choice of a few in a toolbar is `<ChoiceGroup variant="segmented">` (static `ud-choice-group data-variant="segmented"`).
- `use-view-state` (in `core` from v5.0.0; it reads the Toaster): `useViewState({ store, builtIn, fields, defaults })`, a list's saved views with the working state in the address. It installs `saved-views-core.ts`, which has no React (the saved view types, `createLocalViewStore` and the snapshot rule), and `view-state.ts`, the filter bar's filter model and address, which it builds on.
- `saved-views` (in `core` from v5.0.0): `ViewTabs`, the views as link tabs with the unsaved dot, "Save view", the view menu and "+".
- `display-options` (in `core` from v5.0.0): `DisplayOptions`, the "Display" button (Shift+V) with group, sort, the page's switches and the visible properties; `inline` for the Filters drawer (`FilterDrawer`'s children) or a sheet under 768px.

The views are stored by the product, behind `ViewStore`. `createLocalViewStore` keeps them in the browser, for a product with no server; a product with one implements the four calls:

```tsx
import { useViewState } from "@/components/ui/use-view-state"
import { ViewTabs } from "@/components/ui/saved-views"
import { DisplayOptions } from "@/components/ui/display-options"
import type { SavedView, ViewStore } from "@/components/ui/saved-views-core"

const builtIn: SavedView[] = [
  { id: "all", name: "Toutes les commandes", scope: "built-in", state: { filters: [] } },
  { id: "mine", name: "Les miennes", scope: "built-in", state: { filters: [{ field: "owner", op: "is", values: [me] }] } },
]

// The person's views as rows of the product's own table.
const store: ViewStore = {
  list: () => api.get("/views?list=orders"),
  save: (view) => api.put(`/views/${view.id}`, view), // resolves with the view as saved
  remove: (id) => api.delete(`/views/${id}`),
  canSaveShared: user.isOwner,
  getDefault: () => api.get("/views/default?list=orders"),
  setDefault: (id) => api.put("/views/default?list=orders", { id }),
}

function Orders() {
  const views = useViewState({ store, builtIn, fields: [{ id: "status" }, { id: "owner" }], defaults: { sort: { id: "due", desc: false } } })
  const rows = orders.filter((order) => matches(order, views.state.filters)) // views.state: filters, q, sort, group, columns, options
  return (
    <>
      <div className="flex items-center gap-2">
        <ViewTabs views={views} className="min-w-0 flex-1" />
        <DisplayOptions views={views} groupBy={[{ value: "status", label: "Statut" }]} sortBy={[{ value: "due", label: "Échéance" }]} />
      </div>
      {/* the list or the table, from rows and views.state */}
    </>
  )
}
```

The command menu and feedback, in v4.2.0 (unreleased):

- `command-menu` (in `core` from v5.0.0; in v4 Base UI Autocomplete kept it out): `CommandMenuProvider`, mounted once at the root, opens on Ctrl or Cmd+K from any screen and any field. Screens add their commands with `useCommands(items, deps)` and what is in front of the person with `useCommandContext({ label: "J-2418", items })`; `useCommandMenu().open` opens it from a button (`onClick={menu.open}`; the focus goes back to that button on close). An item is `{ id, label, group, keywords, icon, href, run, children, shortcut, disabled }`: `href` goes through your `navigate`, `run` runs after the menu closes (so its toast lands on the page), `children` opens a sub-list. Recent (the last 5 run) is kept in `localStorage`, or pass a `recentStore`; `sources` search the server 150ms after the last key. It installs `command-core.ts`, the filter, the order and Recent with no React, beside it. One owner of Ctrl+K per app. An item in another language than the menu's takes `lang` ("en"), set on its label and description (v5.1.0, `PROPOSED Δ-273`).
- `progress` (in `core`): `<Progress value={18} max={24} label="Tailles reçues" valueText="18 tailles reçues sur 24" />`; without `value` it is indeterminate. It writes the `ud-progress` markup. It replaces `components/ui/progress.tsx`: a stock shadcn file's `value` keeps working (the Radix Progress import goes), and a customised file loses its extra props, such as an `indicatorClassName`, and its own height.
- `empty-state` gains `cause`: `"no-results"` (with `onClear`, the secondary "Effacer les filtres"), `"nothing-yet"` (with your create `action`) and `"error"` (with `onRetry`, the secondary "Réessayer"). Each brings its icon and its title; at most one action shows. In operations it has no box. It writes the `ud-empty-state` markup, so the stylesheet of the same release must load.

```tsx
import { CommandMenuProvider, useCommandContext, useCommands } from "@/components/ui/command-menu"

<CommandMenuProvider navigate={(href) => router.push(href)}>{children}</CommandMenuProvider>

// In a screen: Go to and Create, and the actions for the highlighted or ticked rows.
useCommands([{ id: "orders", label: "Commandes", group: "goto", href: "/orders" }])
useCommandContext(selected.length ? { label: `${selected.length} commandes`, items: bulkActions } : null, [selected])
```

Dates, in v4.3.0 (unreleased), both in `core`, both with `date-core.ts` (days, times, zones and their words, no React and no library):

- `due-date`: `<DueDate value="2026-12-19" />` in a row, `form="full"` in a peek or a record, `done` once the work is finished. The value is a plain day, `"YYYY-MM-DD"`, read against today in the page's zone; pass `today="2026-12-11"` when the page renders on a server. "Bientôt", "Aujourd'hui" and "En retard" (Soon, Today, Overdue after the nearest `lang`); overdue is Badge B in the warning tone. Replace a product's own overdue mark with it.
- `relative-time`: `<RelativeTime value={comment.createdAt} />`, "il y a 3 heures", "hier", then the date past 7 days; the whole date and time in its title and its accessible text. `focusable` adds a Tab stop and a Tooltip where the time is the only date shown. Every `RelativeTime` on the page moves on one shared minute.
- `date-core.ts` exports `parseDay("demain", today)`, `formatDay`, `dueStatus`, `relativeWords`, `parseTime`, `formatTime`, `timeSteps`, `dayInZone`, `timeInZone` and `instantAt`, for a server or a static generator. Weeks start on Monday.

Picking a date or a time, in v4.3.0 (unreleased). `time-field` is in `core` from v5.0.0; `date-picker` is installed by name (not in `core`: it adds `react-day-picker` 10 and the `date-fns` it brings, 101.3 KB minified and 24.7 KB gzip with the fr-CA locale):

- `date-picker`: `<DatePicker label="Échéance" due value={job.due} onValueChange={saveDue} trigger="chip" />` in a row, `trigger="ghost"` in a peek or a record, `"field"` (the default) in a form. `kind="day"` (the default) stores `"YYYY-MM-DD"`; `kind="instant" timeZone="America/Toronto"` stores an ISO instant, a new one at `defaultTime` (`"09:00"`), a changed day keeping its time. `min`, `max`, `disabled={(day) => ...}`, `required` (no Effacer). The popup takes a typed date ("demain", "ven.", "19 déc.") with what it reads on a live line, four presets, a Monday-first month and Effacer; under 768px it opens on the bottom edge with the focus on the month. A refused save (a promise that rejects) goes back visibly, as the Picker's.
- `time-field`: `<TimeField aria-label="Heure de début" value={start} onValueChange={setStart} />`. It reads "14:30", "14h30", "1430", "2:30 pm", "midi" and shows "14 h 30" (or "2:30 p.m." in English), with a list of 15-minute steps between `min` and `max`. A time it cannot read keeps its text, marked invalid. `seconds` writes `"HH:mm:00"`, GlobalVision's shape; `name` adds a hidden input for a form. It replaces GlobalVision's `time-picker.tsx`.

The top of a record or a list page, in v4.3.0 (unreleased), both in `core`:

- `breadcrumbs`: `<Breadcrumbs items={[{ label: "Commandes", href: "/commandes" }, { label: "J-2418" }]} linkAs={Link} />`. The ancestors are muted links, the last item is the page itself (`aria-current="page"`); under 768px only the parent shows, after a back chevron. A crumb with `menu` gets a chevron for its sibling views; pass the product's Menu, `menu: (trigger) => <Menu><MenuTrigger render={trigger} />...</Menu>`. It writes the `ud-breadcrumbs` markup, the static twin.
- `AppShellHeader`, in `app-shell`: `<AppShellHeader breadcrumbs={...} actions={...} accent={<Button>Facturer</Button>} title="Casquettes brodées" status={<Picker trigger="chip" ... />} badge={...} description="..." tabs={<LinkTabs ... />} />`. One accent button at most (rule 14), the record's title is the page's `<h1>`, and the tabs replace the header's bottom rule. Under 768px the accent goes full width under the title; fold the actions into a "•••" Menu there.

The record, in v4.3.0 (unreleased). `record-layout`, `property-list`, `steps` and `disclosure` are in `core`, and `editable-text` too from v5.0.0; `timeline` is installed by name:

- `record-layout`: `<RecordLayout><RecordHeader>…</RecordHeader><RecordSidebar><PropertyList>…</PropertyList></RecordSidebar><RecordMain>…</RecordMain></RecordLayout>`. From 1024px the main column beside a sticky sidebar of `--record-side-width`; under it the sidebar folds behind "Détails", open from 768px. A static page writes `ud-record`, `ud-record-header`, `ud-record-side` and `ud-record-main`.
- `property-list`: `<Property label="Statut"><Picker trigger="ghost" label="Statut" … /></Property>`, `readOnly="<reason>"` for a value that changes elsewhere (a lock and its reason), `PropertyGroup` to fold a group, `PropertyFoot created={…} createdBy="Jules" updated={…}`. A search shows past 12 properties. `usePropertyField()` gives a control its label's id.
- `editable-text`: `<EditableText label="Titre" value={title} required onCommit={(next, previous) => save(next)} undo={{ label: (next) => `Titre : ${next}` }} />`. Return a promise from `onCommit` to show the wait; a rejection puts the value back and its message goes in an error toast. `editValue` starts the field with another text than the one shown, such as the exact figure under a rounded one (`value="0,04 $" editValue="0,035"`); left as it started, nothing saves (v5.1.0, `PROPOSED Δ-286`). It installs `edit-core.ts`, the keys and the commit with no React.
- `timeline`: `<Timeline><TimelineDay label={timelineDayLabel(day, today)}><TimelineItem icon={<Check />} tone="success" who="Maya" what="a marqué la commande prête" at={instant} /></TimelineDay></Timeline>`, `TimelineHidden` around older events, `TimelineComment` for the comment box, `condensed` in a peek. A static feed writes the `ud-timeline` classes.
- `steps` and `disclosure`: `<Steps steps={["Articles", "Tailles", "Soumission"]} current={1} />` and `<Disclosure summary="Comment choisir sa taille">…</Disclosure>` (`open` and `onOpenChange` to keep the state), the same markup as `ud-steps` and `ud-disclosure`.

The sidebar rail, in v4.3.0 (unreleased), in `core` (`app-shell` and `nav-item`):

- `<AppShell sidebar="full" | "rail" | "auto" | "none">`: `full` (the default) keeps the sidebar as it was; `none` (v5.1.0, `PROPOSED D-119`): a tool with one screen leaves the sidebar out, one column, its lockup at the toolbar's start and Appearance behind a toolbar button, static `data-sidebar="none"`; `rail` folds it to `--sidebar-rail-width` (4rem) from 768px, each `NavItem` its icon with its label and count in a Tooltip; `auto` folds it at 880px or less. Nothing changes under 768px. A static page writes `data-sidebar="rail"` on `ud-app-shell`, each item's `title` its tooltip.
- `useSidebarMode()` gives `mode`, `folded`, `setMode` and `toggle`, the choice kept in `localStorage` under `ud-sidebar` (`storageKey: null` keeps nothing). `<SidebarToggle folded={sidebar.folded} onToggle={sidebar.toggle} controls="sidebar-id" className="max-md:hidden" />`, first in the toolbar or the header, says "Réduire le menu" or "Agrandir le menu" and binds Ctrl or Cmd+\. Give every `NavItem` its `icon`, and the logo `variant="mark"` while folded.

```tsx
const sidebar = useSidebarMode()

<AppShell sidebar={sidebar.mode}>
  <AppShellSidebar id="nav">…<NavItem render={<a href="/commandes" />} icon={<Inbox />} count={3}>Commandes</NavItem>…</AppShellSidebar>
  <AppShellHeader breadcrumbs={<><SidebarToggle folded={sidebar.folded} onToggle={sidebar.toggle} controls="nav" className="max-md:hidden" /><Breadcrumbs items={…} /></>} … />
</AppShell>
```

`Button` gains `wrap` (a label on two lines, the height a floor; static `ud-btn-wrap`) and sizes its icons 16px unless they set a `size-*` class, as GlobalVision's copy does. `CardDescription` is a `<div>` with an `HTMLDivElement` ref (static `ud-card-description`).

The peek, in v4.3.0 (unreleased), in `core` from v5.0.0 (in v4 its phone form, the Base UI Drawer, kept it out):

- `peek`: `Peek`, `PeekTitle`, `PeekBody`, `PeekSection` and `usePeek`, a record looked at beside its list. Put it last in `AppShellPanes`: docked from 1024px in its own column, floating over the list from 768, the full-height `Drawer` on a phone. `?item=<id>` is in the address, so a link opens it and Back closes it. Two lists on one page share one peek: one `usePeek` above both, with `listId={["jobs", "machines"]}` and `ids` holding both lists' rows in page order (v5.1.0, `PROPOSED Δ-265`). It installs `peek-core.ts` (the width, the mode, the step and the address, no React) and `view-state.ts`.

```tsx
import { Peek, PeekBody, PeekSection, PeekTitle, usePeek } from "@/components/ui/peek"

const peek = usePeek({ ids: jobs.map((job) => job.id), onOpenPage: (id) => router.push(`/jobs/${id}`) })

<ListRows aria-label="Travaux" selection={selection} onEscape={peek.escape} onHighlightChange={peek.follow}>
  {jobs.map((job) => <ListRow key={job.id} value={job.id} title={job.title} onOpen={(event) => peek.openFromRow(job.id, event)} />)}
</ListRows>
<Peek {...peek.props} label="Commandes ouvertes" href={peek.item ? `/jobs/${peek.item}` : undefined}>
  <PeekBody>
    <PeekTitle code={job.code}>{job.title}</PeekTitle>
    <PeekSection title="Détails"><DescriptionList variant="dense">…</DescriptionList></PeekSection>
  </PeekBody>
</Peek>
```

`Drawer` gains `size="full"` (the whole height less the top safe area). `DescriptionList` gains `variant="dense"` for a record's facts in operations (static `ud-description-list-dense`), `Avatar` the 24px `size="sm"` for rows (static `ud-avatar-sm`). `ListRow` shows no check at rest: a mouse shows it on the row pointed at, a long press on touch enters selection mode; its `onOpen` receives the click. The static list and detail layout is `ud-list-detail`.

The board, in v5.0.0 (unreleased), installed by name (not in `core`: it is one screen's part, as `data-table` is; D-111, Δ-240):

- `board`: `Board`, `BoardColumn` and `BoardCard`, work in stages as columns of cards. The page owns the data: `onMove({ value, from, to, index, via })` gives each move (by the pointer, the keys or the card's menu), the page applies it at once and calls `toast.undo`, and the focus follows the card. `limit` is advisory ("4 / 6", "Plein" over it), `collapsed` folds a column to a strip that takes drops, `loading` shows three skeleton cards. Pass `owner` as a function, `({ open, onOpenChange }) => <Picker trigger="ghost" open={open} onOpenChange={onOpenChange} … />`, so A opens it. It installs `board-core.ts`: `step`, `lift`, `moveGrab`, `dropIndex`, `autoScroll`, `limitState`, `moveValue` and `BOARD_WORDS`, with no React, for a server or a test. A static board writes the `ud-board` classes. Without `onMove` the board is read-only (a view others move): nothing lifts, the cards' menus hold only the page's items, and Enter opens. `readOnly` says it either way and wins over `onMove` (v5.1.0, `PROPOSED Δ-269`).

```tsx
<Board label="Production" onMove={(move) => { apply(move); toast.undo(`${move.value} moved`, () => restore(move)) }} onOpen={(value) => peek.show(value)} onEscape={peek.escape}>
  <BoardColumn value="in-production" label="In production" icon={<Factory />} limit={6} sum="38 pieces">
    {jobs.map((job) => <BoardCard key={job.code} value={job.code} title={job.title} meta={<DueDate value={job.due} />} owner={(control) => <OwnerPicker job={job} {...control} />} />)}
  </BoardColumn>
</Board>
```

Moving a product to v5.0.0 (unreleased): `scripts/codemod-v5.mjs` rewrites its use of the registry's parts, from `asChild` to `render` and from Radix's `data-state` classes to Base UI's (Δ-234). Run it from the product's folder against a checkout of this repository, dry first, then with `--write`, then `tsc`, the checker and the tests; fix by hand what it lists. It reads only the elements imported from this registry's items, leaves the ui folder alone (those files come again from the registry) and changes nothing on a second run. CHANGELOG.md "Unreleased: v5.0.0", Breaking, gives each rule and each step.

```bash
node ../udesign-design-system/scripts/codemod-v5.mjs src            # a dry run: the diff and the hand edits, nothing written
node ../udesign-design-system/scripts/codemod-v5.mjs src --write    # applies it
# --ui @/components/ui   the alias of the ui folder (the default)
# --include-ui           also converts the files in the ui folder
# --report codemod.md    writes the list of hand edits to a file
```

The steps for v5.0.0, in order (CHANGELOG "Unreleased: v5.0.0", Breaking 1 to 9):

1. Before pulling, list the files the 17 joined items below write that your product already owns under the same name (GlobalVision today: `popover.tsx` and `toggle-group.tsx`, its own Radix copies), and merge each, or rename it to a `DS-GAP` file (D-106), first. Then bump the tag and re-add `core` and the items you install by name, without `--overwrite`, which would replace those files (GlobalVision pulls with its `scripts/ds-v4/pull-registry.mjs`). `core` now installs `@base-ui/react` ~1.9.0 and `sonner` and no Radix package, and it holds Popover, Menu, ContextMenu, Combobox, Picker, Drawer, Toaster, BulkBar, FilterBar, ToggleGroup, `use-view-state`, SavedViews, DisplayOptions, CommandMenu, Peek, TimeField and EditableText (D-109, Δ-240).
2. Run the codemod dry, read it, then `--write`. On Git Bash, write `MSYS_NO_PATHCONV=1` before `node` when you pass `--ui @/…`, or leave `--ui` out for the default: the shell rewrites a leading `@/`.
3. Fix its "By hand" list: the Radix-only props (Breaking 3), CSS, tests and selector strings on `[data-state=…]` (Breaking 2), a Select whose items it cannot see (Breaking 7), and a `render={expression}` on Button, Badge or NavItem whose element has children of its own (keep the element childless and put the content inside the part, or the part's icon, spinner or count goes; Δ-239). A conditional spread of `asChild` is not seen: search for `asChild` after the run; no registry part takes it in v5.0.0.
4. Tests: `[data-state=open]` becomes `[data-open]`; a listbox or menu opened in a dialog is found in the document, not inside `[role=dialog]` (Breaking 4). `ResponsiveCollection` mounts one layout by default (Breaking 9): the codemod wrote `mount="both"` where you set none; remove it once your tests read the layout at its width.
5. Remove your own `@radix-ui/*` packages once no file of yours imports them. Then `tsc`, the checker and the tests.

The toasts and the undo model, in `core` from v5.0.0, which installs `sonner` ^2.0.8 (in v4 installed by name):

- `toaster`: `<Toaster />`, mounted once in the app root, and `toast`. `toast.success("Lien copié")` stays 5s (`--toast-duration`); `toast.error(...)` stays until closed. `toast.undo("Commande archivée", restore)` is for a change that has already applied: it shows "Annuler" for 8s (`--undo-window`) and puts the change on the document's undo stack, so Ctrl or Cmd+Z undoes it after the toast closed, anywhere but in a text field. `{ reason: (error) => "Maya l'a déjà expédiée" }` says why a failed undo or redo failed, under "Impossible d'annuler"; a reason that throws or returns nothing keeps the title (v5.1.0, `PROPOSED Δ-279`). `{ hold: true, onCommit: send }` is a tick's hold (3s, `--task-undo-window`, the task scenario's bar): nothing is sent until the hold ends, and an undo inside it sends nothing. While a Dialog, a Sheet or a Drawer is open the toasts render inside it, those already on screen too, so an Undo's Annuler is a Tab stop of an open `ConfirmDialog` (v4.3.0, Δ-211). sonner's own `toast()` calls keep working, in the same look. It installs `undo-core.ts`, the stack with no React, beside it.
- Redo, in v5.0.0 (unreleased, additive): `toast.undo(title, undo, { redo: apply })` lets Ctrl or Cmd+Shift+Z, or Ctrl+Y, bring an undone change back ("Rétabli : …"); a new change empties the redo. `{ group: "job-costs" }` makes a new toast of the group replace the open one, each change still its own step. Static pages get it through `udStatic.redo`.

The edit grid, in v5.0.0 (unreleased), installed by name (not in `core`: it adds `@tanstack/react-table` ~9.3.1 and fires toasts):

- `edit-grid`: `EditGrid` and `editGridColumns`, lines entered and corrected from the keyboard, as a job's cost lines. `const col = editGridColumns<Line>()`, then `col.accessor("unit", { meta: { label: "Coût unitaire", kind: "money", sum: true } })`; kinds `text`, `number`, `money`, `choice` (with `options`), `toggle` and `computed`. `<EditGrid id="job-costs" aria-label="Coûts" data={lines} columns={columns} getRowId={(l) => l.id} onCommit={save} locked={(l) => l.invoice && `Facturée sur ${l.invoice}`} onDeleteRow={remove} onAddRow={add} />`. Return a promise from `onCommit` to show the wait; a rejection puts the value back and says why. Each change offers "Annuler", then Ctrl or Cmd+Z and Ctrl or Cmd+Shift+Z. Widths are kept as `ud-grid-widths:<id>`. A money column, or a computed `format: "money"`, takes `decimals: 3` for a unit cost: `col.accessor("unit", { meta: { label: "Coût unitaire", kind: "money", decimals: 3 } })` shows, edits, rounds and sums it at thousandths ("0,035 $"); 2 by default (v5.1.0, `PROPOSED Δ-266`). Under 768px the lines are a list that opens a drawer, whose figure fields start with the exact figure (`PROPOSED Δ-286`). It installs `grid-core.ts` (the keys, the figures in French and English, the sums in cents, no React) and `edit-core.ts`.

The Radix overlays in `core` gain, in v4.1.0: `DialogContent size="sm" | "md" | "lg"` (320, 480 the default, 640), an entrance on `standard` and an exit on `fast` that leave no transform on the open dialog or sheet, and rounded open edges on a bottom or top sheet; `<Tooltip shortcut="mod+k">`, which shows the keys as a `KbdGroup` and names them in `aria-keyshortcuts` on the trigger, opens after `--motion-delay-tooltip` (400ms) on hover, at once on keyboard focus, never on touch, and needs no `TooltipProvider` of its own.

From v5.0.0 (wave 5, unreleased) `Dialog`, `Sheet`, `ConfirmDialog`, `Select` and `Tooltip` are on Base UI, with the same names, classes, sizes and words (D-109, Δ-225 to Δ-229): compose a trigger with `render` (`<DialogTrigger render={<Button variant="outline" />}>Renommer</DialogTrigger>`); decide a close in the root's `onOpenChange(open, details)` (`details.reason`, `details.cancel()`); say where the focus goes with `initialFocus` and `finalFocus`. A popup opened inside a registry `Dialog` or `Sheet` renders in `<body>` beside it. `Select` shows the chosen label from the `SelectItem`s among its children, or from `items` on the root when they come from a component. The CHANGELOG's v5.0.0 Breaking part gives the steps; D-110 holds the scroll lock's measures.

In `core` with the overlays it labels:

- `kbd`: `Kbd` and `KbdGroup`, a keycap naming a shortcut (`<KbdGroup keys="mod+z" />` shows ⌘ Z on a Mac, Ctrl Z elsewhere, Maj for Shift in French). Static twin: `ud-kbd`.
- `copy-button`: `CopyButton`, copies a text a person needs elsewhere (`<CopyButton value={lien} label="Copier le lien" />`): outline by default, "Copié" with a check until the focus leaves, "Copie impossible" and the text selected (`selectTarget`) when the browser refuses. Its words follow `<html lang>`. Static twin: `ud-copy`. It installs its core, `copy-core.ts`.
- `confirm-dialog`: `ConfirmDialog`, the last tier before a change that cannot come back. The title states the action and the confirm repeats it (`title="Supprimer 3 commandes"`); the confirm is destructive (`tone="trash"`: secondary, for a thing that goes to a trash; `tone="neutral"`: the accent, for a step that cannot be taken back or sends something outside the app and deletes nothing, such as placing an order, D-115), Cancel takes the focus, a press outside does nothing. A step that can be undone takes `toast.undo` instead. Return a promise from `onConfirm`: the dialog holds while it runs and shows the error inline if it fails. `refusal={({ error, retry, close }) => ...}` draws more than the message from the value as thrown: the causes, a link, and a way forward in `AlertActions` ("Recharger" calls `close`, "Réessayer" calls `retry`); return `null` for an error it does not know, which keeps the message line (v5.1.0, `PROPOSED Δ-278`). A step that closes, finishes or hands something off, that others see at once, or that carries a warning to read first confirms with `tone="neutral"` even if it could be undone (`PROPOSED D-117`).

The logo, in `core`:

- `lockup`: the UDesign logo, the brand tile and the outlined name drawn as one SVG that sizes by height.

Installed by name, not in `core`:

- `avatar`: a person's initial in a brand-toned circle, always beside their name, never alone.
- `task-check`: the tick of a task row in the task tool scenario (D-65), rendered only inside `data-scenario="task"`.
- `progress-ring`: a completion ring for a bounded set, with the figures written out, so the meaning never rests on colour or the arc alone.
- `rolling-consistency-chip`: a count over a trailing window, such as "4 of the last 7", in place of a streak.
- `moment`: a bounded reaction for a closed loop, for gamification only: inert without `data-game="on"`.

New in v5.1.0 (unreleased); each line says whether it is in `core`:

- `committed-input`, in `core`: `CommittedInput`, an always-open field that saves on blur or Enter, never while typing, and only when the value changed; Escape puts it back. Text by default; `kind="number"` or `kind="money"` reads either language's marks and a "$", money rounded to its `decimals` (2, or 3 for a unit cost): `<CommittedInput kind="money" decimals={3} value={cost} onCommit={save} />`. A promise shows a Spinner and `aria-busy`; a refusal puts the value back and says why under the field. It installs `grid-core.ts` beside it, which `core` now holds too.
- `autocomplete`, in `core`: `Autocomplete`, a free text with suggestions fetched as one types, anchored under the field: an address, a map place, an organization. `<Autocomplete aria-label="Adresse" value={address} onValueChange={setAddress} suggest={(text, signal) => fetchPlaces(text, signal)} onPick={(place) => setPlaceId(place.value)} />`. The text is the value; `suggest` runs 150ms after the last key from two characters, each new text aborts the request before it, and a failure offers "Réessayer". It installs its runner, `autocomplete-core.ts`, and adds no dependency (Base UI is in `core`).
- `appearance-provider`, in `core`: `AppearanceProvider`, the Appearance setting held once for the whole app (`<AppearanceProvider onChange={saveForUser}>{children}</AppearanceProvider>` in the root layout, with `useAppearance`'s options), and `useAppearanceContext()`, which the settings section and every page read; it throws outside a provider. Its server half is `appearance-script.tsx`, which `use-appearance` installs beside it with no `"use client"`: a server root layout writes `<AppearanceScript />` (`storageKey`, `defaultTheme`, `defaultDensity`, `nonce`) in `<head>` (Δ-274).
- `fold`, in `core`: `Fold`, a section that folds with its own buttons beside the fold (`<Fold title="Casquettes" meta="3 tailles" actions={…}>…</Fold>`): a region named by its title, the toggle a button in the heading (`headingLevel`, 3 by default), `meta` after the title, `actions` beside the toggle; open by default, `defaultOpen`, or `open` and `onOpenChange`. No static twin: a `ud-disclosure` summary cannot hold buttons (Δ-276).
- `presence`, not in `core`: `Presence`, who else is viewing a record, from the page's live feed (`<Presence people={viewers} />` in a record's header, `variant="dot"` in a row's meta; in a `ListRow` the dot takes `tabIndex={-1}`, since the row's title stays the list's one Tab stop and its description carries the sentence): three small avatars then "+n", one image named by one sentence with the names in a Tooltip; `lang="en"` or `words` (`PRESENCE_WORDS`). Installs `avatar` and `tooltip` (Δ-277).
- `code-block`, in `core`: `CodeBlock`, a block of code shown exactly as written, scrolling in its own box that a keyboard reaches, with a ghost `CopyButton` that copies it exactly (`<CodeBlock code={script} label="Script d'installation" />`, `wrap` wraps the lines), and `Code`, the inline code of a sentence. Both wear the static classes `ud-code-block` and `ud-code`, so the token stylesheet draws them; it installs `copy-button`. Static twin: `udStatic.markup.codeBlock({ code, id, label, copy, wrap, lang })` and the Python `code_block`. `PROPOSED Δ-283`

New in v5.2.0 (unreleased); each line says whether it is in `core`:

- `metric-group`, in `core`: `MetricGroup`, two or more figures read together in one surface parted by 1px lines (see the patterns above). `PROPOSED Δ-306`
- `appearance-settings`, in `core`: `AppearanceSettings`, the Appearance section in one order and one set of words, both choices segmented: Thème (Clair, Sombre, Système), Densité (Standard, Compacte, and Automatique first with `compactScreens`), then the switch "Raccourcis d’une touche". It reads the app's `AppearanceProvider`; `density={false}` where a tool has no rows, `shortcuts={false}` where it has no single keys, `account` when the choice is also kept in the account, `heading={false}` in a Dialog that has its own title. Its static twin `ud-appearance` is written by `udStatic.markup.appearance` and Python `appearance()`, and `dist/ud-static.js` applies and keeps the choice under the section's `data-storage-key` (pass the tool's own key, so a kept choice carries over). `PROPOSED Δ-320`
- `checkbox-field`, in `core`: `CheckboxField`, a checkbox and its words on one line, the whole line the press (`<CheckboxField name="public">Public</CheckboxField>`), the React twin of the static `ud-checkbox-field`: the box lines up with the text above it and the words sit `--space-2` after it. The checkbox's props go to the box, with its ref; `className` goes on the line. Installs `checkbox`. `PROPOSED Δ-304`

Every part that renders an element names itself with `data-slot="<item>-<part>"` (`dialog-content`, `table-head`, `select-item`), after shadcn's convention, so an overlay stylesheet can reach it; static markup is reached by its `ud-*` class. A part that renders another item keeps that item's slot: `IconButton` is `button`, `StatusBadge` and `RollingConsistencyChip` are `badge`, and `MetricCard` is `card` with `data-tone`. A trigger or close given an element through `render` passes its slot to it, so a `Button` in `DialogTrigger render` is `dialog-trigger`. The slot is written before the caller's props, so a caller can set its own. `DialogContent`, `SheetContent`, `TooltipContent` and `SelectContent` take a `container` element to draw into in place of `<body>`.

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

`--control-height` follows the pointer and the width (D-69, proposed): 44px in `presentation`; in
`operations` 32px on a mouse from 768px (toolbars and compact controls included), 44px on touch and
below 768px. Rows follow the Appearance density (D-70, proposed): `--row-height` is 44px by default,
36px compact on a mouse from 768px; a column header is `--table-head-height`, 36px, and
`--cell-padding-y` is what the row leaves around a control. There is no floor density (Kaleb,
2026-12-12: "Yep remove floor"; Δ-142, proposed): a shop screen is `operations` at its normal
density, and on a phone or a tablet its controls and rows are already the 44px touch targets.

Interactive targets must be at least `--touch-target-min`. On narrow screens, collections should switch from dense tables to cards or provide deliberate horizontal scrolling with useful sticky context. Dialogs must respect the mobile inline and block-size roles. Bottom actions must include the safe-area inset.

## Token hooks

A hook is a size a component reads, so a profile, a proposal overlay or a region of a screen can change it without editing the component. Each default reproduces today's look, and each reader writes that default after the comma (`var(--row-height, var(--touch-target-min))`), so a page whose tokens predate a hook looks the same. Set a hook on a region, never on one element inside a component. The source is the `hook` group of `tokens/udesign.tokens.json`; `scripts/test-registry.mjs` fails when a hook has no reader.

| Hook | Default | Read by |
|---|---|---|
| `--sidebar-width`, `--sidebar-border-width`, `--toolbar-height`, `--toolbar-padding-x`, `--shell-inset`, `--shell-radius`, `--shell-panel` | 14rem, 1px, `--control-height`, 1rem, 0, 0, transparent | AppShell, `ud-app-shell-*` |
| `--row-height`, `--table-head-height`, `--cell-padding-x`, `--cell-padding-y` | `--touch-target-min`, `--row-height`, 1rem, `--surface-padding` | Table, `ud-table` |
| `--control-padding-x`, `--control-padding-x-compact` | 1rem, 0.75rem | Button (compact narrows only the padding; every size is `--control-height` high, D-69), `ud-btn` |
| `--field-padding-x`, `--field-padding-y` | 0.75rem, 0.5rem | Input, Select, `ud-input`; NativeSelect and `ud-native-select` read the inline one only (one centred line); a Textarea with `rows` computes its block padding from `--control-height` |
| `--text-sm`, `--text-sm-leading`, `--text-xs`, `--text-xs-leading` | 0.875rem, 1.25rem, 0.75rem, 1rem | small text in most parts; the `xs` pair in the Badge tag, `ud-badge`; the `sm` pair in `Badge variant="icon"`, `ud-badge-icon`, whose icon is the `sm` line less 4px |
| `--border-width` | 1px | the hairlines of Card, Alert, Dialog and Sheet, the line under Table's column header, `ud-card`, `ud-table` |
| `--row-divider-width` | 1px | the line under each body row of Table and `ud-table` (D-70) |
| `--fw-heading` | 600 | CardTitle |
| `--focus-ring-width`, `--focus-ring-offset` | 2px, 2px | every focus ring |
| `--nav-item-height` | `--control-height` | NavItem |
| `--counter-height`, `--badge-radius` | 20px, 4px | Counter, `ud-counter`; the radius also Badge, `ud-badge` |
| `--badge-height`, `--badge-weight` | 24px, 600 | Badge and StatusBadge, `ud-badge` (20px at 500 in operations, D-72) |
| `--text-body-leading` | 1.6 | AppShell, `ud-app-shell` |
| `--tracking-display` | -0.025em (-0.02em in operations) | `ud-display` (D-69) |
| `--sidebar-rail-width` | 4rem | the sidebar rail: AppShell `sidebar="rail"` or `"auto"` and `ud-app-shell[data-sidebar]` (W4-28, D-103) |
| `--content-max` | none | RecordLayout and `ud-record`: the record's header and its main column beside the sidebar (wave 4 slice 4) |
| `--peek-width` | 20rem (operations: half the panel at most, the list kept 44rem, a 22rem floor) | Peek's default width and `ud-list-detail`'s, never under 360px (W4-11, W4-12) |
| `--record-side-width` | 18.5rem | RecordLayout's sidebar, `ud-record-side` (wave 4 slice 4) |

- `--border-width` thins surface hairlines only. A control's boundary (a field, a checkbox, a choice, a switch) keeps a literal 1px, so no token can take it away.
- A focus ring drawn inside its control (a field, the table's scroll region) reads the width only.
- A hook whose default is another variable resolves where it is declared. `--table-head-height` follows the profile's `--row-height`, but a region that sets its own `--row-height` sets `--table-head-height` too if its header should follow.

## Appearance

Appearance is set once for the whole app, on `<html>`, beside `data-design`: the theme
(`data-theme`, light or dark) and the density (`data-density`). It is a setting the person
chooses in the product's settings page, never a switch on a table or a page (D-70, proposed).

| `data-density` | Who sets it | Operations rows | Controls |
|---|---|---|---|
| absent | nobody yet: the product's own density | 44px, or 36px where `data-density-default="compact"` | as default |
| `default` | the person, in settings (Standard) | 44px | 32px on a mouse from 768px, 44px on touch and below 768px |
| `compact` | the person, in settings | 36px on a mouse from 768px, 44px on touch and below 768px | as default |

Presentation reads no density. A value the tokens do not name selects the default: the `floor`
value is gone (Δ-142, proposed), so a page that still sets `data-density="floor"` gets the normal
44px rows and 32px or 44px controls, and the hook replaces it with the person's choice.

Until the person chooses, a product may open compact (D-11 amended, Δ-106, proposed): put
`data-density-default="compact"` on `<html>` for the whole app (the hook's `defaultDensity:
"compact"` does it), or on the root of one named dense screen, as the showcase's production table
does on its table pane. It applies only while `<html>` has no `data-density`, so the person's
choice, Standard included, always wins. Compact is the one product default.

- **The hook:** install `@udesign/use-appearance`; `useAppearance({ storageKey, defaultTheme,
  defaultDensity, initial, onChange })` from `@/components/ui/use-appearance` returns `theme` (`light`, `dark` or `system`), `resolvedTheme`,
  `density` (`auto` until the person chooses, then `default` or `compact`), `resolvedDensity`
  (what applies outside a compact screen), `setTheme` and `setDensity` (`auto` hands the choice back
  to the product). `defaultDensity` (`default` or `compact`) is the product's own density for the
  whole app. It writes `data-theme`, `data-density` once the person chooses, and
  `data-density-default` for a compact product on `<html>`; `system` follows `prefers-color-scheme` while the page is open. It
  stores the pair in `localStorage` under `storageKey` (`"ud-appearance"` by default, `null` for
  none). A product with accounts saves it per user in `onChange` and passes the saved value back
  as `initial`, which wins over the local copy. Nothing on `<html>` is pinned: it writes over any
  other `data-density`, the removed `floor` included (Δ-142).
- **Single-key shortcuts (v4.2.0, unreleased):** `singleKeys` (`"on"` by default, or `"off"`) and
  `setSingleKeys` are stored with the pair. Off writes `data-single-keys="off"` on `<html>`, and a
  list's letter keys (J, K, X, S, A, T) stand down; Ctrl or Cmd keys, Escape, Enter, Space and the
  arrows still work (WCAG 2.1.4, D-88 proposed). `appearanceScript` writes it before the first paint
  too, and the settings section has the switch "Raccourcis d'une touche".
- **Before the first paint:** put `<AppearanceScript />` from `@/components/ui/appearance-script` in
  `<head>` (a Server Component may import it; `storageKey`, `defaultTheme`, `defaultDensity` and
  `nonce` as props), or `appearanceScript(storageKey, { defaultTheme, defaultDensity })` as a
  string, with the hook's own defaults, so the attributes are on `<html>` before anything draws. In
  Next.js, in the root layout: `<AppearanceScript />` in `<head>`, with `suppressHydrationWarning`
  on `<html>` (v5.1.0, `PROPOSED Δ-274`).
- **The setting, held once:** `<AppearanceProvider>` (`@udesign/appearance-provider`, in `core`)
  in the root layout calls `useAppearance` once, with its options; the settings section and the
  pages read it with `useAppearanceContext()`, which throws outside a provider (v5.1.0,
  `PROPOSED Δ-274`).
- **The settings section:** `<AppearanceSettings />` (`@udesign/appearance-settings`, in `core`,
  v5.2.0), an "Apparence" section with two segmented `ChoiceGroup`s: "Thème" (Clair, Sombre,
  Système) and "Densité" (Standard, Compacte), and the switch "Raccourcis d'une touche" (pass
  `shortcuts={false}` for a product with no single keys). A product with a screen that opens compact
  passes `compactScreens` (for example "le tableau de production"), and "Densité" then offers
  Automatique first, which keeps that screen compact. `examples/appearance-settings.tsx` shows it in
  a settings page; the showcase renders it at `examples.html?screen=appearance` (add
  `&design=presentation` for that profile).
- **Static pages:** `udStatic.markup.appearance({ storageKey })` (or Python `appearance()`) writes
  the same section, and `dist/ud-static.js` applies and keeps the choice; elsewhere, write the
  attributes on `<html>` yourself; `data-density="compact"` only where
  the page wants compact rows.

## Tailwind compatibility

The semantic CSS works without Tailwind. From v4.0.0 the registry source targets Tailwind 4 only (see "Compatibility target"); state and color decisions resolve through CSS variables instead of framework palette names.

Map only semantic roles, and map them `inline`, so each utility reads the role where it is used. A plain `@theme` resolves the roles once at `:root`, so a region with its own profile, theme or density (a card in the work panel, a `.design-operations` region in the showcase) would keep the page's values:

```css
@import "tailwindcss";
@import "udesign-design-system/dist/tokens.css";

@theme inline {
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

- React 19 source projects.
- Next.js 15 and 16 App Router projects.
- Vite React projects.
- Tailwind CSS 4.x.
- shadcn CLI 4.
- Modern evergreen browsers with CSS custom properties and container-query support.

From v4.0.0, React 18 and Tailwind CSS 3 are no longer supported: v3.x is the last line that promises them. The registry still writes `forwardRef`, which React 19 accepts; a later release drops it.

To override a part's class under Tailwind 4, pass the utility (`text-[length:var(--text-h2)]`, `h-[…]`, `px-[…]`), not an arbitrary property (`[font-size:…]`): `cn` replaces the part's utility with yours, while an arbitrary property sorts before the utility for the same property and loses.

Interactive registry components include their required client boundary. The token package itself is plain CSS and is safe to import from server-rendered applications.

The release pipeline compiles the source against React 19 and Tailwind 4 (the type check and the showcase build), performs a shadcn CLI 4 namespaced clean install into a React 19 and Tailwind 4 application, adds `alert`, `icon-button` and `metric-card` over it and checks that every file is still this release's, and runs browser checks in Chromium. The showcase and the tests use the `cn` shadcn writes into every application (clsx and tailwind-merge). Framework-specific applications remain supported source targets and should run their own production build after installation.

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
npm run test:e2e:timing
```

The Python helpers have their own tests, `python -m unittest discover -s py/tests` (`tests/static-build.test.mjs` also compares their output with the script's, and skips that check, saying so, where Python is missing).

`npm run test:e2e` builds the showcase once and serves the build on 127.0.0.1:4173 (`npm run serve:e2e`, `scripts/e2e-server.mjs`), with `dist/`, `history/` and `proposals/` copied when the run starts. Edits made during a run reach the next run. Set `E2E_PORT` to run on another port. Set `E2E_WORKERS` to run with fewer workers than Playwright's default (half the cores), for example `E2E_WORKERS=4 npm run validate` on a machine that runs out of sockets (Windows `ERR_NO_BUFFER_SPACE`); a `--workers` flag on the command line still wins.

The suite has three projects: `chromium`; `engines` for the Firefox and WebKit legs (spec files named `<name>-firefox.spec.ts` or `<name>-webkit.spec.ts`); and `timing` for the speed limits. `npm run test:e2e` runs `chromium` and `engines`. `npm run test:e2e:timing` runs `timing` alone, one test at a time (`--workers=1`), and `npm run validate` runs it right after `npm run test:e2e`. The speed limits are the tests that hold a measured time or a traced count to a ceiling: W3-14's first render of 10,000 rows (`data-table.spec.ts`) and the restyle traces (`restyle-trace.spec.ts`). Two tests side by side slow each other past those limits, so they run after the rest, with the same limits. A new one takes `{ tag: "@timing" }`. A plain `npx playwright test <file>` runs all three projects at once, so a timing test runs beside the others there: for its verdict, run it with `npm run test:e2e:timing -- <file>`. `npm run test:e2e:quick` runs `chromium` without the tests whose title says axe, about half the suite's time (measured on the v5.0.1 run: 96 of 200 test-minutes); it is a check during the work, never a release check. `npm run test:e2e:affected -- <base>` lists the Chromium specs a change since `<base>` can reach (a spec that changed, imports a changed helper, or names a changed component, page or `.ud-*` rule) and says why it picked each; add `--run` to run them as the quick set would, or `--head=<branch>` to list a branch without checking it out; a change it cannot place (tokens, configs, `package.json`) gives the whole quick set. It is not a release check either. Which run when (Kaleb, 2026-12-17 and 18): a builder runs the specs its work touches; a review or a fix round runs `npm run test:e2e:affected -- <base> --run`; release prep runs `npm run validate` once. Its main run retries a failed test once (`--retries=1`): a test that passes on its retry counts as flaky in the summary, not as passed, and the run still succeeds. Its timing run never retries. `npm run validate:split -- --plan=<plan.json> --remote=<summary.txt>` is validate with that main run split between this machine and a second one by measured time: validate's own steps, this machine's side, the timing run (never split), then the second machine's summary, joined into one result (`scripts/e2e-split.mjs`). `npm run release` runs it in place of validate when `E2E_SPLIT_PLAN` and `E2E_SPLIT_REMOTE` name those two files (kept in `.e2e-split/`, which git ignores); without them it runs validate as before. `npm run test:e2e:split` makes the plan from an unsplit run (`plan`), the summary the second machine sends back (`summarize`), and the proof (`compare`): on one commit, spec file by spec file, the split passed exactly the tests an unsplit run passed, a test that passed only on retry counting as passed and listed by name. A release uses the split only after that proof has passed: procedure and results in `docs/research/2026-12-test-speed-round-2.md`. `npm run test:e2e:engines` runs the legs alone. After a failed run, `npx playwright test --last-failed` reruns only what failed. Research and timings: `docs/research/2026-12-test-speed.md`.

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
  While the release before the current major is built but not tagged, its frozen copy is listed
  too, as "v3.10.0 (frozen)": a copy of that release's `dist/tokens.css` under
  `showcase/public/frozen/`, taken from the commit that holds it. Once that release has a snapshot in `history/`, the picker uses it and the frozen copy goes.
- **Proposal:** a candidate overlay from `proposals/index.json`, the recommended one first. It adds
  `proposals/<slug>/tokens.css` as a second stylesheet right after the tokens, so it lays over the
  worktree or any release, and its pitch shows above the preview. A proposal whose stylesheet is not
  written yet changes nothing and says so. A proposal that is built into the base, answered or
  archived carries a `status` in the index and is not listed; with no live proposal the menu is
  hidden and `[` and `]` do nothing. An address that names a retired proposal loads without it.
- **Density:** beside the theme, Product default, Standard or Compact, written as `data-density`
  on `<html>` as a product's Appearance setting does, and sent to every compare frame. Product
  default is a person who has not chosen: no attribute, so the production table opens compact on
  its own; Standard writes `default` and wins everywhere. The workbench's specimens offer Default
  and Compact. An old `density=floor` address opens on Product default (Δ-142).
- **View:** *Inline* narrows a box inside the window, so the window's media queries still apply.
  *Frame* shows the page in an iframe at the viewport's true width (1200, 768 or 375px), so a 375px
  check sees a phone's media queries. *Compare* shows the same page in 2 or 3 such frames side by
  side, each with its own Tokens and Proposal; it opens on the frozen v3.10.0 beside the worktree
  while that copy exists, otherwise on the worktree beside the recommended proposal. Frames wider than their column are scaled down, and all share one height.
- **Shortcuts:** `t` theme, `p` profile, `c` compare, `[` and `]` the previous or next proposal (in
  compare, the last frame's). They do nothing while focus is in a field.

The address holds the whole view (`?page=ops-queue&design=operations&theme=dark&density=compact&viewport=mobile&tokens=current&proposal=<slug>`,
plus `frame=1` or `compare=1&frames=v3.10.0:none,current:none`), so a link reopens it exactly.
`?embed=1` renders the preview alone; the frames use it. `npm run build-showcase` does not copy
`dist/`, `history/` or `proposals/`: the built page links them as `../dist/`, `../history/` and
`../proposals/`, so serve the repository root and open `/dist-showcase/`.

**Component workbench** (ECH-527, `docs/research/2026-12-components/workbench.md`): `?component=<name>`
opens one registry component's page in the preview, with a rail of components and pages. The Button
page shows every variant, size and state at once, with the static `ud-btn` twin under each row and
n/a with a reason where a state does not apply. Its address keys: `quadrants=1` (all four profile and
theme pairs side by side), `surface=card|muted|sunken|panel`, `density=compact` (the toolbar's
Density control, written on the specimen; default leaves it off),
`measure=1` (each control's width and height) and `size=<size>`. Hover, pressed and focus visible are
forced by `showcase/src/workbench/force-states.ts`, which copies those rules onto attributes, including
the tokens' and the proposal's. A new page is one file, `showcase/src/workbench/specs/<name>.tsx`;
the format is at the top of `showcase/src/workbench/index.ts`. A static pattern that ships ahead of
its React twin (search, progress, steps, pagination, disclosure; D-74) has a page under the name the
twin will take: its React rows say the twin comes in wave 3, and its static rows show the class.
Every showcase page, Login, Dashboard, Analytics and the System page included, is built from
registry parts (W2-35, Δ-117, proposed); the showcase's imitation Badge, Button and Card and their
`showcase-*` classes are gone. The shipped `ud-*` classes render as they ship, and every showcase
document loads Geist, Montserrat and JetBrains Mono from local files. An open overlay is drawn in a
frame of its own (`FramedExample`); on a page whose other states do not apply, that row takes the
whole matrix width, at least 768px, so a desk window shows the desk form (Δ-140, proposed).
