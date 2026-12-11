# Component foundations: what UDesign components should be built on (2026-12-11)

ECH-527. Research only. Nothing here is approved: any change to a component, token or rule is built
as a showcase page first and needs Kaleb's approval there (`AGENTS.md`, "Changing this repository").

- Sources are numbered `[n]` and listed at the end with their URLs. All were read on 2026-12-11.
- Versions and release dates come from the npm registry [41], read the same day.
- **Measured here** means I measured it myself (method in 2.3). **Unverified** means I could not confirm it.
- Repo facts cite the file. GlobalVision is `globalvision/`, Boutique is `udesign-boutique/`.

## 0. How components reach a product today

| Channel | What it is | Built on | Who uses it |
|---|---|---|---|
| 1. shadcn registry | React source that the shadcn CLI copies into an app. 37 items in `registry/new-york/ui`, built to `public/r/*.json`. The app names `"@udesign"` in `components.json` with a URL pinned to a Git tag, then runs `shadcn add @udesign/<item>`. After that the code belongs to the app. | Radix Primitives (8 packages), lucide-react, Swiper | GlobalVision (`v3.8.0`), Boutique (`v3.7.1`) |
| 2. Tokens package | `dist/tokens.css`: colour, size, radius and motion roles for both profiles. Pinned by Git tag in `package.json`. | Style Dictionary | Every React app |
| 3. Static twin | `ud-*` classes from `css/components.css`, appended to `dist/tokens.css`, plus `dist/ud-gallery.js` (Swiper 14.3.0, 7.3 KB gzip). No React, no build step in the page. | Hand-written CSS, one TS module | UDesign Pages (copies `v3.6.0`), Shop Floor (inlines `v3.9.0`) |

- "shadcn" here means the CLI, the registry format and the copy-the-source model. It does not mean
  shadcn's look: the registry components are UDesign's own, drawn with tokens.
- The gallery is the template for a component that lives in both worlds: one behaviour file
  (`registry/new-york/ui/gallery-core.ts`) shared by the React `Gallery` and `dist/ud-gallery.js`,
  and one skin (`ud-gallery` in `dist/tokens.css`). `DESIGN.md` "Showing photos", D-54.
- GlobalVision has 27 more components in `components/ui` that the registry does not ship (dropdown
  menu, popover, command, calendar, sonner and others), added straight from shadcn. See section 5.

## 1. shadcn/ui in late 2026

### 1.1 What changed since the UDesign registry was set up

| When | Change | Source |
|---|---|---|
| Oct 2025 | New components: Spinner, Kbd, Button Group, Input Group, Field, Item, Empty | [6] |
| Dec 2025 | `npx shadcn create`: choose Radix or Base UI per project | [1] |
| Jan 2026 | Base UI documentation for every component; RTL support | [1] |
| Feb 2026 | Every block available for both Radix and Base UI; unified `radix-ui` package | [11], [1] |
| Mar 2026 | CLI v4: `init --preset`, `init --base`, `add --dry-run/--diff/--view`, `registry:base`, `registry:font`, agent skills | [7] |
| Apr 2026 | "Composition" sections in every component doc; styles and presets (`shadcn apply`, `shadcn preset`) | [1] |
| May 2026 | `shadcn eject`; registry include and validate; package imports and target aliases | [1], [14] |
| Jun 2026 | GitHub registries: any public repo with a root `registry.json` is a registry | [10] |
| Jul 2026 | **Base UI becomes the default base** (cites Base UI 1.6.0, "6M+ weekly downloads"); **React Aria becomes a third base**; Base UI Toast; dynamic registry search | [2], [3], [4], [15] |
| Aug 2026 | Private GitHub registries (`gh` credentials or `GH_TOKEN`); Questionnaire | [1] |
| Sep 2026 | `cn` package replaces the `clsx` + `tailwind-merge` helper; `shadcn migrate cn` | [13] |
| Oct 2026 | Trace, Code Block, AI Elements | [1] |

The CLI is at 4.24.1 (2026-12-04) [41]. This repo builds with `shadcn ^3.5.0` (`package.json`).

### 1.2 Three bases, and what each component really sits on

- Base UI is the default. "Radix is not being deprecated" and "You do not need to migrate".
  New projects keep Radix with `init -b radix`. New components ship for both, "unless a component
  exists only in Base UI" [2].
- React Aria is chosen with `init --base aria` and works with every style [3].
- Migration Radix to Base UI is an agent skill, not a codemod: one component per commit, mechanical
  changes applied (`asChild` becomes `render`), behaviour changes flagged for a person to decide.
  shadcn reports 60+ components moved in about 25 minutes at about 10k tokens each [2].

Read from the shadcn source on `main` [16] (one file per component, per base):

- Base UI base: 64 components. Radix base: 63. React Aria base: 61.
- Only the Base UI base has `toast`. The React Aria base has no `menubar`, `navigation-menu` or `toast`.

