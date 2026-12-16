# Wave 2 open issues: causes and fixes

Status: `PROPOSED`, merged into `docs/v2/DECISIONS.md` (the block "Wave 2 open issues
(fix/w2-open-issues)", after round 29) and `CHANGELOG.md` ("Unreleased: v4.1.0") on 2026-12-14, when
`fix/w2-open-issues` was merged into v4.2.0. Written 2026-12-13 for ECH-527 on `fix/w2-open-issues` (from
`4a8cd33`), by the agents that fixed the open issues of [`wave-2-approval.md`](wave-2-approval.md) section
4. Each agent appends its own section; the issue numbers are that list's. The records below are quoted as
the agents wrote them, with the Δ numbers the merge gave.

The Δ numbers, written as letters before the merge, now (wave 3's round ended at Δ-181; in the order of
the issues' numbers):

| Issue | Before the merge | In DECISIONS.md |
| --- | --- | --- |
| 1 | Δ-A | Δ-182 |
| 2 | Δ-B | Δ-183 |
| 3 | Δ-C | Δ-184 |
| 4 | Δ-F4 | Δ-185 |
| 5 | Δ-D | Δ-186 |
| 6 | Δ-S6 | Δ-187 |
| 7 | Δ-S7 | Δ-188 |
| 8 | Δ-S8 | Δ-189 |
| 10 | Δ-S10 | Δ-190 |
| 12 | Δ-S12 | Δ-191 |

## Issues 1, 2, 3 and 5: touch, engines and old browsers (agent "touch")

Branch `fix/w2-open-issues` (from `4a8cd33`), uncommitted. Logs, probes and traces:
`C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w2oi/touch/`. Every record
below is `PROPOSED`; the Δ numbers were the lead's to give (written Δ-A to Δ-D here before the merge,
now Δ-182, Δ-183, Δ-184 and Δ-186; see the mapping above).

### Issue 1: WebKit at 375, a tap on a Combobox or Picker option did not select

**Real-device check, 2026-12-15.** Kaleb tapped the Picker and Combobox options and the Picker backdrop on his Android phone over the network (`?component=picker` and `?component=combobox`): "both work on android now, keep going". iPhone is not tested (Kaleb tests on Android only).

**Cause, proved.** Base UI's `ComboboxItem` (1.9.0) calls `preventDefault()` on every option's
`pointerdown` (`onPointerDownCapture`), to keep the focus in the field. A probe that logs every event of
one tap (`scripts/probe.mjs`) shows Playwright's WebKit then sends `pointerdown`, `touchstart`,
`pointerup`, `touchend` and nothing else: no `mousedown`, no `mouseup`, no `click`, so Base UI's
`onClick` never commits. With only that one `preventDefault` swallowed (a capture listener on the
window, nothing else changed), the same tap sends `mousedown` (which Base UI's own `onMouseDown`
prevents, so the focus stays), `mouseup` (which Base UI skips, the press having started on the option)
and `click`, and the option is picked once: Combobox and Picker, inside a dialog. Chromium and Firefox
send the `click` either way, as the Pointer Events specification says; with the change they also send
the compatibility `mousedown` and `mouseup`, which Base UI handles as above (one pick, the focus in the
field). Whether Safari on an iPhone suppresses the click the same way is not proved here: unconfirmed
on a real device (Kaleb has no iPhone).

**Fix.** `tapSelects` in `registry/new-york/ui/combobox.tsx`, on the `onPointerDownCapture` of
`ComboboxItem` and of the Picker's options and create row. On a `touch` pointer it shadows
`event.preventDefault` for one call, the next one, which is Base UI's own handler in the same merged
chain (Base UI's `mergeProps` runs the caller's handler first), then puts the method back. Base UI
still records the press (`pointerDownItemRef`), so the `mouseup` path does not pick a second time. A
mouse, a pen and the keys are unchanged. No static twin (the static parts have no combobox). A Pencil
on an iPad (`pointerType` "pen") is left as Base UI made it: untested, unconfirmed.

**Files.** `registry/new-york/ui/combobox.tsx`, `registry/new-york/ui/picker.tsx`, `registry.json`
(the Combobox docs line), `public/r/combobox.json` and `public/r/picker.json` (by `npm run
build:registry`), `showcase/src/workbench/specs/combobox.tsx` (the rule line and the phone note no
longer call it open), `scripts/test-registry.mjs` (`tapSelects` joins `SHARED_HANDLERS`, so the
contract does not read it as a component; written by the "flakes" section).

**Tests.** `tests/e2e/overlay-nesting.ts`: the three `test.fixme` are gone. Check 2 now also asserts
that after a Combobox pick the focus is still in the field (why Base UI prevents the press), and that
after a press outside the Picker the focus is back on its trigger. The 7 WebKit tests at 375 (Combobox
in a dialog and a sheet, Picker in a dialog, a sheet and a drawer, Picker in a Popover in a dialog and
a sheet) fail on `4a8cd33`'s components (`widget-ran` stays "0") and pass with the fix.
`tests/components/touch-tap.test.tsx` (new, jsdom): a touch `pointerdown` on a Combobox option, a
Picker option and the create row is not prevented, a mouse and a pen one is; `tapSelects` swallows
one call only. All four fail on the old components and pass on the new.

**DECISIONS, Δ-182.**

> - **Δ-182 · A tap selects a Combobox or Picker option in WebKit (wave 2 open issue 1).** `PROPOSED`
>   (no visible change; amends D-79's Combobox and Picker, closes base-ui-spike.md section 13's tap
>   question as far as Playwright's WebKit shows). Base UI prevents the `pointerdown` on every option
>   to keep the focus in the field, and after a prevented `pointerdown` Playwright's WebKit sends no
>   `mousedown`, `mouseup` or `click` for a tap, so the option was never picked (measured event by
>   event). `tapSelects` (combobox.tsx), on each option's `onPointerDownCapture`, lets a touch
>   `pointerdown` through: it swallows the one `preventDefault` call Base UI's handler makes next,
>   which still records the press. Base UI's `onMouseDown` keeps the focus in the field, and its
>   `mouseup` path does not pick twice. A mouse, a pen and the keys are unchanged. The suite's three
>   `test.fixme` are real tests now, in Chromium, Firefox and WebKit. A real iPhone is unconfirmed.

**CHANGELOG, Unreleased: v4.1.0, Fixed.**

> - **A tap picks a Combobox or Picker option in WebKit** (Δ-182; wave 2 open issue 1): Base UI
>   prevented the option's press, and WebKit then sent no click for a tap. On touch the option lets the
>   press through; the focus stays in the field as before, and a mouse and the keys are unchanged.
>   Measured in Playwright's WebKit at 375px; a real iPhone is unconfirmed.

**CHANGELOG, For GlobalVision (replaces the first sentence of the line that starts "Do not move a
combobox or picker used on phones").**

> - A tap picks a Combobox or Picker option in Playwright's WebKit now (Δ-182); a real iPhone has not
>   confirmed it, so check one before a phone combobox (`suggest-combobox.tsx`, the address and search
>   inputs) moves.

### Issue 2: Firefox touch emulation, a tap on the Picker's backdrop did not close it

**Real-device check, 2026-12-15.** Kaleb tapped the Picker and Combobox options and the Picker backdrop on his Android phone over the network (`?component=picker` and `?component=combobox`): "both work on android now, keep going". iPhone is not tested (Kaleb tests on Android only).

**Cause, proved.** Base UI closes a combobox on a touch only at the `click` ("intentional", in
`AriaCombobox`), and a Menu on the touch itself ("sloppy"), before the focus moves: that is why the
Menu's backdrop closes. During the tap's compatibility `mousedown`, the browser moves the focus from
the Picker's popup to the dialog around it. `FloatingFocusManager` marks that `focusout` as "inside
the React tree" (`insideReactTree`) and clears the mark in a queued microtask; `useDismiss` ignores an
outside `click` while the mark is set. In Chromium and WebKit a microtask runs between the `mousedown`
and the `click`, so the mark is gone. In Playwright's Firefox it does not: a probe that queues a
microtask in each handler of one tap (`scripts/probe-microtask.mjs`) shows Firefox runs them all after
the `click`, Chromium and WebKit after each event. With Base UI's `useDismiss` instrumented, the
`click` reached it with `insideReactTree` true in Firefox and false in Chromium. A native tap runs a
microtask checkpoint after each listener (HTML's "clean up after running script"), so a real Firefox
for Android most likely closed it already: an emulation artifact, unconfirmed on a device.

**Fix.** The Picker's backdrop prevents its `mousedown` (`picker.tsx`), so a press on it no longer
moves the focus out of the popup; there is no `focusout` to mark, the `click` closes it, and the focus
returns to the trigger (`finalFocus`) as before. A mouse
press on the backdrop closed it on `pointerdown` already and still does.

**Files.** `registry/new-york/ui/picker.tsx`, `public/r/picker.json`, `scripts/test-registry.mjs` (the
"is modal" guard's regex takes the backdrop's props one to a line; written by the "flakes" section).

**Tests.** `tests/e2e/overlay-nesting.ts` check 2, Firefox at 375, Picker in a dialog, a sheet and a
drawer: fail on the old Picker (the popup stays, `toHaveCount(0)` times out), pass with the fix; the
`test.fixme` is gone. `tests/components/touch-tap.test.tsx`: the backdrop's `mousedown` is prevented
(fails on the old Picker).

**DECISIONS, Δ-183.**

> - **Δ-183 · A tap on the Picker's backdrop closes it in every engine (wave 2 open issue 2).**
>   `PROPOSED` (no visible change; D-85's backdrop). Base UI closes a combobox on a touch only at the
>   `click`. The tap's `mousedown` moved the focus out of the popup, which Base UI counts as a press
>   inside its tree until a microtask clears it; Playwright's Firefox runs no microtask between the
>   tap's `mousedown` and its `click` (measured), so it ignored the click. The backdrop prevents its
>   `mousedown`: the focus stays in the popup until it closes, then returns to the trigger. The Menu
>   closes on the touch itself and needs nothing.

**CHANGELOG, Unreleased: v4.1.0, Fixed.**

> - **A tap on the Picker's backdrop closes it in Firefox** (Δ-183; wave 2 open issue 2): the press no
>   longer moves the focus out of the popup before the popup closes, so Base UI no longer reads it as a
>   press inside the picker. Measured in Playwright's Firefox; Chromium and WebKit closed it already.

### Issue 3: checks measured in Chromium only

What each engine can do, measured with Playwright 1.61 (`scripts/probe-support.mjs`,
`scripts/probe-webkit.mjs`):

| Check | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| Touch drag that scrolls a popup at 375 | runs (DevTools touch) | **now runs** with the wheel (a 375 touch window; the drag itself cannot be driven) | named skip: no touch drag, and mobile WebKit has no wheel |
| Long press | runs (DevTools touch) | cannot: `touchscreen` has `tap()` only; the ContextMenu checks open it by the `contextmenu` a long press sends, annotated | same as Firefox |
| Copy (clipboard) | runs, with the permissions | **now runs**: Playwright's Firefox lets a page read the clipboard with no permission | **now runs**: the text is read off `navigator.clipboard.writeText`, since WebKit refuses `readText` and a paste (with and without `clipboard-read`; `clipboard-write` is an unknown permission there); WebKit does not focus a button on a click, so the check drives the pointer leaving and the blur on their own (agent "fix2") |
| `ud-checkbox` drawing | runs | **now runs** | **now runs** |
| Forced colours | runs | **now runs** (7 checks) | named skip: the media query matches under emulation, but nothing repaints with the forced palette and there is no `forced-color-adjust` (a red box stays red) |

The long press and the Drawer's swipe stay in Chromium-only files (`menus-and-pickers.spec.ts`,
`ops-actions.spec.ts`, `overlays-slice3.spec.ts`); their skips now name the reason from one place,
`tests/e2e/touch-reach.ts` (`NO_TOUCH_HOLD`, `NO_TOUCH_DRAG`).

**Files.** `tests/e2e/overlay-nesting.ts` (check 4: Firefox at 375 scrolls by the wheel, annotated;
WebKit at 375 is a named skip instead of a pass that measured nothing), `tests/e2e/static-batch2.ts`
(Copy and Checkbox leave the Chromium-only block), `tests/e2e/forced-colours.ts` (new: the forced
colours checks moved verbatim from `wave2-finish.spec.ts`, its two forced colours describes, and
`wave1-finish.spec.ts`, Δ-98's mask icons) with `forced-colours-chromium.spec.ts`,
`-firefox.spec.ts` and `-webkit.spec.ts`, `tests/e2e/touch-reach.ts` (new), the three Chromium-only
files' skip reasons, `wave1-finish.spec.ts` and `wave2-finish.spec.ts` (the moved checks leave a
pointer).

**Tests.** No product code changed for this issue, so nothing fails on the old code: the checks are new
coverage, and each passes in the engines that run it. Firefox's 7 forced colours checks, Firefox's and
WebKit's Copy and Checkbox, and Firefox's 14 check 4 runs at 375 all passed first time: no product
difference found.

**DECISIONS, Δ-184.**

> - **Δ-184 · The touch, clipboard, checkbox and forced colours checks run in every engine that can
>   (wave 2 open issue 3).** `PROPOSED` (tests only). Firefox now runs forced colours, the copy, the
>   `ud-checkbox` drawing and, at 375, the popup scroll by the wheel; WebKit runs the copy (the text
>   read off `writeText`, since it refuses to read the clipboard back; the words come back once the
>   pointer leaves, and once the focus leaves, each driven on its own, since WebKit does not focus a
>   button on a click) and the checkbox. Named skips
>   say why the rest cannot: Playwright drives a touch drag or a held touch only through Chromium's
>   DevTools protocol; WebKit matches `forced-colors` under emulation but never repaints. A real phone
>   still settles the touch drag and the long press outside Chromium.

**CHANGELOG.** Tests only; no line for consumers. If the lead keeps a testing note: "The forced
colours, copy and checkbox checks run in Firefox too, and the copy and checkbox in WebKit (Δ-184)."

### Issue 5: `@starting-style` before Safari 17.5, and the toast fallback without popovers

**Decision taken (default, per the brief).** A static dialog or sheet that opens with no motion on
Safari before 17.5 is acceptable: no fallback. Without `@starting-style` a browser drops those blocks,
and an element that comes out of `display: none` has no style to move from, so it is drawn whole in its
first frame. Measured, not argued: with the `@starting-style` blocks deleted from the loaded sheets,
`udStatic.open("guide")` reads opacity 1, scale none and no animation in the same task, where with the
blocks it reads opacity 0 and a running transition. Chromium, Firefox and WebKit.

**Files.** `tests/e2e/static-batch2.ts` only.

**Tests.** Two new tests in `static-batch2.ts`, run in Chromium (`static-catalog.spec.ts`), Firefox
and WebKit:
- "Toast without the Popover API": `showPopover`, `hidePopover` and `togglePopover` deleted in an init
  script before the page loads. The toast has no `popover` attribute and sits in the fixed region at
  the bottom end, on top of the page (`elementFromPoint`); Annuler undoes; four toasts leave three, the
  newest lowest, one under the other with no overlap.
- "Dialog without @starting-style (Safari before 17.5)": as above.
Both pass on the current code in all three engines (coverage, no product change).

**DECISIONS, Δ-186.**

> - **Δ-186 · Old Safari opens the static dialog without motion, and the toasts fall back to a list
>   (wave 2 open issue 5).** `PROPOSED` (no change; D-83). Before Safari 17.5 there is no
>   `@starting-style`: a `ud-dialog` or `ud-sheet` opens drawn whole in its first frame, with no
>   entrance, which is never broken, so no fallback is added. Measured in the three engines with the
>   blocks deleted. Without the Popover API (before Safari 17, Firefox 125) the toasts stay in the
>   fixed region as a list, on top, three at once, Annuler working: measured in the three engines with
>   `showPopover` removed, where jsdom measured it before.

**CHANGELOG, Unreleased: v4.1.0, Fixed.** None needed (no product change). If the lead wants one under
"For UDesign Pages": "On Safari before 17.5 a static dialog opens at once, without its entrance; before
Safari 17 the toasts show as a list in their region. Both are tested (Δ-186)."

### For the lead

- `npm test` exits 0 on the worktree as all the sections left it (contracts 262 pass and 2 skipped,
  registry contract 51 items, vitest 20 files and 346 tests): the registry guards this section's
  changes had not met are updated (the "flakes" section's "For the lead").
- `base-ui-spike.md` section 13 and the walk-through's stop 10 still say the tap is open; the lead may
  point them at Δ-182 when merging (left alone here, to keep out of wave 3's files).

## Issues 6, 7, 8, 10 and 12: the static bundle, the task tool on a phone, the toast's corner, the check tile, the sticky header (agent "small")

Branch `fix/w2-open-issues` (from `4a8cd33`), uncommitted. Logs, probes and screenshots:
`C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w2oi/small/`. Every record
below is `PROPOSED`; the Δ numbers were the lead's to give (written Δ-S6, Δ-S7, Δ-S8, Δ-S10 and Δ-S12
here before the merge, after the issue numbers, now Δ-187 to Δ-191; see the mapping above).

### Issue 6: `dist/ud-static.js` was not minified

**Cause.** `scripts/build-static.mjs` built one readable IIFE (`minify: false`), on purpose: its
opening comment is the parts' documentation. Nothing built a small copy.

**Fix.** The script builds the same entry twice with Vite's library build: `dist/ud-static.js` as
before (byte for byte the file `4a8cd33` built), and `dist/ud-static.min.js` (Oxc, target es2019)
with `dist/ud-static.min.js.map` beside it. The minifier drops comments, so the minified file's
one-line banner is a `postBanner` (the map's mappings start with `;` for it); the map names its 13
sources from the repository root (`js/static/index.ts`, ...) and carries their text, so a page that
copies the two files gets the sources in the browser's tools. 59,895 bytes, 16.2 KB gzip, readable;
27,231 bytes, 9.4 KB gzip, minified. README, where `ud-static.js` is documented, names both and says
to link one, never both.

**Files.** `scripts/build-static.mjs`, `README.md`, `dist/ud-static.min.js` and
`dist/ud-static.min.js.map` (new, by `npm run build`), `tests/static-build.test.mjs`.

**Tests.** `tests/static-build.test.mjs`: the rebuild test now compares all three files byte for byte
with a fresh build; a new test holds the minified file to one banner line, the source map comment as
its last line, under half the readable size, es2019 (no `??`, no `?.`), no React and no network, and a
v3 map whose sources are the repository's files with their text; a new test loads each file in jsdom
and compares `window.udStatic` (the deep shape of the API), the markup of every `cases.json` case, a
partly checked checkbox and a `toast.undo` whose Annuler undoes. They fail on `4a8cd33` (no
`ud-static.min.js`: ENOENT) and pass now (20 of 20).

**DECISIONS, Δ-187.**

> - **Δ-187 · `dist/ud-static.min.js`, the static parts minified (wave 2 open issue 6).** `PROPOSED`
>   (amends D-83). `npm run build` writes `dist/ud-static.js`, readable, whose opening comment
>   documents the parts, unchanged, and `dist/ud-static.min.js` from the same sources, minified
>   (27 KB, 9.4 KB gzip, against 60 KB and 16.2 KB), with its source map
>   `dist/ud-static.min.js.map`, whose sources are named from the repository root and carried in it.
>   Both give the same `window.udStatic` (`tests/static-build.test.mjs` compares the API, the markup
>   and the behaviour). A page links one, never both.

**CHANGELOG, Unreleased: v4.1.0, Fixed** (the lead may file it under Additive: it is a new file).

> - **The static parts come minified too** (Δ-187; wave 2 open issue 6): `dist/ud-static.min.js`, 9.4 KB
>   gzip against the readable file's 16.2 KB, with its source map. The same code and the same
>   `window.udStatic` as `dist/ud-static.js`, which stays as it was.

**CHANGELOG, For UDesign Pages.**

> - A page may link `ud-static.min.js` (copy `ud-static.min.js.map` with it) instead of
>   `ud-static.js`: the same parts, a third of the size (Δ-187).

### Issue 7: the French task tool at 375, and the toast over the bottom bar in a device frame

**Cause, proved.** Today's header was a two-column grid, `minmax(0, 1fr) auto`: the switch took its
width and the title the rest, down to nothing, so a title wider than the rest drew past its column
and under the switch. Measured with a probe that checks every visible line of text against every
other, each cut by the ancestors that clip it (`overlap-task.mjs`): "Aujourd'hui" over "Moi" at
operations' 20px at 320, and over "Moi", "Jules" and "Tout le monde" at presentation's 40px at 320,
375 and 430 (the title's text ends at 256px, the switch starts at 164 at 375). English fit. The bottom
bar: on a phone the tool's shell is `48rem` tall (768px) inside a frame with a 1px edge and a margin,
so in the 812px device frame the bar's foot sat at 769px, and the hold toast, lifted by
`--toaster-inset-bottom` (the bar's 56px) from the window's foot, drew over the bar.

**Fix.** `showcase/src/pages/task-tool/task-tool.css`, the page's own CSS (no token, no registry
part):
- The header is the flex row `.tt-head` already is (wrapping, gap 12px by 16px): the title grows,
  the switch keeps its width, the date line takes its own line 4px under. Where both fit nothing
  moves (the English header and every desktop width draw as before); where they do not, the switch
  wraps under the title. The title keeps `--text-h1` (20px operations, 40px presentation); nothing
  shrinks, nothing is cut.
- `@media (max-width: 480px)`: on a phone, and in a device frame at a phone's width (`?embed=1`,
  whose window is the frame), the frame drops its margin and edge and the shell takes the screen's
  height (`100vh`, then `100dvh`), so the bar's foot is the screen's and the toasts sit above it, as
  `--toaster-inset-bottom` intends. A desk's phone-width preview (the container query) keeps its
  fixed height.

Measured after: no line of text over another in any view of the tool (Today, Lists, Projects, Dev),
both profiles, French and English, 320, 375 and 430, in Chromium, Firefox and WebKit; the bar's foot
at 812 of 812; the page never scrolls sideways.

**Files.** `showcase/src/pages/task-tool/task-tool.css`;
`tests/e2e/pages.spec.ts-snapshots/task-375-{presentation,operations}-{light,dark}-win32.png`
(regenerated after reading the diffs: the frame's 1px top edge is gone, so everything sits 1px
higher, and the bar now sits at the screen's foot with the "Waiting on you" card visible above it;
the English header is unchanged).

**Tests.** `tests/e2e/task-tool-phone.ts` (new), run in Chromium by `task-tool-phone.spec.ts` and in
Firefox by `task-tool-phone-firefox.spec.ts` (Kaleb's two Android engines): for each profile and
language at 320, 375 and 430, no line of text draws over another, the title's size is `--text-h1`'s,
no sideways scroll; in a device frame, the bar's foot is the screen's, the page does not scroll, and
the hold toast's foot sits at or above the bar. On `4a8cd33`'s CSS the French overlap tests and the
frame test fail ("Aujourd'hui" over "Moi"; the bar's foot at 769 of 812); they pass now.

**DECISIONS, Δ-188.**

> - **Δ-188 · The task tool on a phone: the Today switch wraps under a long title, and the tool is the
>   screen (wave 2 open issue 7).** `PROPOSED` (amends D-65's showcase; page CSS only). Today's header
>   is a wrapping row: the title keeps `--text-h1` and grows, the Moi / Jules / Tout le monde switch
>   keeps its width and wraps under the title where both do not fit (French "Aujourd'hui" at
>   presentation's 40px at every phone width, at operations' 20px at 320), instead of drawing over it.
>   On a phone, and in a device frame at a phone's width, the tool fills the screen (`100dvh`, no frame
>   edge), so its bottom bar sits at the screen's foot and the toasts above it. Measured: no line of
>   text over another in any view, both profiles, French and English, at 320, 375 and 430, in
>   Chromium, Firefox and WebKit.

**CHANGELOG, Unreleased: v4.1.0, Fixed.**

> - **The task tool's Today header no longer overlaps in French on a phone** (Δ-188; wave 2 open issue
>   7): the Moi / Jules / Tout le monde switch wraps under "Aujourd'hui" where both do not fit; the
>   title keeps its size. On a phone, and in the 375 device frame, the tool fills the screen, so its
>   bottom bar sits at the foot and the toasts above it, never over it.

### Issue 8: the hold toast's corner read the 6px fallback, not the token

**Cause, proved.** sonner draws each toast as an `<li data-sonner-toast>` in its own portal, and that
`<li>` carries the box: its border, fill, shadow and corner (`toastBoxClasses`,
`has-[[data-scenario=task]]:rounded-[var(--task-radius,6px)]`). The `--task-*` tokens are compiled
only under `[data-scenario="task"]`, and the attribute sat on the registry Toast inside the `<li>`,
so the `<li>`'s `var(--task-radius, 6px)` found no token above it and took its fallback, unless the
product put the attribute on `body` or `html`. The task page puts it on its shell, outside the portal.
It drew 6px either way only because the token is 6px today: with a product's token at 9px the box
stayed at 6px (measured). sonner takes no custom attributes on its `<li>` (only `className`,
`classNames`, `style` and `testId`), so no option could carry it.

**Fix.** `registry/new-york/ui/toaster.tsx`: `Toast` copies its region (`task` for a hold, else the
scenario its `from` element's region gave it) onto the closest `[data-sonner-toast]` in a layout
effect, before the first paint, and takes it off when the region goes. The `<li>` is then inside the
scenario, so `--task-radius` resolves from the token wherever the toast is rendered; the 6px fallback
stays for a product on older tokens. A toast with no region gets no attribute. `Toast` keeps
forwarding its ref (merged with its own).

**Files.** `registry/new-york/ui/toaster.tsx`, `public/r/toaster.json` (by `npm run build:registry`).

**Tests.** `tests/components/toast-and-confirm.test.tsx`: a hold, and a toast whose `from` sits in a
`data-scenario="task"` region, put `data-scenario="task"` on sonner's box, and a plain toast puts
nothing (fails on `4a8cd33`'s toaster, passes now). `tests/e2e/task-tool-phone.ts`, Chromium and
Firefox: on the task page at 375, with no scenario on `body` or `html` and the token set to 9px, the
hold toast's box carries the scenario and its corner is 9px (on `4a8cd33`: no attribute, 6px).
`tests/e2e/wave2-finish.spec.ts`'s "hold toast take --task-radius, 6px" still passes.

**DECISIONS, Δ-189.**

> - **Δ-189 · The hold toast's corner reads the --task-radius token wherever it is rendered (wave 2
>   open issue 8).** `PROPOSED` (amends D-65 departure 1 and Δ-141's toast corner; nothing visible
>   changes while the token is 6px). sonner's `<li>` draws the toast's box in its own portal, outside
>   the scenario region, so its `var(--task-radius, 6px)` took the fallback unless a product put
>   `data-scenario="task"` on `body` or `html`. The registry Toast copies its region onto that `<li>`
>   before the first paint (a hold's `task`, or the region its `from` element gave it), so the corner
>   reads the token; the fallback stays for older tokens.

**CHANGELOG, Unreleased: v4.1.0, Fixed.**

> - **The hold toast's corner follows the --task-radius token** (Δ-189; wave 2 open issue 8): it took the
>   6px fallback unless the page put `data-scenario="task"` on `body` or `html`. Nothing changes on
>   screen while the token is 6px.

### Issue 10: Shop Floor's large `.vcheck` tile had no static twin

**Cause.** The static parts had the checkbox (`ud-checkbox`) and its label line
(`ud-checkbox-field`), nothing larger. Shop Floor draws its large check tile (`.vcheck`, a
`role="checkbox"` button, per `consumers-other.md`) with its own CSS.

**Fix.** `ud-checkbox-tile` in `css/components.css`, beside `ud-checkbox-field`, with
`ud-checkbox-tile-label` and `ud-checkbox-tile-detail`: a `<label>` around a native
`<input class="ud-checkbox" type="checkbox">` and its words, so the browser gives it the keyboard, the
form and the change event, and the whole tile is the press target. At least a touch target plus 12px
above and below (68px), a control's boundary (`--border-strong`) and corner (`--radius`) on `--card`;
hover (inside `@media (hover: hover)`) and press (`--motion-press-scale-subtle`, `--interactive-pressed`)
on the tile, carried to the box, ticked or not (a ticked tile held takes the pressed fill over its
selected one, as a chosen `ud-choice` does; agent "fix2"); ticked takes the selected roles of a chosen
`ud-choice` (`--interactive-selected-border`, `--interactive-selected`, the inset 1px ring), and the
box shows its check, so the state is never the colour alone and never the accent fill; the focus ring
goes round the tile, and the box draws none (`outline-style: none`, so forced colours paint no second
ring either; agent "fix2"); disabled takes the disabled roles and `not-allowed`. Words wrap, never
cut. Shop Floor itself is untouched. The static catalog shows three tiles under "Avant de demander la
soumission", in the "Personnaliser" section, before the add button, one ticked (placeholder data).
DESIGN.md's `checkbox` line names it.

**Files.** `css/components.css`, `dist/tokens.css` and `dist/tokens-functional.css` (by `npm run
build`), `examples/static-catalog.html`, `DESIGN.md` (the `checkbox` line),
`tests/component-css.test.mjs`, `tests/e2e/static-checkbox-tile.ts` and its three runners
`static-checkbox-tile.spec.ts` (Chromium), `-firefox.spec.ts`, `-webkit.spec.ts`, and
`tests/e2e/forced-colours.ts` (the tile in forced colours; agent "fix2").

**Tests.** `tests/component-css.test.mjs`: the three classes are in the checkbox's mirror (the
fail-closed class list), and a new test holds the tile to its size, boundary, corner, the selected
roles, no accent, the tile's focus ring and none on its box (`outline-style: none`), hover and press,
the press when ticked, and `not-allowed` when disabled. `tests/e2e/static-checkbox-tile.ts`, in
Chromium, Firefox and WebKit: in presentation light and operations dark, a press on the tile's words
far from the box ticks it, Space ticks it, the ring is the tile's (2px, `--interactive-focus`) and the
box draws no second one (its `outline-style` is `none`), ticked is the selected boundary and fill and
never the accent, the box shows lucide's check, a ticked tile held reads `--interactive-pressed`;
`tests/e2e/forced-colours.ts`, Chromium and Firefox: in forced colours the tile's ring is solid and
2px and the box's `outline-style` is `none`. At 375 the tiles stack one under
the other, each at least 68px with a 44px box, no word cut. `static-catalog.spec.ts`'s axe run covers
its contrast in the four profiles and themes, ticked and not, at 1280 and 375. They fail on
`4a8cd33` (no tile in the catalog, no rule) and pass now.

**DECISIONS, Δ-190.**

> - **Δ-190 · `ud-checkbox-tile`, the static large check tile (wave 2 open issue 10).** `PROPOSED`
>   (amends D-84; the static twin of Shop Floor's large check, whose own CSS is left alone). A
>   `<label class="ud-checkbox-tile">` around a native `ud-checkbox`, `ud-checkbox-tile-label` and an
>   optional `ud-checkbox-tile-detail`: one press target at least a touch target plus 12px above and
>   below, a control's boundary and corner on `--card`, the canvas ladder's hover and the subtle press
>   on the whole tile, ticked or not (held, a ticked tile takes the pressed fill, as a chosen choice
>   does); ticked takes a chosen choice's selected boundary, fill and inset ring while the box shows
>   its check, never the accent fill; the focus ring goes round the tile alone, the box drawing none,
>   in forced colours too. For a list someone confirms item by item on a touch screen. Shown in the
>   static catalog.

**CHANGELOG, Unreleased: v4.1.0, Fixed** (the lead may file it under Additive: it is a new class).

> - **A static large check tile** (Δ-190; wave 2 open issue 10): `ud-checkbox-tile`, a label around a
>   `ud-checkbox` and its words, the whole tile the press target, for checklists on a touch screen.
>   Ticked changes its boundary and fill and the box shows its check. Shown in
>   `examples/static-catalog.html`.

**CHANGELOG, For UDesign Pages** (and Shop Floor, whose owner decides whether `.vcheck` moves).

> - `ud-checkbox-tile` is the static large check tile (Δ-190): a `<label>` around a native checkbox
>   wearing `ud-checkbox`, no script needed.

### Issue 12: `--z-sticky` had no reader

**Cause.** The sticky table header stacked at `z-index: 1` (`.ud-table-sticky thead th`, and Table's
`stickyHeader` `z-[1]`), and `scripts/test-registry.mjs` listed `--z-sticky` as a hook waiting for a
reader. Reading it as it was would have lifted the header to 10 in whatever stacking context held the
table, over a page's own sticky bar at a lower order (the ops page's mobile view bar is at 2).

**Fix.** The sticky header cells stack at `var(--z-sticky, 10)`, and the scroll region isolates its
stacking (`isolation: isolate` on `.ud-table-scroll`, Tailwind's `isolate` on Table's region): inside
the table the header is over the rows and over any sticky cell (a sticky column's cells are at 1);
outside, the table as a whole stays in the page's order, under the page's sticky bars, the toasts
(`--z-toast`) and every popup (`--z-popover`). The ops table's sticky leading header cells stack one
above (`calc(var(--z-sticky,10) + 1)`, was 2), so the header scrolled sideways still passes under
them. `--z-sticky` leaves the pending hooks list. Wave 3's DataTable (W3-09) edits `table.tsx` and
its bulk bar is to read `--z-sticky` (wave-3-plan.md): when merging, keep `isolate` on the region and
`z-[var(--z-sticky,10)]` on the header cells; a bulk bar inside the region that must cover the header
needs `--z-sticky` plus one, a bar outside it needs nothing more.

**Files.** `css/components.css`, `dist/tokens.css` and `dist/tokens-functional.css` (by `npm run
build`), `registry/new-york/ui/table.tsx`, `public/r/table.json` and `public/r/core.json` (by `npm run
build:registry`), `showcase/src/pages/ops/OpsTable.tsx`, `scripts/test-registry.mjs`,
`tests/component-css.test.mjs`, `tests/e2e/workbench-table.spec.ts`.

**Tests.** `tests/component-css.test.mjs`: the static header reads `var(--z-sticky, 10)`, its region
isolates, Table writes the same, and `--z-sticky` sits under `--z-toast` and `--z-modal` in the
tokens. `tests/e2e/workbench-table.spec.ts`, new test, React and static: the header's computed
z-index is the resolved `--z-sticky` (10), the region isolates, after a scroll the header is drawn
over a body cell made sticky at z-index 1, and a layer at 2, at `--z-toast` and at `--z-popover` over
the header wins the hit. On `4a8cd33`'s Table it fails (z-index 1, and the sticky cell drew over the
header); it passes now. `wave1-finish.spec.ts` (the production table's sticky header and focus) and
`ops-actions.spec.ts` still pass. `scripts/test-registry.mjs` passes with these changes alone (run on
a copy of `4a8cd33` plus this section's files, since the worktree's combobox and picker are another
agent's work in progress).

**DECISIONS, Δ-191.**

> - **Δ-191 · The sticky table header reads --z-sticky, inside an isolated region (wave 2 open issue
>   12).** `PROPOSED` (amends Δ-108's stacking and plan 3.8's sticky header; nothing visible changes).
>   `--z-sticky` had no reader. The sticky header cells of Table `stickyHeader` and `ud-table-sticky`
>   stack at `--z-sticky`, and the table's scroll region isolates its stacking, so the header is over
>   the rows and any sticky cell inside the table, and the table stays under the page's own sticky
>   bars, the toasts and the popups. A sticky column's header cell stacks one above `--z-sticky`.

**CHANGELOG, Unreleased: v4.1.0, Fixed.**

> - **The sticky table header stacks at --z-sticky** (Δ-191; wave 2 open issue 12), inside a scroll
>   region that isolates its stacking: over the rows and a sticky column, under the page's bars, the
>   toasts and the popups. Nothing changes on screen.

**CHANGELOG, For GlobalVision.**

> - A table with a sticky header now isolates its stacking (Δ-191). A sticky cell of your own inside
>   it that must cover the header stacks above `--z-sticky`, as the ops table's leading columns do.

### For the lead (agent "small")

- Checks run (port 4251, 4 workers): the new and touched specs in every engine they cover, plus
  `static-catalog.spec.ts`, `static-batch2-firefox.spec.ts`, `static-batch2-webkit.spec.ts`,
  `wave1-finish.spec.ts`, `wave2-finish.spec.ts`, `ops-actions.spec.ts`, `pages.spec.ts`,
  `workbench-controls.spec.ts` and `workbench.spec.ts`: all pass, the four `task-375` baselines
  regenerated as described under issue 7. One flake seen once under load and not since:
  `workbench-table.spec.ts` "a sortable header is a ghost button" read the static sort button's fill
  mid-transition (`rgba(239, 233, 221, 0)`); it passed 4 of 4 on repeat.
- `npm test` exits 0 on the worktree as all the sections left it (contracts 262 pass and 2 skipped,
  registry contract 51 items, vitest 346): the two registry guards the "touch" section's changes had
  not met are updated (the "flakes" section's "For the lead").
- The checkbox workbench page does not show the tile (the catalog does); add a static example there
  if the workbench should list every static class.

## Issue 4: load-timing flakes at 4 workers (agent "flakes")

Branch `fix/w2-open-issues` (from `4a8cd33`), uncommitted. Logs, traces and the temporary probes:
`C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w2oi/flakes/` (the probe specs
are kept in its `probe-specs/` folder, none is left in `tests/e2e/`). Every record below is `PROPOSED` and
test-only: no component, token or baseline changes. The Δ number was the lead's to give (written Δ-F4
here before the merge, now Δ-185; see the mapping above).

**How it was measured.** Port 4252, `--workers=4`, on this PC with other runs beside it. The same
selection ran with `--repeat-each 4` three times: before (`before-mix.log`, the code as the other two
agents left it), after a first version of this section (`after-mix.log`), and after the final version
(`after-mix2.log`, while another wave's full run, a unit test run and a type check shared the machine,
so under a heavier load than before). The selection: every matrix baseline, every Firefox and WebKit
context-menu check at 1280, every check 3 there, the picker frames' axe test, Firefox at 375 combobox
in a dialog and picker in a sheet (checks 1 to 6), the Toaster's pause tests, press "table,
presentation-dark" and print at 375. Before, none of them failed at that load, so where the cause
allows it a load was made on purpose: Chromium's CPU throttled to a tenth
(`Emulation.setCPUThrottlingRate`), the overlays' motion tokens set to 3s, a right click held 600ms, a
page busy 30ms of every 40ms, a page slow to handle one touchstart. Each proof says which.

| Flake | Cause | Fixed | Before | After |
| --- | --- | --- | --- | --- |
| Toaster "every timer waits while the focus is in the toasts" | the toast's 1s ran out before the focus arrived (proved) | yes | mix 4 of 4; CPU at a tenth: 4 of 6 (the pointer twin 1 of 6) | mix 4 of 4 and 4 of 4 (pointer 4 of 4); 10 of 10 each alone; CPU at a tenth: 6 of 6 each |
| Firefox at 375, combobox in a dialog, popup not found | Firefox read the driver's tap as a long press (proved) | yes | 34 of 34; busy page 55 of 56; slow touchstart: 0 of 6 | slow touchstart: 20 of 20, each long press recorded |
| Firefox at 375, picker in a sheet, axe `color-contrast` | axe read the popup during its entrance (proved) | yes | 34 of 34; motion at 3s: 0 of 24 | mix 4 of 4 and 4 of 4; motion at 3s: 24 of 24 |
| Picker frames' axe test | the test took up to 3.5 of its 4 minutes | split in two | 4 of 4, 1.7 to 3.5 min | 8 of 8 at 1.8 to 2.6 min; heavier load: 4 of 8 |
| A late right-click release, Firefox and WebKit | Base UI's 500ms press guard (proved); Δ-132's reopening stays | decided exactly | 96 of 96; held 600ms: 48 of 48 | 96 of 96 and 96 of 96; held 600ms: 48 of 48 |
| A popup or a host still closing at its timeout | the fixed 1.5s was an allowance, not a budget | the wait follows the exit | 96 of 96; busy page: 88 of 88 | 96 of 96; heavier load: 95 of 96 |
| Print at 375, `net::ERR_NO_BUFFER_SPACE` | Windows refused the browser a socket | navigation goes once more | 8 of 8 (cannot be caused on purpose) | 8 of 8 and 8 of 8; the helper's own test 3 of 3 |
| Press "table, presentation-dark" past 300s | the page stopped drawing: a machine stall | no | 4 of 4, 7 to 10s | 4 of 4 and 4 of 4 (unchanged) |
| Matrix screenshots, "waiting for element to be stable" | the same stall signature | no | 68 of 68, 3 to 16s | 68 of 68; heavier load: 67 of 68 (unchanged) |
| Tooltip "hover opens it after --motion-delay-tooltip" (new, seen in this section's final run) | the 200ms wait after the hover took 470ms, past the 400ms delay (proved) | yes | runner 300ms late: 0 of 3; this run's load: 1 of 3 | 6 of 6 (3 of them 300ms late) |

### The Toaster's two "every timer waits" tests

**Cause, proved.** The failing run's trace (verify, wave 2): the undo click ended at 3.15s, the click
on "success" took 0.88s, and the focus reached the undo toast's Fermer at 4.12s, about 1.0s after its
1s window had started; the toast had gone, so `toBeVisible` after the 2.2s wait found nothing. The
test never gave the pause a chance. The pointer test has the same race (click, click, then hover).

**Fix.** Both tests open the fixture on Playwright's clock (`page.clock.install` before the page
loads, `pauseAt` once it has). The toasts mount (sonner adds them on a timer, so the test moves the
clock 20ms) and their timers start, but none moves while the test clicks and moves the pointer or the
focus. `clock.resume()` comes once the pointer or the focus is on the toasts; from there the time is
real and the checks are the ones they were (2.2s, still there; leave, gone within 4s).

**Files.** `tests/e2e/overlays-slice3.spec.ts`.

**Tests.** A probe ran both bodies on a Chromium page at a tenth of its CPU, 6 times each
(`probe-toast-10.log`): old focus test 4 of 6 (the 2 failures waited for a Fermer button that had
left), old pointer test 1 of 6; new focus 6 of 6, new pointer 6 of 6. The new focus body with the
Toaster's focus listening cut off (focus events stopped before they reach it) fails 6 of 6, so the
test still catches a pause that does not happen. Natural load: 10 of 10 each (`toast-new-10.log`) and
the mixes above.

### Firefox at 375: the combobox in a dialog whose popup never appeared

**Cause, proved.** Playwright's Firefox taps by sending a touchstart, waiting until the page has
handled it, then sending the touchend (Juggler's `dispatchTapEvent`, read in the installed build). The
mousedown, mouseup and click that follow come from Firefox, and only for a short touch: a probe that
held the page's touchstart handler for a set time (`longtap.log`, `longtap-2.log`) got all three after
8 touches of 9 to 265ms and none after 15 touches of 365 to 945ms, not even a contextmenu: past about
300ms Firefox reads the touch as a long press. The combobox opens on the mousedown (Base UI's
`useClick`, `mousedown-only`, after a 100ms touch delay), so a long press opens nothing. The trace of
the one failure on a busy page (`traces/ffcombo`) shows exactly that: React handled the tap's
pointerdown and rendered for 240ms, and no mousedown, focus or click followed; the passing trace with the event log has them 2 to
12ms after the touchend (`traces/ffpass`). A loaded machine makes the page that slow to handle a touchstart, and the driver
turns that into the length of the touch. A person's quick tap is not lengthened by a busy page, so it
is not a component bug.

**Fix.** `tap` in `tests/e2e/overlay-nesting.ts`, used for every tap of the nesting checks: in Firefox
the page records the tap (touchstart, touchend, a click, whether the touchend was prevented); when
Firefox sent no click after it and nothing prevented the touchend, the step says so ("tap read as a
long press", with the touch's length from the events' own time stamps) and taps again, up to
three taps; after a third long press the step's own check decides. The mouse events have all arrived when
`tap()` returns (checked in the 5 probe runs of `longtap-2.log` that clicked), so the reading is final, not timed. Every
control these checks tap (Radix's dialog trigger, Base UI's triggers, options and items, Radix
Select's trigger and items, the toast's action) acts on that mousedown or click, so the long press
did nothing and the second tap is the person's tap. Other engines tap as before.

**Files.** `tests/e2e/overlay-nesting.ts`.

**Tests.** A probe slows the page's first touchstart on the widget's trigger to 450ms, once
(`zz-flakes-probe-longpress-firefox.spec.ts`), and runs Firefox at 375, combobox in a dialog and picker
in a sheet, every check: old code 0 of 6 (each "expect(locator).toBeVisible() failed" on the popup, the
original failure; the other 4 were cut off by the run's time limit on the loaded machine,
`longpress-old.log`), new code 20 of 20 (`--repeat-each 2`, `longpress-new2.log`), every run with the long press recorded (touches
of 463 to 945ms) and the next tap opening the popup. The machine's own load lengthened other taps in
the same run: one item tap of 1,390ms, and one second tap of 352ms, after which a third tap opened
the picker. That is why the helper taps up to three times: its first version tapped once more only,
and passed 9 of 10, the failure being a second tap that the load also made long (`longpress-new.log`,
`traces/lpnew`). Natural and busy-page
counts before: 34 of 34 and 55 of 56 (`ff375-axe-old.log`, the mixes, `probe-busy-new.log`,
`diag-*.log`).

### Firefox at 375: the picker in a sheet, and axe's `color-contrast`

**Cause, proved.** The failing run's trace: the tap on the trigger ended at 7.40s and axe's scan of
the popup started at 7.52s, 120ms into the phone sheet's 250ms entrance (`--motion-duration-standard`,
with its fade). Axe reads the colours as drawn, so the popup's text at part opacity failed contrast.
With the overlays' entrances set to 3s, every picker's checks 5 and 6 (three engines, 1280 and 375,
dialog and sheet) found exactly that `color-contrast`: 0 of 24 passed (`probe-old-1.log`). At rest it
is not there: the same 24 pass once the check waits for the popup to settle. Not a component bug.

**Fix.** `atRest` in `tests/e2e/overlay-nesting.ts`: before the scan, Base UI's
`data-starting-style` is gone and every animation on the page has run to its end (a spinner's, which
never ends, is left out). Every widget's checks 5 and 6 use it.

**Files.** `tests/e2e/overlay-nesting.ts`.

**Tests.** Motion at 3s: 0 of 24 before, 24 of 24 after (`probe-new-1.log`). Natural load: 30 of 30
alone and 4 of 4 in the mix before; 4 of 4 in each mix after.

### The picker frames' axe test

**Cause.** Time, not a finding: the failure (wave 2 fix stage) was the test's 240s limit, reached
while it scrolled to a frame. Before, at 4 workers, it took 1.7, 3.0, 3.4 and 3.5 minutes of its 4:
the picker has 27 frames, each a page of its own, and the test read every one in both views.

**Fix.** One test per page and view (`every example frame of <page> passes axe, operations light` and
`..., presentation dark`), each with the same 240s and the same checks: the 14 frame pages become 28
tests.

**Files.** `tests/e2e/workbench-coverage.spec.ts`.

**Tests.** At the before load, 8 of 8 at 1.8 to 2.6 minutes (`after-mix.log`). Under the heavier load
of `after-mix2.log` 4 of 8 failed: 2 in the workbench's own 30s wait for its forced-state rules to
settle, before any frame, and 2 at the 240s limit inside one axe scan. All 27 frames load with the
page (they are not lazy), so a smaller split would only shorten the scans; see "For the lead".

### A late right-click release in Firefox and WebKit

**Cause, proved.** Firefox and WebKit fire `contextmenu` on the press. Base UI's ContextMenuTrigger
opens the menu there and starts a 500ms guard (`LONG_PRESS_DELAY`); a release after it reads as a
press held and let go off the menu, and closes it with the reason `cancel-open`. A person lets go at
once; Playwright's release came late under load. Δ-132 already reopens the menu from the row's keys
(Shift+F10) when that happens, annotated, and that stays. What it decided by was a 1.5s wait for an
open menu after the click, which on a machine slow to draw the menu reads "late" for a menu that is
only slow, and then presses Shift+F10 over it.

**Fix.** Decided exactly: the overlay-nesting fixture writes the reason as Base UI closes the menu
(`window.udContextMenuClose`, from `onOpenChange`, before any frame), and the check reads it once the
click has returned, when the release has been handled. No reason: the menu is open and stays open. A
reason: it must be Base UI's `cancel-open`, the late release's (any other, an outside press for one,
fails the step instead of being reopened as a late release; agent "fix2"); the check waits for the
menu to leave, then opens it by Shift+F10 and says so.

**Files.** `showcase/src/fixtures-main.tsx` (the ContextMenu fixture's `onOpenChange`, and the
`Window` type), `tests/e2e/overlay-nesting.ts`.

**Tests.** Every right click held 600ms (a probe): 48 of 48 before and after; after, 40 of the 48
runs record the late release (the long menu's check 4 catches the release inside the menu, which
keeps it open, as Base UI means). The old wait did not fail in any run here, so no run shows it
failing; the change removes the time from the decision. Natural load: 96 of 96 before, 96 of 96 in
each mix after.

### A popup or a host still closing at its timeout

**Cause.** Not reproduced: 96 of 96 check 3 runs in Firefox and WebKit at 1280 in the mix, and 88 of
88 check 3 runs in three engines with the page's main thread busy 30ms of every 40ms. The 1.5s every
popup had to unmount in was the spike's allowance for a loaded WebKit (`base-ui-spike.md` section 2),
not a budget; Δ-132 had already given the host 5s.

**Fix.** `expectGone` in `tests/e2e/overlay-nesting.ts`, for every popup, submenu, list, tooltip and
host there: it closes (Base UI's `data-open` or Radix's `data-state="open"` goes, which is at once),
its exit animations run to their end (polled, never awaited), then it unmounts, each step with the
expect default of 5s and its own message. The reduced-motion test keeps its own 500ms. A first version
awaited the animations' `finished`; on a busy WebKit page that drew no frame for 287s it held the test
to its 300s (`traces/wkhang`), so each read is now a fresh poll. The host's entrance waits
(`press()` and the DialogContent box test, `hostEntered`) and `overlays-slice3.spec.ts`'s `settle`
poll the same way now (agent "fix2").

**Files.** `tests/e2e/overlay-nesting.ts`.

**Tests.** 96 of 96 check 3 runs in the first mix after, 95 of 96 under the heavier load: the one
failure (WebKit at 1280, picker in a dialog) is the same stall: its Escape took 4.8s, the page drew 3
frames in 12s, and the poll's first read of the animations took 6.5s by itself, past the step's 5s
(`traces/wkmix2`). The old 1.5s would have failed there sooner. Busy page, targeted: 80 of 80
(`diag-3.log`). The three engines' overlay-nesting specs in full, on the final code: Chromium 166 of 166, Firefox 164 of
164, WebKit 152 of 152 and 14 named skips (WebKit at 375, check 4, issue 3's `NO_TOUCH_DRAG`).

### Print at 375: `net::ERR_NO_BUFFER_SPACE`

**Cause.** Windows refused the browser a socket (WSAENOBUFS) before the page's first byte; it was seen
once in the final check (print) and once in slice 3 (an overlay-nesting fixture). The PC, not the
page: while this section ran, the run's own sockets waiting to close stayed between 120 and 340, far
from the 16,384 dynamic ports, while free memory fell to 0.1 GB at times (`tcp-before.log`). It cannot
be caused on purpose without starving the machine for every other run on it.

**Fix.** `goto` in a new `tests/e2e/navigate.ts`: a navigation that fails with
`net::ERR_NO_BUFFER_SPACE` waits until the server answers a new connection, then goes once more, and
the report says so; any other failure, or a second refusal, fails as before. `pages.spec.ts`'s
`openPage` and the overlay-nesting checks use it. The other `page.goto` calls of the suite do not yet
(see "For the lead").

**Files.** `tests/e2e/navigate.ts`, `tests/e2e/navigate.spec.ts` (new), `tests/e2e/pages.spec.ts`,
`tests/e2e/overlay-nesting.ts`.

**Tests.** `tests/e2e/navigate.spec.ts`, on a stand-in page that throws the browser's own message: a
refusal waits for the server and goes again once (with the note); a second refusal fails; any other
failure fails at once. 3 of 3. `pages.spec.ts` in full: 60 of 60.

### The Tooltip's two delay tests (found in this section's final run)

**Cause, proved.** Not in the open issues' list: it failed once in this section's run of the touched
specs, beside another wave's full run. The test hovered the trigger, waited 200ms and expected no
tooltip yet (the delay is 400ms). In the failure's trace the hover returned at 2.21s and the check
began at 2.68s: the 200ms wait took 470ms, the tooltip had opened on time, and the check read it as
too soon. "The delay is the token's" has the same shape (800ms against 1200ms).

**Fix.** `watchTooltipDelay` in `tests/e2e/overlays-slice3.spec.ts`: the page measures the delay on its
own clock, from the pointer's first move on the trigger (Radix opens on pointermove) to the
tooltip's mount, and both tests assert it is at least 380ms (and 1150ms), as before. No fixed wait is
left in either.

**Files.** `tests/e2e/overlays-slice3.spec.ts`.

**Tests.** A probe with every `hover()` returning 300ms late, the gap of the trace
(`tooltip-probe.log`): old test 0 of 3 late and 1 of 3 at this run's load, new test 6 of 6; the new
test with the product's delay set to 0ms fails 6 of 6, so it still catches a tooltip that opens at
once. `overlays-slice3.spec.ts` in full after the change: 28 of 28, and the two delay tests 8 of 8
(`--repeat-each 4`).

### Not fixed: the matrices' screenshots and press "table, presentation-dark"

**Cause.** A page that stops drawing. In the press failure's trace the page's last screencast frame is
at 17.5s; the next mouse move, which Chromium answers only once the page has handled it, then waited
291s, until the test's 300s, and closing the browser took 55s. The test is not long: the table page
has 4 enabled controls and takes 7 to 10s (4 of 4 before, 4 of 4 in each mix after). The matrices'
failures stopped in "waiting for element to be stable" for their whole 30s, a wait that needs the
page's animation frames; they take 3 to 16s at the before load (68 of 68) and failed once under the
heavier one (TaskCheck, the same 30s stability wait). Neither a longer limit nor a split helps a page
that draws nothing, so neither test is changed. Both came from runs with other runs beside them.

**The touched specs, final code** (`final-files.log`, port 4252, 4 workers, beside another wave's run):
641 tests, 626 passed, 14 skipped (the named WebKit skips above), 1 failed: the Tooltip test above,
fixed after this run and then 28 of 28 (`slice3-rerun.log`). Per file: `overlay-nesting` as above,
`overlays-slice3` 27 of 28, `workbench-coverage` 37 of 37, `pages` 60 of 60, `menus-and-pickers` 17
of 17 (it uses the overlay-nesting fixture), `navigate` 3 of 3. `npm run build`, `npm run
build:registry` (no change in `dist/` or `public/r`), `npm test` (contracts 262 pass, 2 skipped;
registry contract 51 items; vitest 346), `npm run typecheck:registry` and `npx tsc --noEmit -p .`:
exit 0.

**DECISIONS, Δ-185.**

> - **Δ-185 · The browser tests wait for the state they check (wave 2 open issue 4).** `PROPOSED`,
>   test-only (amends Δ-132). The Toaster's two "every timer waits" tests run on Playwright's clock,
>   paused while the test clicks and moves the pointer or the focus, so a slow click cannot use up a
>   toast's 1s before the pause is tried. The Tooltip's two delay tests measure the delay in the page,
>   from the pointer's first move to the tooltip's mount, instead of a fixed wait after the hover. The
>   overlay-nesting checks scan a popup with axe once it is at rest (an entrance read at part opacity
>   failed contrast), wait for a closing overlay to close, finish its exit and unmount, each step on
>   its own, instead of a fixed 1.5s, decide a late right-click release (Firefox and WebKit) by the
>   reason the fixture records as Base UI closes the menu (only its `cancel-open` is reopened by the
>   keys; any other reason fails), and tap again, up to three taps, when Firefox read the driver's tap
>   as a long press (the page was slow to handle its touchstart, so no click followed; recorded,
>   annotated). A wait for animations to end polls them, never awaits their `finished` (a page that
>   stops drawing held such a wait to the test's 300s), and the dialog's "while it leaves" read asks
>   the page, which answers at once when the dialog has already gone, where a locator waited for it
>   with no timeout. The frames' axe test runs one test per page and view. A navigation refused a
>   socket by Windows (`net::ERR_NO_BUFFER_SPACE`) goes once more (`tests/e2e/navigate.ts`). Not
>   fixed, from a page that stops drawing on a loaded machine: the matrices' screenshot waits and
>   press "table, presentation-dark".

**CHANGELOG, Unreleased: v4.1.0, Fixed** (repository tooling, nothing installed changes).

> - **Browser tests that failed at random under load** (Δ-185; wave 2 open issue 4): the Toaster's
>   pause tests, the Tooltip's delay tests, axe on an opening popup, a closing popup or host, a
>   dialog read as it leaves, the waits for an entrance to end, a late right click in Firefox and
>   WebKit, a Firefox tap read as a long press, the frames' axe test and a
>   navigation Windows refused a socket now wait for the state they check. Two stay open: they come
>   from a page that stops drawing on a loaded machine.

### For the lead (agent "flakes")

- `npm test` stopped in `scripts/test-registry.mjs` on two guards that issue 1's and 2's changes had
  not met: `tapSelects` (a shared handler, now listed with `contextMenuOnPopup`) and the Picker's
  backdrop props, one to a line (the regex takes any space between `Backdrop` and `data-slot=`). Both
  are one-line test changes; with them `npm test` passes.
- `goto` covers the two specs the refusal was seen in; the suite's other `page.goto` calls could use
  it, left out to keep this change small. `tap` covers every Firefox tap of the suite: the other specs
  that tap (`ops-actions`, `overlays-slice3`, `menus-and-pickers`, `wave2-finish`) run in Chromium.
- The frames' axe test fits its limit at this section's before load and not under the heavier one. A
  further split (the picker's 27 frames in three groups per view) would shorten the axe part only,
  since every frame loads with the page; the workbench's own 30s settle failed too under that load.
- The rows left open are the PC: they came from runs with other runs beside them. The next full run
  is cleaner alone on the machine, or with `E2E_WORKERS=3`.

## The review's findings on issues 3, 4 and 10 (agent "fix2")

Branch `fix/w2-open-issues` (from `4a8cd33`), uncommitted. Logs, the old copies and the probe specs:
`C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/waves/w2oi/fix2/` (the probes are kept
in its `probe-specs/` folder, none is left in `tests/e2e/`). A reviewer confirmed six problems in the
sections above; each is fixed here, with a test that fails on the code as the review found it and
passes now. The probes reach the old code without touching the worktree: the old `dist/tokens.css`
served by `page.route`, the old test modules copied beside the new ones, a page mutation applied in a
`beforeEach`. Port 4254, 4 workers. Every record is `PROPOSED`. No new Δ: the review corrected
records that were not merged yet, so Δ-184, Δ-190 and Δ-185 above are amended in place, and the lead
merges them as they now read.

### R1 (issue 4): "a dialog enters on standard and leaves on fast" could wait until its 300s

**Cause, proved.** The read "while it leaves" in `overlays-slice3.spec.ts` was
`dialog.evaluate(...).catch(() => null)`. A locator's `evaluate` waits for its element with no
timeout (the suite sets no `actionTimeout`), so when the 150ms exit had ended before the read, it
waited for a dialog that had gone, and the `.catch` ran only at the test's 300s (the review's trace:
Escape took 0.3s, then "waiting for getByTestId(dialog-md)" until the limit). A probe that lets the
dialog unmount before the read (`zz-fix2-leaving.spec.ts`): the old read hit the probe's 30s limit,
the new one answered `null` at once (the test took 2.6s). The same file's `settle()`, and
`overlay-nesting.ts`'s wait for the host's entrance (in `press()` and the DialogContent box test),
awaited `animation.finished`, which a page that stops drawing never resolves: the pattern the
"flakes" section took out of `expectGone`. With the dialog's entrance set to 600s, the old `settle()`
held the probe to its 40s limit (`locator.evaluate: Test timeout`), the new one failed at 5s with
"its animations run to their end".

**Fix.** The leaving read asks the page (`page.evaluate` with `querySelector`), which answers at once
whether the dialog is there or not. `settle()` waits for its element (`toBeAttached`), then polls the
running animations (a spinner's and a paused one left out), as `expectGone` does. `overlay-nesting.ts`
gets `hostEntered(page)`, a poll of the host's own animations (`animationsRunning(host, false)`; the
helper takes a `subtree` flag now), in `press()` and the DialogContent box test.

**Files.** `tests/e2e/overlays-slice3.spec.ts`, `tests/e2e/overlay-nesting.ts`.

**Tests.** The probe above (old read: timeout; new read: passes; old `settle`: held to the limit; new
`settle`: fails at 5s, saying what it waited for). `overlays-slice3.spec.ts` in full: 28 of 28. The
three overlay-nesting specs: see "Runs" below.

### R2 (issue 3): the WebKit Copy test checked "Copié until the focus leaves" only by accident

**Cause, proved.** WebKit does not focus a button on a click, so the old test's Tab after the click
did not blur the button there: the words came back only because the Tab wrapped to the search field
at the top, the page scrolled and the pointer left the button (`copy.ts`'s pointerleave stand-in for
Safari). Two mutations in WebKit (`zz-fix2-copy-*-webkit.spec.ts`): with a control placed after the
copy button (a tile in a section after "Partager le catalogue", where the tiles were placed at
first), the old test fails ("Copié" after the Tab) and the new one passes; with the copy button's
blur listener taken out of `dist/ud-static.js` (served by `page.route`), the old test still passes,
so it never tested the blur in WebKit, and the new one fails at "the focus leaving it".

**Fix.** In WebKit the test asserts the click left the button unfocused, moves the pointer away and
expects "Copier le lien" (the pointer path), then focuses the button from the keys, presses Enter
("Copié"), presses Tab and expects the words back: the blur, with the pointer nowhere near the
button. Chromium and Firefox assert the click focused the button, then press Tab, as before. The
"Placement note" under issue 10 is dropped: the test no longer leans on what follows the button.

**Files.** `tests/e2e/static-batch2.ts`.

**Tests.** The two mutations above. Current code: the Copy test passes in Chromium
(`static-catalog.spec.ts`), Firefox and WebKit.

### R3 (issue 10): `ud-checkbox-tile` drew a second focus ring round its box in forced colours

**Cause, proved.** The box's own ring was hidden by `outline-color: transparent`. Forced colours
paint a transparent outline in the system colour (the reason `comboboxSurfaceClasses` uses a
transparent outline), so with the box focused from the keys both rings showed in Chromium and
Firefox: the box's `outline-style` read `solid` there (the review's probe; the new test below reads
the same on the old stylesheet).

**Fix.** `.ud-checkbox-tile > .ud-checkbox:focus-visible { outline-style: none; }`: the box has no
ring in any mode, and the tile's own solid ring stays, forced colours included. `outline-style`, not
the `outline` shorthand: `tests/component-css.test.mjs` reads every `outline:` declaration as a focus
ring that must use the ring hooks.

**Files.** `css/components.css`, `dist/tokens.css` and `dist/tokens-functional.css` (by `npm run
build`).

**Tests.** `tests/e2e/forced-colours.ts`, new, Chromium and Firefox (WebKit is the named skip):
in forced colours, with the box focused from the keys, the tile's ring is solid, 2px and painted,
and the box's `outline-style` is `none`. On the old stylesheet both engines fail ("Received:
solid"). `tests/e2e/static-checkbox-tile.ts`'s "no second ring round the box" now reads the box's
`outline-style` (`none`) instead of a transparent colour, which held only outside forced colours: on
the old stylesheet it fails in the three engines, both profiles. `tests/component-css.test.mjs`: the
box's rule says `outline-style: none` and no `transparent` (fails on the old stylesheet).

### R4 (issue 10): a ticked `ud-checkbox-tile` showed no pressed fill

**Cause, proved.** `.ud-checkbox-tile:has(> .ud-checkbox:checked)` (specificity 0,3,0) outranks
`.ud-checkbox-tile:active` (0,2,0), so a held ticked tile kept `--interactive-selected` and only its
scale moved. On `ud-choice` the two rules have the same specificity and `:active` comes last, so a
held chosen choice takes `--interactive-pressed`. The records said the tile presses as a whole and
takes a chosen choice's look.

**Fix.** `.ud-checkbox-tile:active:has(> .ud-checkbox:checked:enabled) { background:
var(--interactive-pressed); }`, after the ticked rule: held, a ticked tile takes the press step over
its selected boundary and inset ring, as a chosen `ud-choice`; `:enabled` keeps a disabled ticked
tile on its disabled fill. The tile's `:active` comes first so that `component-css.test.mjs`'s Δ-93
check reads the tile (which has `cursor: pointer`) as the pressed element; written `...:checked:enabled):active`,
the same rule failed that check.

**Files.** `css/components.css`, `dist/tokens.css` and `dist/tokens-functional.css`.

**Tests.** `tests/e2e/static-checkbox-tile.ts`, three engines, both profiles: a ticked tile held reads
`--interactive-pressed` (presentation light `rgb(228, 222, 208)`, operations dark `rgb(39, 35, 31)`),
then letting go unticks it. With the ring fix alone (a stylesheet with R3 and without R4), it fails in
the three engines on the selected fill (`rgb(243, 234, 217)`, `rgb(56, 47, 37)`).
`tests/component-css.test.mjs`: the rule exists with `--interactive-pressed` ("rule missing" without
it).

### R5 (issue 4): a late right-click release accepted any close reason

**Cause.** `openContextMenu` reopened the menu by Shift+F10 whenever the fixture had recorded any close
reason, and annotated it as a late release, though only Base UI's `cancel-open` is one
(ContextMenuTrigger's `LONG_PRESS_DELAY` path, `REASONS.cancelOpen` in Base UI 1.9.0).

**Fix.** Before the reopen: `expect(closedBy, ...).toBe("cancel-open")`.

**Files.** `tests/e2e/overlay-nesting.ts`.

**Tests.** A regression stand-in (`zz-fix2-latecm-*.spec.ts`): an init script presses outside the menu,
inside the dialog, right after the right click's release, so Base UI closes it with `outside-press`.
Firefox and WebKit at 1280, the context menu in a dialog, its 6 checks each: the old code passed 12 of
12 (each reopened by Shift+F10 and annotated "late release (outside-press)"), the new code fails 12 of
12 ("Expected: cancel-open, Received: outside-press"). Every late release recorded in the "flakes"
section's logs and the review's (112) was `cancel-open`.

### R6: notes and comments that no longer matched the code

- The "touch" and "small" sections' "For the lead" bullets said `npm test` stopped in
  `scripts/test-registry.mjs`; they now say it exits 0.
- `tests/components/toast-and-confirm.test.tsx` pointed to a spec that does not exist; it points to
  `tests/e2e/task-tool-phone.ts`.
- `tests/e2e/wave2-finish.spec.ts` no longer imports the unused `Locator` type.
- Issue 1's files name `scripts/test-registry.mjs` (`tapSelects` in `SHARED_HANDLERS`), and issue 2's
  (the backdrop guard's regex).

### Records for the lead (agent "fix2")

**DECISIONS.** No new entry. Δ-184 (the WebKit copy's two paths), Δ-190 (the press when ticked, the
ring round the tile alone in forced colours too) and Δ-185 (only `cancel-open` reopened; the waits
for animations polled; the leaving read) above are amended in place, `PROPOSED` as before.

**CHANGELOG, Unreleased: v4.1.0, Fixed.** No new line: `ud-checkbox-tile` is new in this release, so
its press and its ring are part of Δ-190's line, which stands as written; Δ-185's line above is
amended in place (it now names "a dialog read as it leaves, the waits for an entrance to end").

### Runs (agent "fix2")

Port 4254, 4 workers, beside other runs on the machine. Logs in the folder above.

- Probes (`probe-run-1.log`, 52 tests, every outcome as designed): the leaving read and `settle`
  (R1), the copy's two mutations in WebKit (R2), the new tile checks on the old stylesheet in the
  three engines and in forced colours in Chromium and Firefox (R3), the same with R3 alone (R4), the
  outside press after a right click in Firefox and WebKit, old and new (R5).
- Touched specs and the shared-CSS specs (`run-a.log`): 257 passed, 8 named skips (WebKit's forced
  colours), 0 failed: `overlays-slice3` 28 of 28; `static-catalog.spec.ts` 18 of 18 (with the
  Chromium copy of `static-batch2.ts`), `static-batch2-firefox` 11 of 11, `static-batch2-webkit` 11
  of 11; `static-checkbox-tile` 3 of 3 in each engine; `forced-colours` 8 of 8 in Chromium and in
  Firefox; `wave2-finish` 9 of 9; `pages` 60 of 60; `workbench-controls` 55 of 55; `workbench` 40
  of 40.
- The three overlay-nesting specs (`run-b.log`): Chromium 166 of 166, Firefox 164 of 164, WebKit 152
  of 152 and 14 named skips (`NO_TOUCH_DRAG`).
- After the R4 rule's selector moved its `:active` (`run-c.log`): `static-checkbox-tile` in the
  three engines and `forced-colours` in Chromium and Firefox, 25 of 25.
- `npm run build` and `npm run build:registry` (exit 0; a second build leaves `dist/` byte for byte;
  `public/r` unchanged by this section), `npm test` (exit 0: contracts 262 pass and 2 skipped,
  registry contract 51 items, vitest 20 files and 346 tests; a first run lost its vitest workers to
  the machine's memory, "Timeout waiting for worker to respond", and passed on the rerun),
  `npm run typecheck:registry` and `npx tsc --noEmit -p .` (exit 0), `node scripts/lint-design.mjs`
  (0 errors). The touched e2e modules, type-checked on their own: nothing new (only the existing
  `BrowserName` import that `tests/e2e` has always had).

For the lead: the suite still awaits `animation.finished` in `ops-actions.spec.ts` (the Drawer) and in
the workbench specs (`workbench.spec.ts`, `workbench-card`, `workbench-controls`,
`workbench-coverage`); none has failed on it in these runs, and they are left as they were.

## The merge into v4.2.0 (2026-12-14)

`fix/w2-open-issues` (`e894203`) was merged into `feat/v4-waves` on top of wave 3 (`e035ded`, v4.2.0).
Where both sides had changed the same lines, both intents were kept:

- **The table's stacking (issue 12) and W3-09's sticky surface and sticky columns.** The scroll region
  (`.ud-table-scroll`, Table's region) keeps wave 3's `--table-surface` and adds `isolation: isolate`.
  The sticky header cells stack at `var(--z-sticky, 10)` (wave 3 had 3) on wave 3's surface fill; a
  sticky column's header cell (`TableHead sticky="start"`, `thead .ud-table-sticky-start`) at
  `calc(var(--z-sticky, 10) + 1)` (wave 3 had 4); the body's sticky cells stay at 1 and DataTable's
  sticky group rows at 2 and 3. The production table's own sticky columns (`tableClass` in
  `OpsTable.tsx`, which this branch had moved to `--z-sticky` plus one) went with wave 3's DataTable
  (W3-13), so that file is wave 3's. `tests/component-css.test.mjs` now also holds the sticky column's
  header cell to `--z-sticky` plus one.
- **Today's header (issue 7).** Wave 3 had made it a wrapping row too (the switch is the segmented
  ChoiceGroup, W3-35). It keeps this branch's rules (the title grows, the switch keeps its width, the
  date line 4px under) with wave 3's 12px between the title and the switch. The four `task-375`
  baselines were regenerated on the merged tree after reading the diffs: the frame's top edge gone (1px
  higher) and the bottom bar at the screen's foot, with the "Waiting on you" card above it, as issue 7
  describes.
- **The check tile (issue 10)** sits after `ud-checkbox-field`, before wave 3's lists and tables block.
- **`static-batch2.ts`:** wave 3's segmented ChoiceGroup and ToggleGroup tests, then this branch's Copy
  and Checkbox, now in the three engines.
- **`scripts/test-registry.mjs`:** `--z-sticky` stays out of the pending hooks; its readers are the
  bulk bar (W3-06) and the sticky table header.
- `dist/` and `public/r` were rebuilt (`npm run build`, `npm run build:registry`).
