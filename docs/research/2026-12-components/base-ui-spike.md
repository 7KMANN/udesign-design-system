# Base UI spike: Base UI popups inside today's Radix Dialog and Sheet (2026-12-12)

ECH-527, wave 0 item W0-35, the question in `wave-0-plan.md` section 6. Research only. Nothing
here is approved: the rule in section 4 becomes binding only through a decision record, and the
one class change it asks of `Dialog` is built as a showcase page first (`AGENTS.md`, "Changing
this repository").

- **Measured here** means measured in this spike, on 2026-12-11 and 2026-12-12, on Windows 11.
- **Read in the source** means read in the installed package, not measured.
- The spike ran in a throwaway folder outside this repository, because the overnight task allowed
  no repo change but this file. The plan's `?spike=base-ui` page, the devDependency and
  `tests/e2e/spike-base-ui.spec.ts` were therefore not added. Section 14 says how to rebuild it.

## 0. Verdict

**Pass, with a rule and one open WebKit touch question.** Wave 2 can build its new overlays on
Base UI and keep Radix `Dialog` and `Sheet` (roadmap 3.2 step 3), so wave 2 stays v4.1.0. The
WebKit question below is about the Base UI combobox itself, not about mixing it with Radix: it
happens with no dialog on the page, so moving `Dialog` and `Sheet` to Base UI would not answer it.

- Checks 1 to 7 pass for a Base UI Menu and a Base UI Combobox opened inside the registry
  `Dialog` and `Sheet`, in the **container setup**, when the wrapper also does two things on the
  Base UI side (section 4). Radix is not patched. They pass in Chromium and Firefox at 1280 with a
  mouse and at 375 with touch, and in WebKit at 1280 with a mouse.
- **WebKit at 375 with touch is not settled.** The menu passes. For the combobox, a tap on an
  option does not select it, in every setup and also on a plain page with no dialog at all; a
  control page without Base UI shows that this WebKit build sends no `click` after a `pointerdown`
  that was prevented, which Base UI does to keep focus in the input. Check 4 cannot be driven in
  this build (no `Touch` constructor, no wheel). Both need a real iPhone before wave 2 ships a
  combobox (section 13). The tap problem does not depend on the Radix dialog, which is the
  spike's question; check 4 is simply unmeasured there.
- The **body setup** (Base UI's default) fails checks 1 to 4 in every engine. With the two
  wrapper fixes that apply to it, it still fails check 1 for the menu and check 4 for the combobox.
- The bare container setup, the portal `container` prop and nothing else, fails check 3 in every
  engine: one Escape closes the popup and the dialog together.
- One visible defect is only partly caught by checks 1 to 7: a popup portalled into
  `DialogContent` is clipped by it, because `DialogContent` is centred with `translate` and
  scrolls (`overflow-y-auto`). The menu shows 160px of its 209px and its last item cannot be
  reached without scrolling inside the menu. The fix is a class change to `DialogContent` that
  measures to the same box in all three engines (section 3.5).
- Check 8: the spike's chunk is 153.3 KB gzip with React 19. Adding Base UI Menu, Combobox and
  Popover to today's Radix set costs 73.7 KB gzip (section 5).
- Also answered: one class list serves both bases in Tailwind 3 and 4 when written with brackets,
  `data-[state=open]:x data-[open]:x`. The plan's `data-open:x` form compiles in Tailwind 4 only
  (section 9).

## 1. What was built

| Part | Version |
|---|---|
| `@base-ui/react` (the package was renamed from `@base-ui-components/react`) | 1.9.0 |
| `@radix-ui/react-dialog`, as pinned in this repo | 1.1.19 |
| `@radix-ui/react-dialog`, latest, for comparison (section 11) | 1.3.4 |
| React, React DOM | 19.3.1 |
| Tailwind (with `@tailwindcss/vite`) | 4.3.5; 3.4.19 for the twin-class test only |
| Vite | 8.1.4 |
| Playwright; Chromium, Firefox, WebKit | 1.61.1; 149.0.7827.55, 151.0, 26.5 |
| `@axe-core/playwright` | 4.12.1 |
| esbuild, for the weights | 0.28.2 |

- **Hosts:** the registry `Dialog` and `Sheet`, copied unchanged from commit `919c047`,
  with the registry `Button`, `Input`, `Select`, `Tooltip` and `Spinner`. A Base UI `Dialog` was
  added as a reference host only.
- **Widgets:** a Base UI Menu (six items, one disabled, a separator), a Base UI Combobox (60
  garments, so the list scrolls), and a Base UI Popover. Each wrapper puts `data-slot` on every
  part and draws with our tokens only.
- **Tokens:** `dist/tokens.css` with `proposals/a-quiet-canvas/tokens.css` on top, operations
  profile, light and dark. One screenshot uses the presentation profile without A.
- **Setups**, each a URL parameter set on the spike page:

| Setup | What it does |
|---|---|
| body | Base UI's default: the popup portals to `<body>`. |
| body+pe+guard | body, plus `pointer-events: auto` on the positioner and the Escape guard. |
| container | the popup portals into the open `DialogContent` or `SheetContent` through Base UI's `container` prop. |
| container+guard | container, plus the Escape guard. |
| container+dialogguard | container, plus Radix's own documented `onEscapeKeyDown` on `DialogContent` instead of the guard. |
| container+fixed+guard | container+guard, plus `positionMethod="fixed"` on the positioner. |
| auto | the setup section 4 recommends: no `container` prop; the wrapper finds the dialog it sits in, portals there, positions `fixed`, and guards Escape. `DialogContent` is centred without `translate`. |

- **The checks** are the plan's, at 1280x800 with a mouse and at 375x812 with touch (`hasTouch`;
  `isMobile` in Chromium and WebKit, which Firefox does not support):
  1. Focus: opening moves focus into the popup, Arrow moves it, closing returns it to the trigger,
     the dialog stays open, Tab never leaves the dialog.
  2. Outside click: pressing an item or option runs it and does not close the dialog; a real
     mouse or touch press on a free part of the dialog closes the popup only.
  3. Escape: the first Escape closes the popup only, the second the dialog.
  4. Scroll lock: the combobox list scrolls by wheel at 1280 and by a touch drag at 375, and the
     page behind does not move. The menu is too short to scroll unless it is clipped.
  5. Accessibility tree: the popup and its items or options are in Playwright's snapshot.
  6. Axe on the dialog and the popup, compared with the dialog alone. A full-page axe was also
     recorded.
  7. No console error (warnings were recorded, none counted).

## 2. Results

Measured here, against a production build (`vite build`, then `vite preview`), with Radix Dialog
1.1.19. A cell says "pass" when checks 1 to 7 all pass for both widgets; otherwise it lists the
failed checks for the menu (M) and the combobox (C).

| Host | Setup | chromium-1280 | chromium-375-touch | firefox-1280 | firefox-375-touch | webkit-1280 | webkit-375-touch |
|---|---|---|---|---|---|---|---|
| dialog | body | M 1,2,3; C 2,3,4 | M 1,2,3; C 2,3,4 | M 1,2,3; C 2,3,4 | M 1,2,3; C 2,3,4 | M 1,2,3; C 2,3,4 | M 1,2,3; C 2,3,4? |
| dialog | body+pe+guard | M 1; C 4 | M 1; C 4 | M 1; C 4 | M 1; C 4 | M 1; C 4 | M 1; C 2,4? |
| dialog | container | M 1,3,6; C 3 | M 1,3,6; C 3 | M 1,3,6; C 3 | M 1,3,6; C 3 | M 1,3,6,7; C 3 | M 1,3,6; C 2,3,4? |
| dialog | container+guard | M 6 | M 6 | M 6 | M 6 | M 6 | M 6; C 2,4? |
| dialog | container+dialogguard | M 6 | M 6 |  |  | M 6 |  |
| dialog | container+fixed+guard | pass | pass | pass | pass | C 2 | C 2,4? |
| dialog | auto | pass | pass | pass | pass | pass | C 2,4? |
| sheet | body | M 1,2,3; C 2,3,4 | M 1,2,3; C 2,3,4 | M 1,2,3; C 2,3,4 | M 1,2,3; C 2,3,4 | M 1,2,3; C 2,3,4 | M 1,2,3; C 2,3,4? |
| sheet | body+pe+guard | M 1; C 4 | M 1; C 4 | M 1; C 4 | M 1; C 4 | M 1; C 2,4 | M 1; C 2,4? |
| sheet | container | M 1,3; C 3 | M 1,3; C 3 | M 1,3; C 3 | M 1,3; C 3 | M 1,3; C 3 | M 1,3; C 2,3,4? |
| sheet | container+guard | pass | pass | pass | pass | pass | C 2,4? |
| sheet | container+dialogguard | pass | pass |  |  | pass |  |
| sheet | container+fixed+guard | pass | pass | pass | pass | pass | C 2,4? |
| sheet | auto | pass | pass | pass | pass | pass | C 2,4? |
| base-dialog | body | pass | C 3 |  |  | pass |  |
| base-dialog | container+fixed+guard | M 1,6 | M 1,6; C 3 |  |  | M 6; C 1 |  |

`?` marks a check that could not be driven in that engine (section 13). Repeats: the WebKit 1280
cells for `auto` and `container+fixed+guard` are the last of three runs each; 23 of those 24 rows
passed, and the one failure (the `Dialog` combobox cell above: the list closed itself right after
it was reopened) did not come back in 30 isolated runs of the same steps.

Reading the table:

- **auto** and **container+fixed+guard** pass in every project but WebKit at 375 (see the verdict),
  apart from the one WebKit repeat noted above. **container+guard** passes in `Sheet` but fails
  axe for the menu in `Dialog`: the clipped menu scrolls, and axe flags a scrollable region
  (`scrollable-region-focusable`). For the same clipped menu WebKit logged "ResizeObserver loop
  completed with undelivered notifications" once (check 7 in the `container` row).
- **container** fails check 3 everywhere. Its check 1 failures for the menu are the same Escape
  closing the dialog before focus can return.
- **body** fails checks 1 to 4. **body+pe+guard** still fails check 1 for the menu and check 4 for
  the combobox.
- The **Base UI Dialog** rows are a reference for wave 5 only. There, Base UI's default (body)
  passes at 1280, and portalling into the dialog is wrong: the menu returns focus to the dialog,
  not to its trigger. At 375 in Chromium one Escape closes the combobox and the Base UI dialog
  together, so wave 5 has its own nesting check to make.

Not counted as product failures, all reproduced and explained:

- An earlier run against the Vite dev server had console errors in Firefox from Tailwind's file
  watcher reloading `index.css` mid-test. The production build removed them.
- In Chromium at 375, a touch drag sent through the DevTools protocol leaves Playwright's later
  taps in the same page dead. Check 4 now runs last; before that change most combobox rows failed
  check 5 there. Firefox and WebKit were not affected.
- Check 3 first waited a fixed 300ms after Escape. On a machine loaded by other test runs, WebKit
  sometimes had not finished the 150ms exit by then. It now waits for the popup to be hidden, up
  to 1.5s; the WebKit repeats above use that version.

## 3. What breaks, and why

### 3.1 Focus (check 1, body setup)

Radix `FocusScope` keeps focus in the dialog with a DOM test, `container.contains(event.target)`
(read in the source). A popup portalled to `<body>` is outside that container, so when the menu
moves focus into itself, Radix moves it straight back to the last focused element in the dialog.
Measured: after the menu opens, focus is on the trigger, so Arrow keys do nothing. The combobox
passes check 1 only because its focus stays on its input.

### 3.2 Pointer (check 2, body setup)

A modal Radix dialog sets `pointer-events: none` on `<body>`. A body-portalled popup inherits it,
so items take no click (measured: the popup's computed `pointer-events` is `none`, and the click
lands on the Radix overlay, which closes the dialog). Setting `pointer-events: auto` on the
positioner fixes the click. Radix detects outside presses through React's tree
(`onPointerDownCapture`), and a React portal stays inside that tree, so once the popup takes the
press (body with that fix, or any container setup) pressing an item does not close the dialog.

### 3.3 Escape (check 3, every setup without a guard)

Radix listens for Escape on the document in the **capture** phase; Base UI listens in the bubble
phase and in React's `onKeyDown` (read in the source). Radix sees the key first, closes the
dialog, and the popup goes with it. Two fixes measured, neither touching Radix:

- **The guard** (setups `+guard`, `auto`): the Base UI wrapper adds a `keydown` listener on
  `window` in the capture phase, which runs before Radix's, and calls `preventDefault()` while its
  popup is open. Radix dismisses only when the event is not already prevented; Base UI closes its
  popup either way. IME composition is skipped.
- **Radix's own prop** (setup `container+dialogguard`): `onEscapeKeyDown` on `DialogContent`
  calls `preventDefault()` when the event target is inside an open popup. This is the documented
  Radix API, but every consumer dialog has to carry it.

### 3.4 Wheel and touch scroll (check 4, body setup)

Radix's scroll lock (`react-remove-scroll`) cancels `wheel` and `touchmove` whose target is
outside the dialog. A body-portalled list is outside: measured, a wheel event on the list comes
back `defaultPrevented: true`, and the list's `scrollTop` stays 0. In the container setups the
same event is not cancelled and the list scrolls: by wheel in all three engines, by a touch drag
in Chromium, and with an uncancelled `touchmove` in Firefox (section 13 for WebKit at 375).

### 3.5 Clipping (container setups, check 6 in one case, visible in all)

`DialogContent` is centred with `left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2` and scrolls
with `overflow-y-auto` and a `max-h`. A popup portalled inside it is clipped by it:

- with Base UI's default `positionMethod="absolute"`, because the dialog is the scroll container;
- with `positionMethod="fixed"` too, because a transformed element (`translate` included) becomes
  the containing block of its `fixed` descendants.

Measured in Chromium at 1280x800 and 1280x520: the menu is 162px tall instead of 211px, it scrolls
inside (209px of content in 160px), and the last item is not under the pointer. With
`DialogContent` centred by `inset-0 m-auto h-fit` and no translate, plus `fixed` positioning, the
menu is 211px, can extend past the dialog's edge, and every item can be pressed.

The class change measures to the same box (x, y, width, height, and whether it scrolls) as today's
classes in Chromium, Firefox and WebKit at 1280x800, 375x812, 1280x420, 1280x240 and 375x300, with
one exception: WebKit at 375 places it at x 9.4 instead of 9.5, a tenth of a pixel. `Sheet` has no
transform once open and needs no change.

## 4. The rule for wave 2

For every new Base UI overlay (Popover, Menu, ContextMenu, Combobox and the pickers) while
`Dialog` and `Sheet` stay on Radix:

1. **Portal into the host.** When the popup's trigger sits inside an open dialog or sheet, the
   popup portals into that dialog's content element, not `<body>`. The wrapper does this itself:
   it renders a hidden marker in place, finds the nearest `[role="dialog"]` or
   `[role="alertdialog"]` above it, and passes that element as the portal `container`. A
   `container` prop on the wrapper overrides it. The cleaner build, once `DialogContent` and
   `SheetContent` are touched anyway, is a React context those two provide with their element; the
   DOM lookup stays as the fallback for Radix dialogs the registry does not own.
2. **Position `fixed`.** The positioner uses `positionMethod="fixed"`, so the dialog's scroll does
   not clip the popup.
3. **Guard Escape.** The wrapper's capture-phase guard from 3.3, in the wrapper, not in each app.
4. **Centre `DialogContent` without a transform.** `inset-0 m-auto h-fit` in place of the
   translate classes. Invisible (3.5), but it is a change to a shipped component, so it is built
   and shown like any other. It must stay true for any future dialog motion: animate it in, but leave
   no `transform`, `translate` or `scale` on the open dialog, since each of them clips a `fixed`
   popup the same way.

With the rule, the `auto` setup passed all seven checks in Chromium and Firefox at both sizes and
in WebKit at 1280 (section 2); WebKit at 375 is the open combobox question of section 13. Outside
a dialog, the same wrappers portal to `<body>` as Base UI intends.

Sketch of the two wrapper hooks, as built in the spike (React 19):

```tsx
function useEscapeGuard(enabled: boolean) {
  const ref = React.useRef<HTMLElement | null>(null)
  React.useEffect(() => {
    if (!enabled) return
    const view = ref.current?.ownerDocument.defaultView ?? window
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.isComposing) return
      if (ref.current?.hasAttribute("data-open")) event.preventDefault()
    }
    view.addEventListener("keydown", onKeyDown, { capture: true })
    return () => view.removeEventListener("keydown", onKeyDown, { capture: true })
  }, [enabled])
  return ref // goes on the Popup part
}

function useHostContainer(enabled: boolean) {
  const [host, setHost] = React.useState<HTMLElement | null>(null)
  const anchorRef = React.useCallback((node: HTMLSpanElement | null) => {
    setHost(enabled && node ? node.parentElement?.closest<HTMLElement>('[role="dialog"], [role="alertdialog"]') ?? null : null)
  }, [enabled])
  const anchor = enabled ? <span ref={anchorRef} hidden data-slot="portal-anchor" /> : null
  return { anchor, host } // render {anchor}, then <X.Portal container={container ?? host ?? undefined}>
}
```

## 5. Weight (check 8)

Method of `foundations.md` 2.3: esbuild `--bundle --minify --format=esm`, production, React
external, gzip level 9. KB is 1,024 bytes. Measured here.

**Library entry points, every part of the widget:**

| Widget | Radix, gzip KB | Base UI 1.9.0, gzip KB |
|---|---|---|
| Dialog | 11.7 (1.1.19), 15.0 (1.3.4) | 23.6 |
| Menu | 38.6 (`react-dropdown-menu` 2.2.4) | 61.2 |
| Popover | 25.3 (1.3.4) | 40.8 |
| Select | 27.0 (2.3.3) | 45.3 |
| Tooltip | 17.2 (1.2.12) | 33.8 |
| Combobox | none | 51.9 |

**Our wrappers, as an app imports them:**

| Wrapper | gzip KB |
|---|---|
| registry `Dialog` / `Sheet` / `Select` / `Tooltip` | 14.1 / 14.2 / 29.5 / 17.4 |
| spike Menu / Combobox / Popover / Base UI Dialog | 60.9 / 53.3 / 40.9 / 25.7 |

**Sets an app would ship:**

| Set | gzip KB |
|---|---|
| A. Today: registry Dialog, Sheet, Select, Tooltip | 34.1 |
| B. Wave 2 as planned: A plus Base UI Menu, Combobox, Popover | 107.8 (+73.7) |
| C. The Radix road: A plus Radix DropdownMenu and Popover, no combobox | 70.6 |
| D. All six on Base UI | 100.3 |
| E. Base UI Menu, Combobox, Popover alone | 83.3 |

- Running two libraries costs about 7.5 KB more than moving all six to Base UI (B against D),
  mostly because Base UI's floating, focus and dismiss code is shared by its parts and paid once.
- Against the Radix road, wave 2 costs 37.2 KB more (B against C), and C has no combobox.
- The spike's whole chunk, React 19 included: 489.0 KB minified, 153.3 KB gzip; 161.1 KB with
  Radix Dialog 1.3.4. CSS 5.6 KB gzip.
- Roadmap 3.4 counts about +40 KB for six widgets on Base UI against the same six on Radix. Wave
  2's mixed set costs +73.7 KB over today because it adds three widgets today's set does not have,
  and +37.2 KB over the Radix road, which has no combobox.

## 6. Scroll lock and D-45

Read in the source (`@base-ui/utils/useScrollLock`), confirmed in Chromium 149 on a page of 3,823
elements built like the D-45 measurement:

- **Base UI sets no custom property.** D-45's `@property --removed-body-scroll-bar-size`
  registration does not apply to it and is not needed for it.
- What it writes instead depends on the scrollbars:
  - overlay or hidden scrollbars (phones, macOS by default): `overflow: hidden` on the page's
    scrolling element. Measured: a menu open and close restyled 71 elements, no full-page pass.
  - classic scrollbars (Windows default, 15px): `scrollbar-gutter: stable` inline on `<html>` plus
    `overflow: hidden`. Measured: **two full-page style passes** per open and close, 3,827
    elements each, 17 to 18 ms each, 7,711 restyled in all. Writing any inline style on `<html>`
    alone restyles 1 element; writing `scrollbar-gutter` there restyles 3,814 (19.8 ms).
  - Radix Select on the same page and scrollbars: 72 to 76 restyled, no full pass, D-45's property
    holding.
- **Inside a Radix dialog** Base UI's lock leaves `<html>` and `<body>` alone: it sees the page is
  already locked by `react-remove-scroll` and waits.
- Which popups lock: `modal` defaults to `true` for Menu and Select, `false` for Combobox and
  Popover.
- Mitigations, both visible, so each is a decision: a stylesheet rule `html { scrollbar-gutter:
  stable }` (measured: the inline write then restyles 1 element and a menu cycle has no full
  pass; but every page reserves the scrollbar's width even when it does not scroll), or menus
  with `modal={false}` by default (the page keeps scrolling under an open menu). Wave 2's D-45
  extension should pick one; roadmap section 5 already expects it ("D-45 extended if Base UI's
  lock uses another property").

## 7. Motion hooks

Base UI gives the popup `data-starting-style` on the first frame and `data-ending-style` while
closing, keeps it mounted until its transitions end, and sets `--transform-origin` on the popup
from the side it opened on. That is enough to follow `docs/motion-contract.md` with classes only:

```text
origin-[var(--transform-origin)] transition-[opacity]
duration-[var(--motion-duration-standard)] ease-[var(--motion-easing-enter)]
data-[starting-style]:opacity-0 data-[ending-style]:opacity-0
data-[ending-style]:duration-[var(--motion-duration-fast)] data-[ending-style]:ease-[var(--motion-easing-exit)]
```

Measured in all six projects for Menu, Combobox and Popover (36 runs, all passed): enter 0.25s
on `cubic-bezier(0, 0, 0.2, 1)`, exit 0.15s on `cubic-bezier(0.4, 0, 1, 1)`, all four attributes
seen in order (`data-starting-style`, `data-open`, `data-ending-style`, `data-closed`). The popup
stays mounted through its exit and then unmounts: 108 to 373 ms after the Escape press returned,
read by polling on a loaded machine. With reduced motion the tokens drop to 0s, the popup unmounts
in 4 to 15 ms, and it still opens and closes.

Other hooks wave 2 can use: `data-side` and `data-align` on the popup, `--available-height` and
`--anchor-width` from the positioner (the combobox list uses `max-h-[min(18rem,var(--available-height))]`),
`data-highlighted` on the active item, `data-popup-open` on the trigger.

## 8. `data-slot`

- Every Base UI part takes a `data-slot` prop and renders it, positioner and popup included, so
  the plan's `data-slot` rule (section 4) carries over: the spike uses `menu-trigger`,
  `menu-positioner`, `menu-content`, `menu-item`, and the same pattern for `combobox-*` and
  `popover-*`.
- **Composition overwrites the inner slot.** Rendered on the server, `MenuTrigger` with
  `render={<Button />}` produces one `<button>` with the Button's classes, `type="button"`,
  `aria-haspopup="menu"`, and `data-slot="menu-trigger"`. The Button's own `data-slot="button"` is
  lost, because Base UI passes the part's props to the Button and the Button spreads them after
  its own slot. The same happens today with Radix `asChild` the other way round
  (`<DialogTrigger asChild><Button/></DialogTrigger>` keeps `button`).
- So a CSS rule keyed on `[data-slot="button"]`, such as proposal A's rule 7 (the focus ring
  offset), misses every Button used as a Base UI trigger. Wave 1 or wave 2 should key Button rules
  on something composition does not overwrite (a `data-variant` on Button, as shadcn's current
  Button writes, or the class), and keep `data-slot` for "which part is this".

## 9. One class list for both bases

Compiled with Tailwind 3.4.19 and 4.3.5. Measured here.

| Class | Tailwind 3 | Tailwind 4 |
|---|---|---|
| `data-[state=open]:x` | `[data-state="open"]` | same |
| `data-[open]:x`, `data-[popup-open]:x`, `data-[highlighted]:x`, `data-[starting-style]:x`, `data-[disabled]:x` | `[data-open]` and so on | same |
| `data-open:x`, `data-popup-open:x`, `data-checked:x`, `data-highlighted:x`, `data-starting-style:x`, `data-disabled:x` | nothing (no error) | `[data-open]` and so on |

- **Answer: yes.** Write the pair with brackets, `data-[state=open]:x data-[open]:x`: both
  Tailwind versions compile both halves, so the list works whichever base and Tailwind a consumer
  has. The plan's `data-open:x` works too, but only in Tailwind 4.
- The names differ by part. Radix writes `data-state="open"` on trigger and content; Base UI
  writes `data-popup-open` on the trigger and `data-open` on the popup. Checked is
  `data-state="checked"` against `data-checked`. `data-highlighted`, `data-disabled`, `data-side`
  and `data-align` are already the same in both. The spike's trigger class is
  `data-[state=open]:bg-[var(--interactive-pressed)] data-[popup-open]:bg-[var(--interactive-pressed)]`.

## 10. API shape for the registry wrappers

**Recommendation: `render`, not `asChild`, on every Base UI wrapper.**

- Base UI composes with `render`, an element (`render={<Button variant="secondary" />}`) or a
  function of props and state. Our forwardRef `Button` and `Input` work as render elements
  unchanged: measured, the trigger keeps the Button's classes, gets `type`, `aria-haspopup`,
  `aria-expanded`, the ref and the handlers; `ComboboxInput render={<Input />}` keeps the Input's
  look and gets the combobox roles.
- An `asChild` shim is three lines (`asChild ? render={children}`), and it renders the same markup
  (measured). It is not recommended: it is a second API that wave 5 has to remove again, it hides
  Base UI's function form of `render`, and roadmap 3.2 step 4 already says `asChild` becomes
  `render`. Between waves 2 and 5 consumers use `asChild` on Radix items and `render` on Base UI
  items; neither part's props declare the other's, so TypeScript should flag a mix-up (not
  checked here).
- Both directions compose, measured: `<Button asChild><MenuTrigger/></Button>` also gives one
  button with the menu's ARIA. Wave 2 docs should show the `render` form only.
- `className` on Base UI parts can be a string or a function of state; the wrappers accept both
  and merge our classes in front (the spike's `withBase`).
- Content wrappers take `container` (an element, a ref, or a shadow root, as Base UI accepts) and
  `positionMethod`, with the defaults of section 4, and pass `side`, `align` and `sideOffset` to
  the positioner.
- Base UI's `modal` defaults: Menu `true` (as Radix DropdownMenu), Combobox and Popover `false`.
  The wrappers should set `modal` on purpose, after the D-45 choice in section 6.

## 11. Radix Dialog 1.3.4

The repo pins 1.1.19, GlobalVision runs 1.1.15 and Boutique 1.3.1. `registry.json` names the
package without a version, so an app that adds `@udesign/dialog` today gets 1.3.4.

- Measured here, against a production build with Radix Dialog 1.3.4 in place of 1.1.19, for
  `body`, `body+pe+guard`, `container+guard` and `auto`, in Chromium at 1280 and at 375 with
  touch, Firefox at 1280 and WebKit at 1280 (64 runs): **the same pattern as 1.1.19**. The only
  differences are WebKit 1280 check 2 and check 7 flickers of the kind section 13 describes (the
  clipped menu in `container+guard` failed check 2 and logged the ResizeObserver message once).
- 1.3.x adds a branch registry to `FocusScope` and `DismissableLayer` (read in the source: the
  1.3.4 build carries `branchNodes`, 1.1.19 does not). It lets Radix layers portalled elsewhere
  count as inside. Base UI popups do not register with it, so the body setup still fails checks 1
  to 4.
- So the rule in section 4 does not depend on the Radix version, and nothing here asks the
  registry to move off 1.1.19. `registry.json` leaving the version open stays a separate
  question.

## 12. What wave 2 must know

- Build the rule in section 4 into the wrappers, so no app has to know it. Test every new overlay
  inside `Dialog` and `Sheet` with the seven checks, in three engines, at 1280 and 375 with touch.
  The roadmap's workbench page that opens every new overlay inside every old one is the place.
- `DialogContent`'s centring changes in the same release as the first Base UI overlay, or the
  first menu inside a dialog is clipped.
- Decide D-45's extension (section 6) before menus ship to long pages.
- Key Button style rules off something other than `data-slot` before Button is used as a trigger
  (section 8).
- Base UI's Escape guard is a small dependency on Radix's internal order (capture phase, and
  respecting a prevented event). A Radix upgrade must rerun check 3. The documented alternative,
  `onEscapeKeyDown` on `DialogContent`, fixed check 3 in every project it ran in (Chromium at 1280
  and 375, WebKit at 1280).
- Nested Base UI popups (a submenu, a picker inside a popover) were not tested; Base UI handles
  its own nesting, but the guard and the host lookup should be checked with them.
- The roadmap's "menus and pickers open as bottom drawers on phones" was not tested here; at 375
  the anchored popups worked by touch in Chromium and Firefox.

## 13. Open issues and limits

- **An iPhone check is needed before wave 2 ships a combobox.** In Playwright's WebKit on Windows
  at 375 with touch, a tap on a Base UI combobox option does not select it. A control page with no
  Base UI and no dialog shows why: a button whose `pointerdown` is prevented gets no `click` after
  a tap in this WebKit, while Chromium and Firefox send it, as the Pointer Events specification
  says. Base UI prevents `pointerdown` on combobox options (measured), which keeps focus in the
  input. Whether Safari on an iPhone behaves like this WebKit build is unverified. Menu items
  select by tap in the same build.
- Touch scrolling (check 4) at 375: Chromium used a real drag through the DevTools protocol, which
  scrolled the list 135px. Firefox (a 375px window with touch events; Firefox has no `isMobile`)
  was checked with a cancelable `touchmove`, which the lock did not cancel, plus a wheel. WebKit at
  375 could not be checked at all: its `Touch` constructor throws and mobile WebKit has no wheel.
  The lock's decision is the same JavaScript in every engine, but a native iPhone scroll is not.
- WebKit at 1280 showed rare check 2 failures under parallel load that did not come back in
  isolation: a popup closing itself right after it was reopened, and, for the menu, a press
  inside the dialog closing the dialog (each seen a few times across the WebKit reruns). Isolated,
  30 of 30 combobox reopen runs and 16 of 16 menu press runs passed, the press landing on the
  menu's backdrop as intended. Wave 2's own tests should repeat these steps in WebKit.
- The full-page axe run adds the `region` rule for body-portalled popups only (content outside a
  landmark). The container setups do not trigger it.
- GlobalVision ships its own shadcn `dropdown-menu` and `popover` (Radix) and `command` (cmdk)
  today; mixing those with Base UI popups on one screen was not tested.
- The spike runs React 19 and Tailwind 4; the registry still promises React 18 and Tailwind 3
  through v3.x (W0-Q6). Base UI 1.9.0 accepts React 17, 18 and 19 (its peer range), and nothing in
  the spike's wrappers needs React 19 except `ref` as a prop, which `forwardRef` replaces. Wave 2
  ships after v4.0.0 drops the promise in any case.
- Timebox: one night of the plan's two days.

## 14. How to rebuild it

The spike's folder is temporary. To rebuild it as the plan's `?spike=base-ui` page: install
`@base-ui/react` as a devDependency, copy the wrappers of section 4 with the classes of sections 7
and 9, and port these steps into `tests/e2e/spike-base-ui.spec.ts`:

1. For each host (`Dialog`, `Sheet`) and widget (Menu, Combobox), open the host, open the widget.
2. Check 1: read `document.activeElement` after open, after ArrowDown, after Escape; Tab six times
   with the popup closed and once open, each time asserting focus is inside `DialogContent`.
3. Check 2: press an item, then press a point of the host that no popup covers (computed from the
   bounding boxes; a locator click on the title fails because the modal menu's backdrop or the
   flipped list covers it).
4. Check 3: Escape twice, reading the popup and host state after each.
5. Checks 5 and 6 with the popup open: `getByRole` counts and `ariaSnapshot`; axe scoped to the
   host and the popup, against a baseline of the host alone.
6. Check 4 last: wheel on the list at 1280; at 375 in Chromium, `Input.dispatchTouchEvent` through
   a CDP session (a 150px drag; `Input.synthesizeScrollGesture` does not scroll in headless
   Chromium 149); then assert the page behind did not scroll.
7. Run against a production build: the dev server's CSS reloads add console errors in Firefox.