| Component | Base UI base imports | Radix base imports | React Aria base imports |
|---|---|---|---|
| Combobox | `@base-ui/react` | **`@base-ui/react`** (the Radix version too) | `react-aria-components` |
| Command | `cmdk` | `cmdk` | `react-aria-components` |
| Drawer | `@base-ui/react/drawer` | `vaul` | `@base-ui/react/drawer` |
| Calendar | `react-day-picker` | `react-day-picker` | `react-aria-components` |
| Toast | `@base-ui/react/toast` | none (docs: Toast "deprecated. Use the sonner component instead" [20]) | none |
| Sonner | `sonner` | `sonner` | `sonner` |
| Button | `@base-ui/react/button` | `Slot` from `radix-ui` | not checked |
| Data Table | TanStack Table [57] | same | same |
| Carousel | Embla [57] | Embla | not checked |

**Finding:** a shadcn project on Radix already depends on Base UI the moment it adds a Combobox, and
on `vaul` (whose README says "This repo is unmaintained" [38]) when it adds a Drawer.

### 1.3 The component list

The docs index lists 66 entries [5]: Accordion, Alert, Alert Dialog, Aspect Ratio, Attachment,
Avatar, Badge, Breadcrumb, Bubble, Button, Button Group, Calendar, Card, Carousel, Chart, Checkbox,
Code Block, Collapsible, Combobox, Command, Context Menu, Data Table, Date Picker, Dialog, Direction,
Drawer, Dropdown Menu, Empty, Field, Hover Card, Input, Input Group, Input OTP, Item, Kbd, Label,
Marker, Menubar, Message, Message Scroller, Native Select, Navigation Menu, Pagination, Popover,
Progress, Questionnaire, Radio Group, Resizable, Scroll Area, Select, Separator, Sheet, Sidebar,
Skeleton, Slider, Spinner, Switch, Table, Tabs, Textarea, Toast, Toggle, Toggle Group, Tooltip,
Trace, Typography.

- Verified, not assumed: Field, Input Group, Item, Empty, Kbd, Button Group and Spinner are all
  listed [5] and arrived together in October 2025 [6].
- Newer: Toast (Jul 2026), Questionnaire (Aug 2026), Trace and Code Block (Oct 2026) [1].
  Attachment, Bubble, Marker, Message and Message Scroller are chat components [1].
- Sonner still has its own docs page and registry file [20], [16], but is not on the index today.

### 1.4 Registry features that matter to UDesign

- **Namespaces** in `components.json`: a URL template with `{name}` (and optional `{style}`), or an
  object with `url`, `headers` and `params`; `${VAR}` is read from the environment; a `version` param
  is appended as a query string. `registryDependencies` may cross namespaces; the CLI resolves them
  recursively, and when two items write the same path the last one resolved wins [8].
- **Item types** now include `registry:base` (a whole design system in one payload: components,
  dependencies, CSS variables, fonts, config) and `registry:font` [7], [9]. `tailwind` is deprecated
  in favour of `cssVars.theme` [9].
- **GitHub registries:** `owner/repo/item#ref`, where `#ref` is a branch, tag or SHA. No
  `shadcn build`, no generated JSON, no server: the CLI reads the root `registry.json`. Refs are not
  inherited, so each pinned dependency names its own ref [10].
- **Dynamic search:** opt-in server-side search; static registries keep working [15].
- **`shadcn eject`** copies the shared `shadcn/tailwind.css` (the `data-open:` style variants) into
  the app's CSS [14].

### 1.5 Conventions in today's shadcn source

- Every part carries `data-slot` (`data-slot="popover-content"`) [12], [16].
- No `forwardRef`; props are `React.ComponentProps<...>`. New projects start on Tailwind v4 and
  React 19. `tw-animate-css` replaces `tailwindcss-animate` [12].
- **Skin as named classes.** Components carry classes such as `cn-popover-content`; each visual
  style (Vega, Nova, Maia, Lyra, Mira, Luma, Rhea, Sera) defines them once, with `@apply`, in its own
  CSS file [18], [3].
- **One state vocabulary across bases.** `@custom-variant data-open` matches both Radix's
  `[data-state="open"]` and Base UI's `[data-open]`; the same for `closed`, `checked`, `unchecked`,
  `selected`, `disabled`, `active` [17]. React Aria parts use `data-entering`/`data-exiting` and
  their own `-aria` classes [18].
- Base UI composes with a `render` prop instead of `asChild` [2].

**Finding:** shadcn arrived at the split UDesign already uses for the static twin: named classes
carry the skin, the base library carries the behaviour. UDesign's `ud-*` classes could become the
skin of the React components too, so one class list serves both (a proposal, not tested).

## 2. Primitive libraries

### 2.1 Status

| | Radix Primitives | Base UI | React Aria Components | Ark UI |
|---|---|---|---|---|
| Maintainer | WorkOS [28] | MUI; "from the creators of Radix, Floating UI, and Material UI" [28] | Adobe [30] | Chakra team [36] |
| Latest | `radix-ui` 1.8.4 (2026-12-07) | 1.9.0 (2026-10-09) | 1.23.0 (2026-12-02) | 5.40.3 (2026-12-10) |
| Cadence | No releases Aug 2025 to Jun 2026 [27]; then Jun and Jul 2026 [27], 1.8.2 to 1.8.4 on Dec 4 to 7 [41], commits on 2026-12-11 (slider, popover, portal) [28] | Monthly since 1.0.0 on 2025-12-11 [21] | Regular; 1.22.1 Oct 9, 1.23.0 Dec 2 [41] | Several a month [36] |
| Open issues / PRs | 140 / 109 [28] | 323 / 177 [28] | 579 / 161 (whole react-spectrum monorepo) [28] | 1 / 2 [28] |
| GitHub stars | 19.8k | 11.6k | 16.1k | 5.5k |
| shadcn base | Yes | Yes, the default | Yes | No |
| Frameworks | React | React | React | React, Vue, Solid, Svelte; its Zag machines also run in plain JS [37] |
| Widgets | About 30; **no combobox, date picker or drawer** (`packages/react` in [28]) | 37 components + 4 utilities; no calendar or date picker [22] | "Over 50" [30] | Broadest set, including date picker and drawer (preview) [36] |

Radix's combobox request (#1342, 995 reactions) was closed in January 2025 with no primitive shipped [29].

### 2.2 Coverage for what UDesign needs

| Need | Radix | Base UI | React Aria | Ark |
|---|---|---|---|---|
| Menu, context menu | Dropdown Menu, Context Menu, Menubar | Menu, Context Menu, Menubar, Navigation Menu, Toolbar [22] | Menu with submenus [30] | Menu, with `initialFocusEl`/`finalFocusEl` [36] |
| Popover | Yes | Popover, Preview Card [22] | Popover [30] | Popover [36] |
| Combobox with search | None (shadcn used Popover + cmdk) | Combobox: multiple, chips, groups [57]; `createItems` (1.8.0) [21]; 10,000-item virtualised demo on TanStack Virtual [25], [56] | ComboBox [30] | Combobox, `loading` prop (5.40.0) [36] |
| Command menu | None (cmdk) | Autocomplete for free text [25]; menu filtering in preview (1.9.0) [21]; no command palette demo [25] | Autocomplete + Menu, with a command palette example [32] | Not checked |
| Date picker | None | None [22] | DatePicker, Calendar, date segments, 13 calendar systems, 30+ languages [30] | Date Picker [36] |
| Toast | Toast (shadcn dropped its wrapper for Sonner [20]) | Actions, status types, promises, stacking, swipe to dismiss [4] | `UNSTABLE_Toast`; landmark region, F6 to reach it [33] | Toast [36] |
| Tooltip | Yes | Yes | Yes | Yes |
| Dialog, sheet | Dialog | Dialog, Alert Dialog [22] | Modal, Dialog [30] | Dialog [36] |
| Drawer (bottom sheet) | None (vaul) | Stable since 1.3.0: swipe, snap points, nested drawers, `VirtualKeyboardProvider` [21], [24] | None (shadcn's Aria base uses Base UI's Drawer [16]) | Preview [36] |
| Focus, scroll lock | `FocusScope`, `react-remove-scroll` (seen in the measured bundle) | Its own copy of Floating UI's `FloatingFocusManager`, own scroll lock (seen in the measured bundle) | `FocusScope` | Zag `focus-trap`, `remove-scroll` packages |
| Pending button | No Button primitive (`Slot`) | Button `focusableWhenDisabled`: "focus remains on the button while it is disabled" [26] | Button `isPending`: stays focusable, otherwise disabled, announced [35] | Not checked |

Note for rule 3 (`<Button pending>`): today's `Button` sets native `disabled` while pending
(`registry/new-york/ui/button.tsx:50`), which takes it out of the tab order. Base UI's
`focusableWhenDisabled` and React Aria's `isPending` both keep the focus on the button that waits.

### 2.3 Bundle size (measured here)

KB after minify and gzip. React excluded. One widget = the library's whole namespace for it (every
part), so each figure is an upper bound for that widget; widgets share code, which the last row shows.

| Widget | Radix 1.8.4 | Base UI 1.9.0 | React Aria C. 1.23.0 | Ark 5.40.3 |
|---|---|---|---|---|
| Dialog | **15.0** | 23.3 | 28.1 | 21.7 |
| Popover | **25.2** | 40.2 | 31.5 | 32.2 |
| Menu | **32.4** | 60.1 | 50.6 | 35.2 |
| Tooltip | 20.1 | 33.2 | **19.4** | 22.5 |
| Select | **32.6** | 44.4 | 57.7 | 35.0 |
| Tabs | **9.6** | 13.3 | not measured | not measured |
| Combobox | none | 50.8 | 61.4 | **35.9** |
| Dialog + Popover + Menu + Tooltip + Select + Tabs | **44.5** | 85.0 | 66.7 | 61.5 |

Others, same method: Base UI Toast 25.7, Drawer 37.8, Autocomplete 49.1; React Aria date picker set
75.8; react-day-picker 9.13 (with date-fns) 19.8; cmdk 18.6 (includes its Radix Dialog); sonner 9.5;
TanStack Table 8.21 core set 14.1; Zag machines alone (no adapter): combobox 29.0, menu 28.2,
toast 12.0, tabs 6.5.

- **Method:** packages installed with `npm --ignore-scripts` in a scratch folder; esbuild 0.27.2,
  `--bundle --minify --format=esm`, `NODE_ENV=production`, React external, gzip level 9.
- **Why Base UI is heavier:** `esbuild --analyze` on its Menu shows Floating UI's interaction hooks
  vendored inside it (`FloatingFocusManager`, `useDismiss`, `useListNavigation`, `safePolygon`) plus
  `@floating-ui/dom` and `@floating-ui/core`.
- **Scale:** about 40 KB more than Radix for six widgets. Small next to GlobalVision's tiptap,
  BlockNote, deck.gl and Recharts. Worth watching on Boutique's participant pages, which run on phones.

### 2.4 At 375px on a touch screen

Issue counts are open issues matching "touch OR mobile OR ios OR android" in GitHub search [28].
They are keyword hits, not triaged bugs.

- **Radix (28 hits):** Dropdown Menu opens on touch `pointerdown`, so a scroll that starts on the
  trigger opens the menu (#4221, opened 2026-10-16; #1912, open since 2023). Select reopens on a
  second tap instead of closing (#4274, 2026-11-06) [29]. No drawer.
- **Base UI (62 hits):** Drawer built for phones: swipe to dismiss, snap points, and
  `VirtualKeyboardProvider` keeps a focused field above the software keyboard [24]. Toast swipes away
  [4]. On iOS 26+ Safari, backdrops need `position: absolute` and `body { position: relative }` [23].
  Touch bugs still arrive, for example #6498 (2026-12-09): a late mousedown after a tap reopens a
  dismissed combobox list [28].
- **React Aria (90 hits, whole monorepo):** `usePress` normalises mouse and touch and cancels a press
  when the page scrolls [34]; "Mobile ready" [30]. No drawer.
- **Ark (0 hits in Zag):** Drawer is still preview [36]. A low count may reflect how fast the team
  closes issues, not fewer bugs (unverified).

### 2.5 Verdict per library

- **Radix:** cheapest to keep, and active again since June 2026. But it has no combobox, drawer or
  date picker, shadcn deprecated its toast wrapper, and shadcn's new work lands on Base UI first.
- **Base UI:** fills every gap UDesign has except dates. shadcn's default, by the Radix and Floating
  UI authors, released monthly. Costs bundle size and a codebase one year past 1.0.
- **React Aria:** best for dates, i18n, drag and drop, and press handling. Heaviest; Toast is still
  `UNSTABLE_`; a different API shape (render props, own state attributes); shadcn's Aria base lacks
  menubar, navigation menu and toast.
- **Ark:** widest widget set, and the same state machines run without React. Not a shadcn base, so
  adopting it means leaving the registry format the whole system ships through.

## 3. Supporting libraries for data-heavy screens

| Library | Latest | Health (GitHub, 2026-12-11) | shadcn wraps it in | GlobalVision today | For UDesign |
|---|---|---|---|---|---|
| TanStack Table | 9.3.1 (2026-10-12); 9.0.0 on 2026-08-04 [41] | Active; 104 open issues + PRs [28] | Data Table [57] | `^8.21.3`, 5 files (`components/leads/data-table/*`, xkeyscore) | Adopt v9 in a registry `data-table`. Move v8 code through `useLegacyTable`, a deprecated shim [39] |
| TanStack Virtual | 3.14.34 (2026-12-10) [41] | Active; 88 open | Nothing (no base lists it [16]) | Not used | Adopt for long lists. Base UI's guide: memoise up to about 1,000 items, virtualise past that or on weak hardware [25] |
| cmdk | 1.1.1 (2025-03-14) [41] | **Dormant:** last push 2025-10-29, 92 open [42] | Command, Base UI and Radix bases [16] | 11 files, plus `suggest-combobox` (7 files) | Keep under Command for now. Build new pickers on Base UI Combobox or Autocomplete |
| sonner | 2.0.8 (2026-08-09) [41] | Maintained, slow; 100 open | Sonner, all three bases [16] | Imported directly in 42 files | Keep. Wrap once as a registry `toaster` |
| vaul | 1.1.2 (2024-12) [41] | "This repo is unmaintained" [38] | Drawer, Radix base only [16] | Not used | Do not adopt. Base UI Drawer |
| Floating UI | `@floating-ui/dom` 1.8.0, `@floating-ui/react` 0.27.20 (2026-07) [41] | Active; 103 open | Inside Base UI (vendored) and Radix | Indirect only | No direct dependency. Static pages use CSS anchor positioning |
| react-day-picker | 10.0.2 (2026-09-30); 10.0.0 on 2026-05-08 [41] | Active; 30 open | Calendar, Date Picker (Base UI and Radix bases) [16], [57] | `^9.13.0` in `calendar` and `date-picker` (6 files) | Keep; move to v10: `@daypicker/react` is the preferred name, v9's deprecated props are gone [40] |
| Embla | not checked | not checked | Carousel [57] | Not used | Not adopted: D-54 says build no other carousel. Swiper stays (14.3.0 pinned; 14.5.0 is out [41]) |

TanStack Table v9 in short [39]: `useReactTable` becomes `useTable`; every table declares its
`features` through `tableFeatures()`; row models become factories (`createSortedRowModel()`); state is
read from `table.state`, `table.store` or per-slice atoms; it claims a start at "about 5kb".

## 4. The platform for static pages (UDesign Pages has no React)

### 4.1 Browser support

| Feature | Chrome | Firefox | Safari and iOS | Status | Source |
|---|---|---|---|---|---|
| `<dialog>`, `showModal()` | 37 | 98 | 15.4 | Baseline widely available since 2024-09-14 | [58] |
| `<dialog closedby>` (light dismiss) | 134 | 141 | Not supported (listed to 27.3) | Limited | [48] |
| Popover API (`popover`, `popovertarget`) | 116 | 125 | 17; iOS 18.3 | Baseline since 2025-01-27 | [43] |
| Invoker commands (`commandfor`, `command`) | 135 | 144 | 26.2 | Baseline since Dec 2025 (MDN) | [46] |
| CSS anchor positioning | 125 partial, 157 full | 147 partial, 162 full | 26.0 partial, 27 full | **Baseline since 2026-12-08** | [45] |
| Customizable select (`appearance: base-select`) | 135 | No | 27 | Limited | [47] |
| Interest invokers (`interestfor`) | 149 | No | No | Chromium only | [49] |
| `:has()` | 105 | 121 | 15.4 | Widely available since 2026-06-19 | [50] |
| Container size queries | 105 | 110 | 16 | Widely available since 2025-08-14 | [51] |
| `@starting-style` (enter motion) | 117 | 129 | 17.5 | Baseline since 2024-08-06 | [52] |
| `<details name>` (one open at a time) | 120 | 130 | 17.2 | Baseline since 2024-09-03 | [53] |
| CSS carousels (`::scroll-marker`) | 135 | No | No | Chromium only | [54] |

- UDesign Pages is opened by clients on phones, mostly iPhones (an assumption: no analytics checked).
  An iPhone below iOS 26.2 has no `commandfor`; one on iOS 26 has only partial anchor positioning.
- Popover facts [44]: the invoker becomes the popover's implicit anchor (`position-area` uses it with
  no extra CSS); closing with Escape returns the focus to the invoker; `popover="manual"` allows
  several open at once and has no light dismiss; `popover="hint"` falls back to `manual`; the invoker
  exposes the expanded state itself; add `aria-haspopup` only when building a widget pattern.

### 4.2 What each static twin can be built on

| Twin | Platform base | JavaScript still needed | Notes |
|---|---|---|---|
| Dialog, sheet | `<dialog>` + `showModal()`, opened by `commandfor` + `command="show-modal"` | A click handler as fallback below Safari 26.2; a backdrop click handler, since `closedby` is not in Safari | UDesign Pages already uses `<dialog>`: the gallery's full view (`ud-gallery.js`), a filter dialog, a font dialog |
| Popover | `popover` + `popovertarget` (back to Safari 17), placed with `position-area`; `@starting-style` for the open motion on `--motion-*` roles | None | Where anchoring is partial, a fixed bottom placement on phones avoids it |
| Menu | An `auto` popover holding `role="menu"` | Roving focus with the arrow keys, Home, End, typeahead | Escape and light dismiss come from the platform |
| Tabs | None native | `role="tablist"`, arrow keys, `aria-selected` | `<details name>` gives a no-JS accordion, not tabs |
| Combobox | None native. Customizable select styles a list but cannot filter and is not in Firefox [47] | Input, listbox in a popover, filtering, `aria-activedescendant` | Zag's combobox machine via `@zag-js/vanilla` [37] is 29.0 KB gzip alone (measured), four times the whole gallery bundle |
| Toast | `popover="manual"` in the top layer, inside a `role="status"` region that exists before its words (D-51) | Queue, timeout, dismiss | Undo is a button inside the toast |
| Select | `NativeSelect`, with `appearance: base-select` as progressive enhancement | None | WebKit's rule: every option keeps its text [47] |
| Tooltip | Avoid on touch. `interestfor` is Chromium only [49] | | Visible text or a popover opened by a press |

- **Web components:** page selectors do not reach inside a shadow root [55], so `ud-*` classes would
  not style shadow internals. Custom properties do inherit across the boundary (standard CSS
  inheritance, not re-checked today). If custom elements are used, use them in the light DOM as wiring
  only (start-up in `connectedCallback`), with `ud-*` markup and skin unchanged.
- **Shape:** each twin's behaviour in a small TS module in `js/`, built to `dist/` like
  `ud-gallery.js`, sharing a `*-core.ts` with the React component where the behaviour is the same.

## 5. What UDesign already depends on

### 5.1 This repository

- **Toolchain** (`package.json` devDependencies): React `^18.3.1`, Tailwind `^3.4.10`, shadcn CLI
  `^3.5.0`, lucide-react `^0.435.0`, Swiper `14.3.0`, Vite 8, Vitest 4, Playwright, axe-core.
- **Primitives:** 8 Radix packages: `react-checkbox`, `react-dialog`, `react-select`,
  `react-slider`, `react-slot`, `react-switch`, `react-tabs`, `react-tooltip`.
- **`registry.json`:** of 36 items (plus `core`), 21 have no npm dependency. 13 use Radix: button,
  badge, skeleton and pressable (`Slot`), select, checkbox, switch, slider, dialog, sheet, tooltip,
  tabs, task-check. `native-select` uses lucide only; `gallery` uses `swiper@14.3.0`. lucide-react is
  unpinned in the registry.
- **Radix-shaped code:** `forwardRef` in 35 of 37 files; `asChild` in 5 (badge, button, pressable,
  select, skeleton); 23 `data-state` selectors (checked, unchecked, active, selected); `data-slot` in
  only 12 of 37 files.
- **Gap with consumers:** the apps run React 19 and Tailwind 4 (GlobalVision `^19.2.8` and `^4`;
  Boutique `19.3.1`, Tailwind `4.3.3`, shadcn `4.22.1`). Latest: shadcn 4.24.1, Tailwind 4.3.5,
  lucide-react 1.90.0 [41].
- **Decisions tied to Radix internals:** D-43 picks `NativeSelect` for dense grids because an open
  Radix Select sets `pointer-events: none` and a scroll lock on `<body>`. D-45 registers
  `--removed-body-scroll-bar-size`, the variable of Radix's scroll lock. Base UI uses its own scroll
  lock (seen in the measured bundle). Both need re-measuring under any new base.

### 5.2 GlobalVision

- **Stack:** Next 16.3, React 19.2.8, Tailwind 4, `tw-animate-css`. `components.json`: style
  `new-york`, base colour `stone`, registries `@udesign` (pinned `v3.8.0`) and `@aceternity`.
- **Beyond the registry:** 19 `@radix-ui/*` packages, `cmdk` 1.1, `sonner` 2.0.7, `react-day-picker`
  9.13, `@tanstack/react-table` 8.21, `input-otp`, `recharts` 2.15, `motion` 12, `date-fns` 4,
  `react-hook-form` + `zod`, tiptap 3, BlockNote (with `@blocknote/shadcn`), `next-themes`.
  No virtualisation library.
- **`components/ui`:** 55 files, 34 with `data-slot`. Not in the registry: accordion, alert-dialog,
  attachment, breadcrumb, bubble, calendar, chart, collapsible, command, committed-input,
  confirm-dialog, date-picker, dropdown-menu, input-group, input-otp, label,
  minimal-tiptap-editor, popover, progress, scroll-area, separator, sidebar, sonner,
  suggest-combobox (Popover + Command), time-picker, toggle, toggle-group.
- **How often app code imports each** (files): select 52, dialog 40, table 25, dropdown-menu 22,
  confirm-dialog 21, popover 17, scroll-area 17, tabs 16, field 12, command 11, toggle-group 10,
  tooltip 9, sheet 7, alert-dialog 7, suggest-combobox 7, sidebar 5, date-picker 4, calendar 2.
  `sonner` is imported directly in 42 files.
- **Radix API in app code:** `asChild` in 110 files; `data-[state=...]` 185 times.

### 5.3 Boutique and UDesign Pages

- **Boutique:** the same 8 Radix packages, pinned exactly (dialog 1.3.1, select 2.4.1, and so on),
  Swiper 14.3.0, lucide-react 1.61.0, design system `v3.7.1`.
- **UDesign Pages:** static HTML, copies the design system at `v3.6.0`; already uses native
  `<dialog>` in three places: the gallery's full view (`public/design-system/v3.6.0/ud-gallery.js`),
  a filter dialog (`scrapers/hpgbrands/generate_full_catalog.py`) and a font dialog
  (`public/019d0d36-801e-77a9-b192-0bdee8e94a10/index.html`).

## 6. Recommendation

**Standardise v4.0.0 on Base UI as the single primitive base, inside shadcn CLI 4 conventions, with
the libraries shadcn's Base UI base already wraps (cmdk, sonner, react-day-picker, TanStack Table),
TanStack Virtual for long lists, and the web platform for the static twin.**

| Layer | Standard | Replaces | Why |
|---|---|---|---|
| Registry format | shadcn CLI 4; keep the `@udesign` namespace; tokens, fonts and `core` also offered as one `registry:base` | CLI 3.5 | One install for the whole system [7], [9] |
| Source conventions | React 19, Tailwind 4, no `forwardRef`, `data-slot` on every part, `data-open:`-style variants that accept both Radix and Base UI attributes | `forwardRef`, raw `data-state` | Matches shadcn [12], [17]; lets Radix and Base UI parts live side by side during the move |
| Primitives | `@base-ui/react` 1.x | 8 Radix packages here, 19 in GlobalVision | shadcn's default [2]; brings Combobox, Autocomplete, Drawer, Toast, Toolbar, Number Field, OTP Field [22]; shadcn's Radix Combobox already uses it [16] |
| Command menu | cmdk through shadcn's Command; Base UI menu filtering when it leaves preview | | cmdk is dormant [42]; [21] |
| Toast | sonner | | 42 call sites; maintained; in every base. Base UI Toast is the fallback |
| Dates | react-day-picker 10 | v9 | What shadcn's Calendar wraps [40], [57] |
| Tables, lists | TanStack Table 9 + TanStack Virtual 3 | Table 8 | [39], [25] |
| Icons | lucide-react pinned to one 1.x minor in the registry | Unpinned | Consumers range from 0.542 to 1.61 |
| Gallery | Swiper, per D-54 | | No change |
| Static twin | `<dialog>`, Popover API with `popovertarget`/`commandfor`, anchor positioning, `<details name>`, `base-select` as enhancement, small TS modules in `dist/` | | Baseline features (4.1); no React on UDesign Pages |

Proposal to test in the showcase: below `md`, menus, comboboxes and pickers open as bottom sheets
(Base UI Drawer in React, `<dialog>` in static HTML), which also avoids partial anchor positioning
on older iPhones.

What it gives the Linear and GitHub style of tracking:

| Pattern | Foundation |
|---|---|
| Cmd+K command menu | Command (cmdk), later Base UI menu filtering |
| Assignee, label and filter pickers with search and several picks | Base UI Combobox with chips |
| Right-click on a row | Base UI Context Menu |
| Keyboard hints | shadcn Kbd |
| Long issue lists, table views | TanStack Virtual, TanStack Table 9 |
| Undo after an action | sonner toast with an action |
| Detail panel on a phone | Base UI Drawer |
| Due dates | react-day-picker 10 |

**Why not the others:**
- Stay on Radix: the cheapest, but every gap above stays open and two of its answers (vaul, cmdk)
  are unmaintained or dormant.
- React Aria: strongest on dates and accessibility, but the heaviest, Toast unstable, and a third API
  shape for every consumer. Keep it in mind for a date-heavy screen only.
- Ark: would mean leaving the shadcn registry format.

### Migration cost

| Where | Work | Scope |
|---|---|---|
| This repo | Rebuild the 13 Radix-backed items on Base UI; move all 37 files to React 19 conventions; toolchain to Tailwind 4, React 19, shadcn 4; update component tests, contrast tests and 375px e2e; re-measure D-43 and D-45 | Every changed component is a showcase page Kaleb approves in both themes and at 375px |
| New registry items | dropdown-menu, context-menu, popover, combobox, command, drawer, toaster, calendar, date-picker, data-table, kbd, button-group, input-group, item, scroll-area, toggle-group, alert-dialog | About 17, most already exist in GlobalVision as shadcn copies |
| GlobalVision | Swap `components/ui` copies for registry items; `asChild` in 110 files becomes `render`; 185 `data-[state=...]` selectors (the custom variants keep most working); TanStack Table v8 to v9 (5 files); react-day-picker v10 (6 files) | Largest consumer. Can go one component per commit, as shadcn's skill does [2] |
| Boutique | 8 Radix packages, about 59 TSX files | Small |
| UDesign Pages | No React change; adopt new static modules page by page | Small |

Time is not estimated here: the gate is Kaleb's showcase review, not the code.

### Risks

1. **Bundle size:** 85.0 KB gzip for six Base UI widgets against 44.5 for Radix (measured). Watch
   Boutique's participant pages on phones.
2. **Behaviour drift:** some changes compile but act differently; shadcn flags them for a person to
   decide [2]. Each needs a hands-on check.
3. **A younger library:** Base UI 1.0 is one year old, with 323 open issues, and touch bugs still
   arrive (#6498).
4. **Two libraries during the move:** GlobalVision ships Radix and Base UI together until it is done.
5. **Thin dependencies:** cmdk is dormant [42]; sonner has one maintainer.
6. **TanStack Table 9 is a new API;** its v8 shim is deprecated [39].
7. **iPhones:** `commandfor` needs Safari 26.2, full anchor positioning Safari 27, and `closedby`
   is not in Safari [46], [45], [48]. The static twin keeps small JS fallbacks.
8. **Pressed state:** Base UI documents only `data-disabled` on Button [26]. Rule 2 already uses CSS
   `:active`, so nothing changes, but no library hands it to us.

## Could not verify or finish

- React Aria's release dates per version (its releases page did not render); dates are from npm.
- What "partial" anchor positioning lacks in Safari 26 and Chrome before 157 (caniuse gives no note).
- `popover="hint"` browser support.
- Ark's Button pending support; React Aria's and Ark's Tabs size.
- Embla's status, and whether shadcn's React Aria base uses Embla.
- The iOS versions UDesign's clients actually run.
- Web Awesome as a ready-made web component set: search results say its combobox is a paid ("Pro")
  component; not opened, so unverified.

## Sources

1. https://ui.shadcn.com/docs/changelog
2. https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default
3. https://ui.shadcn.com/docs/changelog/2026-07-react-aria
4. https://ui.shadcn.com/docs/changelog/2026-07-toast
5. https://ui.shadcn.com/docs/components
6. https://ui.shadcn.com/docs/changelog/2025-10-new-components
7. https://ui.shadcn.com/docs/changelog/2026-03-cli-v4
8. https://ui.shadcn.com/docs/registry/namespace
9. https://ui.shadcn.com/docs/registry/registry-item-json
10. https://ui.shadcn.com/docs/registry/github and https://ui.shadcn.com/docs/changelog/2026-06-github-registries
11. https://ui.shadcn.com/docs/changelog/2026-02-blocks
12. https://ui.shadcn.com/docs/tailwind-v4
13. https://ui.shadcn.com/docs/changelog/2026-09-cn
14. https://ui.shadcn.com/docs/changelog/2026-05-shadcn-eject
15. https://ui.shadcn.com/docs/changelog/2026-07-dynamic-search
16. https://github.com/shadcn-ui/ui/tree/main/apps/v4/registry/bases (component files and `_registry.ts` per base, read through the GitHub API)
17. https://github.com/shadcn-ui/ui/blob/main/packages/shadcn/src/tailwind.css
18. https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/styles/style-vega.css
19. https://ui.shadcn.com/docs/components/base/drawer and https://ui.shadcn.com/docs/components/radix/drawer
20. https://ui.shadcn.com/docs/components/radix/toast and https://ui.shadcn.com/docs/components/radix/sonner
21. https://base-ui.com/react/overview/releases
22. https://base-ui.com/llms.txt
23. https://base-ui.com/react/overview/quick-start
24. https://base-ui.com/react/components/drawer
25. https://base-ui.com/react/components/autocomplete
26. https://base-ui.com/react/components/button
27. https://www.radix-ui.com/primitives/docs/overview/releases
28. GitHub repositories, read through the GitHub API (stars, open issues and PRs, last push, issue search): https://github.com/radix-ui/primitives, https://github.com/mui/base-ui, https://github.com/adobe/react-spectrum, https://github.com/chakra-ui/ark, https://github.com/chakra-ui/zag, https://github.com/emilkowalski/sonner, https://github.com/floating-ui/floating-ui, https://github.com/gpbl/react-day-picker, https://github.com/TanStack/table, https://github.com/TanStack/virtual
29. https://github.com/radix-ui/primitives/issues/1342, /issues/4221, /issues/1912, /issues/4274
30. https://react-aria.adobe.com/
31. https://react-aria.adobe.com/releases/v1-23-0
32. https://react-aria.adobe.com/Autocomplete
33. https://react-aria.adobe.com/Toast
34. https://react-aria.adobe.com/usePress
35. https://react-aria.adobe.com/Button
36. https://ark-ui.com/docs/overview/changelog
37. https://zagjs.com/guides/framework-adapters and https://www.npmjs.com/package/@zag-js/vanilla (1.49.2, 2026-12-10)
38. https://github.com/emilkowalski/vaul
39. https://tanstack.com/table/latest/docs/framework/react/guide/migrating
40. https://daypicker.dev/upgrading
41. https://registry.npmjs.org/ (package metadata for every version and date quoted)
42. https://github.com/dip/cmdk
43. https://web-platform-dx.github.io/web-features-explorer/features/popover/
44. https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using
45. https://web-platform-dx.github.io/web-features-explorer/features/anchor-positioning/ and https://caniuse.com/css-anchor-positioning
46. https://caniuse.com/wf-invoker-commands, https://developer.mozilla.org/docs/Web/API/Invoker_Commands_API, https://www.infoq.com/news/2026/01/html-invoker-commands
47. https://caniuse.com/wf-customizable-select and https://webkit.org/blog/18117/the-golden-rule-of-customizable-select/
48. https://caniuse.com/wf-dialog-closedby and https://web-platform-dx.github.io/web-features-explorer/features/dialog-closedby
49. https://caniuse.com/wf-interest-invokers
50. https://web-platform-dx.github.io/web-features-explorer/features/has/
51. https://web-platform-dx.github.io/web-features-explorer/features/container-queries/
52. https://web-platform-dx.github.io/web-features-explorer/features/starting-style/
53. https://web-platform-dx.github.io/web-features-explorer/features/details-name/
54. https://caniuse.com/mdn-css_selectors_scroll-marker
55. https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM
56. https://github.com/mui/base-ui/tree/master/docs/src/app/(docs)/react/components/combobox/demos/virtualized
57. https://ui.shadcn.com/docs/components/base/command, /base/combobox, /base/calendar, /base/data-table, /base/carousel, /aria/date-picker
58. https://web-platform-dx.github.io/web-features-explorer/features/dialog/
