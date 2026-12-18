import AxeBuilder from "@axe-core/playwright"
import { expect, test, type BrowserName, type Locator, type Page } from "@playwright/test"
import { goto } from "./navigate"
import { NO_TOUCH_DRAG, NO_TOUCH_HOLD } from "./touch-reach"

// W2-09 (wave 2 plan section 2.2, D-76 proposed): the overlay nesting checks of base-ui-spike.md
// (section 14, steps 1 to 7), on showcase/fixtures.html?fixture=overlay-nesting. Each Base UI widget
// opens inside each Radix host (Dialog, Sheet) and on a bare page, in Chromium, Firefox and WebKit,
// at 1280 with a mouse and at 375 with touch. Slice 1 ships the Popover; later slices add their
// widgets to WIDGETS here and in the fixture, and the Drawer to HOSTS.
//
// One engine per spec file (overlay-nesting-<engine>.spec.ts), each with a top-level
// test.use({ browserName }): Playwright refuses browserName inside a describe, because it forces a
// new worker, and playwright.config.ts stays Chromium-only. This module holds the checks.
//
// The seven checks:
//   1. Focus: opening moves focus into the popup, closing returns it to the trigger, the host stays
//      open, and Tab never leaves the host.
//   2. Outside press: pressing an item runs it and keeps the host open; a real press on a free part
//      of the host closes the popup only.
//   3. Escape: the first closes the popup only, the second the host.
//   4. Scroll: a long popup scrolls by wheel (1280, and Firefox at 375) or by a touch drag (Chromium
//      at 375), and the page behind does not move. WebKit at 375 is a named skip (NO_TOUCH_DRAG).
//   5. Accessibility tree: the popup and its item are in it (Radix hides everything outside its host).
//   6. Axe on the host and the popup adds nothing to the host alone.
//   7. No console error.

// Slice 3 (W2-22) adds the bottom Drawer, a Base UI host: the Popover, the Menu and the Picker run
// inside it, and the Select and Tooltip have checks of their own below.
//
// Wave 5 slice 2 (W5-10, W5-13; Δ-227, Δ-230 proposed): the Dialog and the Sheet are Base UI's now,
// so a popup inside them portals to <body> (as in the Drawer) and nothing hides it. "foreign" is a
// consumer's own modal that is not the registry's: the foreign host, whose popups still portal into it.
// Until v5.1.0 it was a Radix dialog ("radix", @radix-ui/react-dialog used directly in the fixture);
// v5.1.0 (Δ-280) took Radix out of the showcase, and the fixture draws its own <div role="dialog"
// aria-modal="true">, what any third-party modal renders, with a stock modal's focus trap, Escape,
// backdrop press and scroll lock (ForeignDialog in showcase/src/fixtures-main.tsx). Check 3 also asks
// that the focus goes back to the button that opened the host, and the Select and the Tooltip (Base
// UI's since v5.0.0) run in every host.
const HOSTS = ["dialog", "sheet", "drawer", "foreign", "none"] as const
/** The hosts the registry draws on Base UI: a popup inside them portals to <body>, beside them. */
const BASE_UI_HOSTS: readonly Host[] = ["dialog", "sheet", "drawer"]
const SIZES = [
  { name: "1280", viewport: { width: 1280, height: 800 }, touch: false },
  { name: "375 touch", viewport: { width: 375, height: 812 }, touch: true },
] as const

type Host = (typeof HOSTS)[number]

/**
 * What a widget is to the checks. Slice 1's Popover runs on every host; slice 2's widgets (W2-11 to
 * W2-14) run inside the Dialog and the Sheet, as the brief asks, and their own pages hold the bare
 * page (tests/e2e/menus-and-pickers.spec.ts).
 */
interface Widget {
  name: string
  hosts: readonly Host[]
  /** The popup, and the element that scrolls when it is long. */
  popup: string
  scroller: string
  /** Where the focus goes when it opens: into the popup, or (a combobox) it stays in the field. */
  focusIn: string
  /** The popup's role and the item's role and name, as assistive technology reads them (check 5). */
  popupRole: "dialog" | "menu" | "listbox"
  popupName?: string
  itemRole: "button" | "menuitem" | "option"
  itemName: string
  /** The item check 2 presses: a testid, or an option of the Picker, which takes no testid. */
  item: (page: Page) => Locator
  /** How it opens, when a press on the trigger does not (the ContextMenu). */
  open?: (page: Page, touch: boolean, engine: BrowserName) => Promise<void>
  /** A press on the item closes it (a menu, a single choice); a Popover stays open. */
  closesOnItem?: boolean
}

const byTestId = (id: string) => (page: Page) => page.getByTestId(id)

/** Opens the ContextMenu as a person does: a right click with a mouse, a long press on touch. */
async function openContextMenu(page: Page, touch: boolean, engine: BrowserName) {
  const row = page.getByTestId("widget-trigger")
  if (!touch) {
    await page.evaluate(() => {
      window.udContextMenuClose = undefined
    })
    await row.click({ button: "right" })
    if (engine === "chromium") return
    // Firefox and WebKit fire contextmenu on the press, before the button comes up (Chromium on
    // Windows fires it on the release). Base UI opens the menu there, and a release that comes more
    // than 500ms later reads to it as a press held and let go off the menu, which closes it
    // ("cancel-open", ContextMenuTrigger's LONG_PRESS_DELAY). A person's right click lets go at once;
    // under the full suite's load Playwright's release came later (seen in traces). Then the row's
    // own keys open it, and the step says so (Δ-132).
    // Decided exactly (wave 2 open issue 4): the click has returned, so the release has been handled,
    // and the fixture wrote the reason as Base UI closed the menu, before any frame
    // (window.udContextMenuClose). The 1.5s wait for the menu this replaces could read it open in the
    // frame before its close was drawn, and the check then went on with a menu that was leaving.
    // Only that late release may close it: any other reason (an outside press, a lost focus) is a
    // regression the Shift+F10 below would hide.
    const closedBy = await page.evaluate(() => window.udContextMenuClose ?? null)
    if (closedBy === null) return
    expect(closedBy, "only a late release may close the menu after a right click (Base UI's cancel-open)").toBe("cancel-open")
    test.info().annotations.push({ type: "late release", description: `${engine}: the right click's release came after Base UI's 500ms and closed the menu (${closedBy}); opened with Shift+F10` })
    await expectClosed(page, WIDGETS.find((widget) => widget.name === "context-menu")!)
    await row.focus()
    await page.keyboard.press("Shift+F10")
    return
  }
  const box = (await row.boundingBox())!
  const point = { x: box.x + 24, y: box.y + box.height / 2 }
  if (engine === "chromium") {
    // A real long press through the protocol: a touch held 700ms, past Base UI's 500ms.
    const cdp = await page.context().newCDPSession(page)
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] })
    await page.waitForTimeout(700)
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
    // Base UI ignores an outside press for 500ms after a long press opens the menu, so the lifting
    // finger cannot close it; a person's next tap comes later than that.
    await page.waitForTimeout(550)
    return
  }
  // WebKit and Firefox cannot hold a touch here (NO_TOUCH_HOLD): the contextmenu event a long press
  // sends on Android opens it instead.
  test.info().annotations.push({ type: "long press not driven", description: `${engine} at 375: ${NO_TOUCH_HOLD}; opened by the contextmenu event a long press sends` })
  await row.dispatchEvent("contextmenu", { bubbles: true, cancelable: true, clientX: point.x, clientY: point.y, button: 2 })
}

const WIDGETS: readonly Widget[] = [
  {
    name: "popover",
    hosts: HOSTS,
    popup: '[data-testid="widget-popup"]',
    scroller: '[data-testid="widget-popup"]',
    focusIn: '[data-testid="widget-popup"]',
    popupRole: "dialog",
    popupName: "Order UD-1042",
    itemRole: "button",
    itemName: "Copy the code",
    item: byTestId("widget-item"),
  },
  {
    name: "menu",
    hosts: ["dialog", "sheet", "drawer", "foreign"],
    closesOnItem: true,
    popup: '[data-testid="widget-popup"]',
    scroller: '[data-testid="widget-popup"]',
    focusIn: '[data-testid="widget-popup"]',
    popupRole: "menu",
    popupName: "Job actions",
    itemRole: "menuitem",
    itemName: "Copy link",
    item: byTestId("widget-item"),
  },
  {
    name: "context-menu",
    hosts: ["dialog", "sheet"],
    closesOnItem: true,
    popup: '[data-testid="widget-popup"]',
    scroller: '[data-testid="widget-popup"]',
    focusIn: '[data-testid="widget-popup"]',
    popupRole: "menu",
    popupName: "Actions for UD-1042",
    itemRole: "menuitem",
    itemName: "Copy link",
    item: byTestId("widget-item"),
    open: openContextMenu,
  },
  {
    name: "combobox",
    hosts: ["dialog", "sheet"],
    closesOnItem: true,
    popup: '[data-testid="widget-popup"]',
    scroller: '[data-slot="combobox-list"]',
    focusIn: '[data-testid="widget-trigger"]',
    popupRole: "listbox",
    itemRole: "option",
    itemName: "Hoodie PC78H",
    item: byTestId("widget-item"),
  },
  {
    name: "picker",
    hosts: ["dialog", "sheet", "drawer", "foreign"],
    closesOnItem: true,
    popup: '[data-slot="picker-content"]',
    scroller: '[data-slot="picker-list"]',
    focusIn: '[data-slot="picker-content"]',
    popupRole: "dialog",
    popupName: "Status",
    itemRole: "option",
    itemName: "In production",
    item: (page) => page.locator('[data-slot="picker-option"]', { hasText: "In production" }),
  },
]

// Opened with goto (tests/e2e/navigate.ts): once more if Windows refused the socket.
const fixture = (host: Host, widget: string, extra = "") => `/fixtures.html?fixture=overlay-nesting&host=${host}&widget=${widget}${extra}`

/** Console errors and page errors, read at the end of each test (check 7). */
// WebKit reports the ResizeObserver loop notice as a page error while a long Base UI menu scrolls
// under the wheel (wave 2 slice 2). The specification makes it a notice that the next frame delivers
// the observations, not a failure, and Chromium and Firefox do not log it; it is the one message let
// through.
const BENIGN = /^ResizeObserver loop completed with undelivered notifications\.$/

function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on("console", (message) => {
    if (message.type() === "error" && !BENIGN.test(message.text())) errors.push(message.text())
  })
  page.on("pageerror", (error) => {
    if (!BENIGN.test(error.message)) errors.push(error.message)
  })
  return errors
}

const POPOVER = WIDGETS[0]
const popup = (page: Page, widget: Widget = POPOVER) => page.locator(widget.popup)
const host = (page: Page) => page.getByTestId("host")

/** What the page saw of one tap (tap, below). */
interface TapReading {
  start: number
  end: number
  click: boolean
  prevented: boolean
}
declare global {
  interface Window {
    udTap?: TapReading
  }
}

/**
 * A tap, as a person's (wave 2 open issue 4). Playwright's Firefox sends a tap's touchend only once the
 * page has handled its touchstart, so a page slow to handle it (a loaded machine) makes the touch last
 * as long. Past about 300ms Firefox reads the touch as a long press and sends no mousedown, mouseup or
 * click after it (measured: a touch of 265ms or less clicked, one of 365ms or more never did). Every
 * control these checks tap acts on that mousedown or click, so such a tap did nothing: in the wave 2
 * fix stage the combobox in a dialog (Firefox at 375) never opened. A person's tap is quick. So the page
 * records each tap (the touch's length from the events' own time stamps), and when Firefox sent no click
 * after it (its mouse events have all arrived when tap() returns) and nothing prevented the touchend,
 * the step says so and taps again, up to three taps; after a third long press its own check decides.
 */
async function tap(target: Locator) {
  const page = target.page()
  if (page.context().browser()?.browserType().name() !== "firefox") return target.tap()
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    await page.evaluate(() => {
      const reading = { start: 0, end: 0, click: false, prevented: false }
      window.udTap = reading
      document.addEventListener("touchstart", (event) => (reading.start = event.timeStamp), { capture: true, once: true })
      document.addEventListener("touchend", (event) => (reading.end = event.timeStamp), { capture: true, once: true })
      window.addEventListener("touchend", (event) => (reading.prevented = event.defaultPrevented), { once: true })
      document.addEventListener("click", () => (reading.click = true), { capture: true, once: true })
    })
    await target.tap()
    const reading = await page.evaluate(() => window.udTap ?? null)
    if (!reading || reading.end === 0 || reading.click || reading.prevented) return
    test.info().annotations.push({
      type: "tap read as a long press",
      description: `firefox, tap ${attempt}: the touch lasted ${Math.round(reading.end - reading.start)}ms (the page was that slow to handle its touchstart) and Firefox sent no click${attempt < 3 ? "; tapped again" : ""}`,
    })
  }
}

async function press(page: Page, testId: string, touch: boolean) {
  const target = page.getByTestId(testId)
  if (touch) await tap(target)
  else await target.click()
  // A host enters on standard (wave 2 slice 3, W2-21: a dialog scales in, a sheet slides from its
  // edge, a drawer rises). A person presses inside it once it is there; a point read while it moves
  // misses, so the checks wait for its entrance to end.
  if (testId === "open-host") {
    await expect(host(page)).toBeVisible()
    await hostEntered(page)
  }
}

/** Opens the widget the way it opens: a press on its trigger, or its own way (a right click). */
async function openWidget(page: Page, widget: Widget, touch: boolean, engine: BrowserName) {
  if (widget.open) await widget.open(page, touch, engine)
  else await press(page, "widget-trigger", touch)
  await expect(popup(page, widget)).toBeVisible()
  await expect(popup(page, widget)).toHaveAttribute("data-open", "")
}

/** Opens the host (unless there is none), then the widget. */
async function openAll(page: Page, hostName: Host, touch: boolean, widget: Widget = POPOVER, engine: BrowserName = "chromium") {
  if (hostName !== "none") {
    await press(page, "open-host", touch)
    await expect(host(page)).toBeVisible()
  }
  await openWidget(page, widget, touch, engine)
}

/** What still reads as open: Base UI's data-open, Radix's data-state "open" (a tooltip's "delayed-open"). */
const STILL_OPEN = '[data-open], [data-state$="open"]'

/**
 * How many animations still run on the elements or inside them: a spinner's, which never ends, and a
 * paused one are left out. Polled, never awaited: a page that stops drawing on a loaded machine never
 * finishes an animation, and an awaited `finished` then held the test to its 300s (WebKit, a busy page).
 */
const animationsRunning = (target: Locator, subtree = true) =>
  target.evaluateAll(
    (elements, inside) =>
      elements
        .flatMap((element) => element.getAnimations({ subtree: inside }))
        .filter((animation) => animation.playState === "running" && animation.effect?.getComputedTiming().endTime !== Infinity).length,
    subtree,
  )

/** Waits for the host's own entrance to end, polled (animationsRunning), never awaited. */
const hostEntered = (page: Page) => expect.poll(() => animationsRunning(host(page), false), { message: "the host's entrance runs to its end" }).toBe(0)

/**
 * Waits until an overlay is gone: it closes, its exit runs, then it unmounts (wave 2 open issue 4).
 * The close is at once: Base UI drops data-open and Radix sets data-state="closed" in the event that
 * closes it. The exit runs on --motion-duration-fast and the library unmounts the overlay when it ends.
 * A fixed 1.5s for all of it was the spike's allowance for a loaded WebKit (base-ui-spike.md section
 * 2), not a budget, and under the full suite's load a popup or a host was still leaving at it: the
 * machine sets how long the end of an exit takes to reach the page. So the wait follows the overlay,
 * each step on its own: the close, the end of its exit, the unmount.
 */
async function expectGone(target: Locator, what = "it") {
  await expect(target.and(target.page().locator(STILL_OPEN)), `${what} closes`).toHaveCount(0)
  await expect.poll(() => animationsRunning(target), { message: `${what}'s exit runs to its end` }).toBe(0)
  await expect(target, `${what} unmounts once its exit has run`).toHaveCount(0)
}

/**
 * Waits until a Select's list is closed and hidden. Base UI's Select mounts its list once its trigger
 * has the focus and keeps it, hidden, while it is closed (W5-11), so it never unmounts.
 */
async function expectListClosed(target: Locator) {
  await expect(target.and(target.page().locator(STILL_OPEN)), "the list closes").toHaveCount(0)
  await expect.poll(() => animationsRunning(target), { message: "the list's exit runs to its end" }).toBe(0)
  await expect(target, "the list is hidden once its exit has run").toBeHidden()
}

/** Waits until the popup is gone (expectGone). */
async function expectClosed(page: Page, widget: Widget = POPOVER) {
  await expectGone(popup(page, widget), "the popup")
}

/**
 * Waits until the popup is at rest: Base UI's starting style gone and every animation on the page run
 * to its end. Axe reads colours as drawn: during the entrance the popup is at part opacity, and a
 * contrast finding read then is the fade's (wave 2 open issue 4: Firefox at 375, the picker in a sheet,
 * read 120ms after the tap into a 250ms entrance). At rest the popup has none.
 */
async function atRest(page: Page, widget: Widget) {
  await expect(page.locator(`${widget.popup}[data-starting-style]`), "the popup's entrance has started").toHaveCount(0)
  await expect.poll(() => animationsRunning(page.locator("body")), { message: "every animation on the page has run to its end" }).toBe(0)
}

/** The row under a context menu never opens (Q2): its open count stays 0, where the fixture has one. */
async function expectRowShut(page: Page) {
  const opened = page.getByTestId("widget-opened")
  if (await opened.count()) await expect(opened, "the row under the menu did not open").toHaveText("0")
}

const focusInside = (page: Page, selector: string) =>
  page.evaluate((sel) => Boolean(document.activeElement?.closest(sel)), selector)

/** A point of the host (or the page) that no popup covers and no control sits on. */
async function freePoint(page: Page, hostName: Host, widget: Widget = POPOVER): Promise<{ x: number; y: number }> {
  return page.evaluate(({ name, popupSelector }) => {
    const area = (name === "none" ? document.querySelector('[data-testid="page"]') : document.querySelector('[data-testid="host"]'))!.getBoundingClientRect()
    const covered = document.querySelector(popupSelector)?.getBoundingClientRect()
    const candidates = [
      { x: area.left + 6, y: area.bottom - 6 },
      { x: area.left + 6, y: area.top + 6 },
      { x: area.right - 6, y: area.bottom - 6 },
      // The Drawer at 375: a phone popup's sheet covers it whole, so the press lands just above it,
      // on the popup's backdrop, which closes the popup only.
      ...(name === "drawer" ? [{ x: area.left + 6, y: Math.max(6, area.top - 24) }] : []),
    ]
    const free = candidates.find((point) => {
      if (covered && point.x >= covered.left && point.x <= covered.right && point.y >= covered.top && point.y <= covered.bottom) return false
      if (point.y > window.innerHeight || point.x > window.innerWidth) return false
      const hit = document.elementFromPoint(point.x, point.y)
      return Boolean(hit && !hit.closest("button, a, input, [role=button]"))
    })
    if (!free) throw new Error("no free point on the host")
    return free
  }, { name: hostName, popupSelector: widget.popup })
}

async function pressAt(page: Page, point: { x: number; y: number }, touch: boolean) {
  if (touch) await page.touchscreen.tap(point.x, point.y)
  else await page.mouse.click(point.x, point.y)
}

/** Declares every check for one engine; the caller's file sets test.use({ browserName: engine }) at its top. */
export function defineOverlayNesting(engine: BrowserName) {
  for (const size of SIZES) {
    test.describe(`${engine} at ${size.name}`, () => {
      test.use({
        viewport: size.viewport,
        hasTouch: size.touch,
        // Firefox has no isMobile; it gets a 375px window with touch events.
        isMobile: size.touch && engine !== "firefox",
      })

      for (const w of WIDGETS) {
        const widget = w.name
        for (const hostName of w.hosts) {
          const where = hostName === "none" ? "on a bare page" : `inside a ${hostName}`

          test(`${widget} ${where}: focus enters, returns to the trigger, and never leaves the host (check 1)`, async ({ page }) => {
            const errors = watchErrors(page)
            await goto(page, fixture(hostName, widget))
            await openAll(page, hostName, size.touch, w, engine)
            await expect.poll(() => focusInside(page, w.focusIn), { message: "focus moves into the popup" }).toBe(true)
            await page.keyboard.press("Escape")
            await expectClosed(page, w)
            await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute("data-testid"))).toBe("widget-trigger")
            if (hostName !== "none") {
              await expect(host(page)).toBeVisible()
              // Tab with the popup open: focus moves through it and stays in the host. A non-modal
              // popup closes once focus leaves it (plan 3.5: "Tab moves through its content"); a
              // modal menu closes on Tab and the focus moves on from its trigger.
              await openWidget(page, w, size.touch, engine)
              // In a Base UI host (the Drawer, and since v5.0.0 the Dialog and the Sheet) a child popup
              // portals to <body> as a child of the host's own tree (D-80, Δ-129, Δ-227), so the focus
              // may sit in the popup or in the host. In a foreign host the popup sits inside it.
              const inScope = BASE_UI_HOSTS.includes(hostName) ? `[data-testid="host"], ${w.popup}` : '[data-testid="host"]'
              // Polled, not read once: at the host's last control Tab lands on the Drawer's focus guard,
              // which moves the focus back to the first control on the next animation frame (Base UI's
              // enqueueFocus). Read in the same frame the focus was still on the guard, and a second
              // Tab in that frame left the page (verify, wave 2: 20 of 20 wrap with two frames between
              // the presses, far faster than a person).
              for (let i = 0; i < 3; i += 1) {
                await page.keyboard.press("Tab")
                await expect.poll(() => focusInside(page, inScope), { message: `Tab ${i + 1} with the popup open stays in the host`, timeout: 2000 }).toBe(true)
              }
              const stillOpen = await page.evaluate((selector) => Boolean(document.querySelector(`${selector}[data-open]`)), w.popup)
              if (stillOpen) await page.keyboard.press("Escape")
              await expectClosed(page, w)
              await expect(host(page)).toBeVisible()
              for (let i = 0; i < 6; i += 1) {
                await page.keyboard.press("Tab")
                await expect.poll(() => focusInside(page, '[data-testid="host"]'), { message: `Tab ${i + 1} with the popup closed stays in the host`, timeout: 2000 }).toBe(true)
              }
            }
            await expectRowShut(page)
            expect(errors, "no console error (check 7)").toEqual([])
          })

          test(`${widget} ${where}: an item runs, and a press outside closes the popup only (check 2)`, async ({ page }) => {
            // A tap on a Combobox or Picker option selects it in WebKit at 375 too (wave 2 open issue
            // 1): Base UI prevented the option's pointerdown, and this WebKit sends no click after a
            // prevented pointerdown. tapSelects (combobox.tsx) lets the tap through. A real iPhone is
            // unconfirmed. A tap on the Picker's backdrop closes it in Firefox too (open issue 2): the
            // backdrop keeps the focus in the popup (picker.tsx).
            const errors = watchErrors(page)
            await goto(page, fixture(hostName, widget))
            await openAll(page, hostName, size.touch, w, engine)
            const item = w.item(page)
            if (size.touch) await tap(item)
            else await item.click()
            await expect(page.getByTestId("widget-ran")).toHaveText("1")
            // Why Base UI prevents the option's press: the focus stays in the field. The tap keeps it.
            if (widget === "combobox") await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute("data-testid")), { message: "the focus stays in the field" }).toBe("widget-trigger")
            await expectRowShut(page)
            if (hostName !== "none") await expect(host(page)).toBeVisible()
            if (w.closesOnItem) {
              await expectClosed(page, w)
              await openWidget(page, w, size.touch, engine)
            }
            await expect(popup(page, w)).toBeVisible()
            await pressAt(page, await freePoint(page, hostName, w), size.touch)
            await expectClosed(page, w)
            // The Picker returns the focus to its trigger when a press outside closes it (plan 3.5).
            if (widget === "picker") await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute("data-testid")), { message: "the focus returns to the trigger" }).toBe("widget-trigger")
            await expectRowShut(page)
            if (hostName !== "none") await expect(host(page)).toBeVisible()
            expect(errors, "no console error (check 7)").toEqual([])
          })

          test(`${widget} ${where}: the first Escape closes the popup only, the second the host (check 3)`, async ({ page }) => {
            const errors = watchErrors(page)
            await goto(page, fixture(hostName, widget))
            await openAll(page, hostName, size.touch, w, engine)
            await page.keyboard.press("Escape")
            await expectClosed(page, w)
            if (hostName !== "none") {
              await expect(host(page)).toBeVisible()
              await page.keyboard.press("Escape")
              // The host leaves on fast (W2-21) and unmounts when that ends.
              await expectGone(host(page), "the host")
              // And the focus goes back to the button that opened it (W5-13).
              await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute("data-testid")), { message: "the focus returns to the host's trigger" }).toBe("open-host")
            }
            expect(errors, "no console error (check 7)").toEqual([])
          })

          test(`${widget} ${where}: a long popup scrolls and the page behind does not (check 4)`, async ({ page }) => {
            // Wave 2 open issue 3: a touch drag is driven in Chromium only (NO_TOUCH_DRAG). Firefox at
            // 375 (a touch window with a wheel) scrolls by the wheel instead; mobile WebKit has neither.
            test.skip(engine === "webkit" && size.touch, `${NO_TOUCH_DRAG}; mobile WebKit has no wheel either, so nothing can scroll the popup here`)
            const errors = watchErrors(page)
            await goto(page, fixture(hostName, widget, "&long=1"))
            await openAll(page, hostName, size.touch, w, engine)
            const list = page.locator(w.scroller)
            const room = await list.evaluate((el) => ({ scrollHeight: el.scrollHeight, clientHeight: el.clientHeight }))
            expect(room.scrollHeight, "the long popup is taller than its room, so it scrolls").toBeGreaterThan(room.clientHeight)
            const box = (await list.boundingBox())!
            const centre = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
            if (!size.touch || engine === "firefox") {
              if (size.touch) test.info().annotations.push({ type: "wheel, not a drag", description: `firefox at 375: ${NO_TOUCH_DRAG}. The wheel scrolls the phone form's list instead; a real phone settles the drag.` })
              await page.mouse.move(centre.x, centre.y)
              await page.mouse.wheel(0, 240)
            } else if (engine === "chromium") {
              // A real touch drag through the protocol (spike 14 step 6): synthesizeScrollGesture does
              // not scroll in headless Chromium.
              const cdp = await page.context().newCDPSession(page)
              const at = (y: number) => [{ x: centre.x, y }]
              await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(centre.y + 60) })
              for (let step = 1; step <= 10; step += 1) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(centre.y + 60 - step * 15) })
              await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
            }
            await expect.poll(() => list.evaluate((el) => el.scrollTop), { message: "the popup scrolled" }).toBeGreaterThan(0)
            expect(await page.evaluate(() => window.scrollY), "the page behind did not scroll").toBe(0)
            expect(errors, "no console error (check 7)").toEqual([])
          })

          test(`${widget} ${where}: the popup is in the accessibility tree and adds no axe violation (checks 5 and 6)`, async ({ page }) => {
            const errors = watchErrors(page)
            await goto(page, fixture(hostName, widget))
            const scope = hostName === "none" ? '[data-testid="page"]' : '[data-testid="host"]'
            if (hostName !== "none") {
              await press(page, "open-host", size.touch)
              await expect(host(page)).toBeVisible()
            }
            const before = await new AxeBuilder({ page }).include(scope).analyze()
            await openWidget(page, w, size.touch, engine)
            await expect(w.popupName ? page.getByRole(w.popupRole, { name: w.popupName }) : page.getByRole(w.popupRole)).toBeVisible()
            await expect(page.getByRole(w.itemRole, { name: w.itemName })).toBeVisible()
            if (BASE_UI_HOSTS.includes(hostName)) {
              // A Base UI host's child popups portal to <body> as children of its tree, so nothing
              // hides them (Δ-129; the Dialog and the Sheet since v5.0.0, Δ-227). Neither aria-hidden
              // nor inert reaches the popup, and it is not inside the host's box.
              expect(await popup(page, w).evaluate((el) => Boolean(el.closest('[aria-hidden="true"], [inert]')))).toBe(false)
              expect(await popup(page, w).evaluate((el) => Boolean(el.closest('[data-testid="host"]')))).toBe(false)
            } else if (hostName === "foreign") {
              // Portalled into the foreign host, so its aria-modal does not hide it: it sits inside the host's tree.
              expect(await popup(page, w).evaluate((el) => Boolean(el.closest('[data-testid="host"]')))).toBe(true)
            }
            await atRest(page, w)
            const after = await new AxeBuilder({ page }).include(scope).include(w.popup).analyze()
            const known = new Set(before.violations.map((violation) => violation.id))
            expect(after.violations.filter((violation) => !known.has(violation.id)).map((violation) => `${violation.id}: ${violation.help}`)).toEqual([])
            expect(errors, "no console error (check 7)").toEqual([])
          })
        }
      }

      // Plan section 2.2: a submenu, and a picker inside a popover, inside each host (and a foreign
      // one since v5.0.0, W5-13).
      for (const hostName of ["dialog", "sheet", "foreign"] as const) {
        for (const name of ["menu", "context-menu"] as const) {
          const w = WIDGETS.find((entry) => entry.name === name)!
          if (!w.hosts.includes(hostName)) continue
          test(`${name} inside a ${hostName}: a submenu opens, its item runs, and Escape or Left steps back one level`, async ({ page }) => {
            const errors = watchErrors(page)
            await goto(page, fixture(hostName, name))
            await openAll(page, hostName, size.touch, w, engine)
            const subTrigger = page.getByTestId("widget-sub-trigger")
            const sub = page.getByTestId("widget-sub-popup")
            if (size.touch) {
              // On touch a tap opens the submenu over its parent, and a tap on its item runs it.
              await tap(subTrigger)
              await expect(sub).toBeVisible()
              await expect(popup(page, w), "the parent stays open under its submenu").toBeVisible()
            } else {
              await subTrigger.focus()
              await page.keyboard.press("ArrowRight")
              await expect(sub).toBeVisible()
              await expect(popup(page, w), "the parent stays open beside its submenu").toBeVisible()
              // Escape closes the submenu only; Right opens it again and Left closes it, the focus
              // back on its trigger.
              await page.keyboard.press("Escape")
              await expectGone(sub, "the submenu")
              await expect(popup(page, w)).toBeVisible()
              await page.keyboard.press("ArrowRight")
              await expect(sub).toBeVisible()
              await page.keyboard.press("ArrowLeft")
              await expectGone(sub, "the submenu")
              await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute("data-testid"))).toBe("widget-sub-trigger")
              await page.keyboard.press("ArrowRight")
              await expect(sub).toBeVisible()
            }
            const subItem = page.getByTestId("widget-sub-item")
            if (size.touch) await tap(subItem)
            else await subItem.click()
            await expect(page.getByTestId("widget-ran")).toHaveText("1")
            await expectClosed(page, w)
            await expect(host(page)).toBeVisible()
            await expectRowShut(page)
            expect(errors, "no console error (check 7)").toEqual([])
          })
        }

        test(`a picker inside a popover inside a ${hostName}: it picks, then Escape closes one layer at a time`, async ({ page }) => {
          const errors = watchErrors(page)
          const picker = WIDGETS.find((entry) => entry.name === "picker")!
          await goto(page, fixture(hostName, "picker-in-popover"))
          await press(page, "open-host", size.touch)
          await expect(host(page)).toBeVisible()
          await press(page, "outer-trigger", size.touch)
          const outer = page.getByTestId("outer-popup")
          await expect(outer).toBeVisible()
          await openWidget(page, picker, size.touch, engine)
          // The picker's popup portals to <body> beside a Base UI host, or into a foreign one, above the
          // popover either way, never clipped by it (Δ-227).
          expect(await popup(page, picker).evaluate((el) => Boolean(el.closest('[data-testid="host"]')))).toBe(hostName === "foreign")
          expect(await popup(page, picker).evaluate((el) => Boolean(el.closest('[data-testid="outer-popup"]')))).toBe(false)
          const option = picker.item(page)
          if (size.touch) await tap(option)
          else await option.click()
          await expect(page.getByTestId("widget-ran")).toHaveText("1")
          await expectClosed(page, picker)
          await expect(outer, "a pick closes the picker, not the popover").toBeVisible()
          await openWidget(page, picker, size.touch, engine)
          await page.keyboard.press("Escape")
          await expectClosed(page, picker)
          await expect(outer).toBeVisible()
          await page.keyboard.press("Escape")
          await expectGone(outer, "the popover")
          await expect(host(page)).toBeVisible()
          await page.keyboard.press("Escape")
          await expectGone(host(page), "the host")
          expect(errors, "no console error (check 7)").toEqual([])
        })
      }

      // W2-22: the Select and the Tooltip inside the Drawer, and since v5.0.0 (both on Base UI, W5-11,
      // W5-12) inside every host. The Select picks and Escape closes one layer at a time; the Tooltip
      // opens on focus, Escape closes the tooltip only, and a tap never shows one (D-82). A toast fired
      // inside a registry host shows in its slot (W2-19); a foreign host has no slot.
      for (const hostName of ["dialog", "sheet", "drawer", "foreign"] as const) {
        test(`a Select inside a ${hostName}: it picks, then Escape closes the list, then the host`, async ({ page }) => {
          // Base UI's Select picks an option on its pointerup after a pointerdown on the trigger; a tap
          // in Playwright's WebKit at 375 sends no click after it (wave 2 open issue 1, as the
          // Combobox's options before tapSelects), so the tap is a named fixme there.
          test.fixme(engine === "webkit" && size.touch, "Base UI Select: a tap on an option in Playwright's WebKit at 375 does not pick it (W5-13, Δ-230); a real iPhone is unconfirmed")
          const errors = watchErrors(page)
          await goto(page, fixture(hostName, "select"))
          await press(page, "open-host", size.touch)
          await expect(host(page)).toBeVisible()
          await press(page, "widget-trigger", size.touch)
          await expect(page.getByTestId("widget-popup")).toBeVisible()
          if (BASE_UI_HOSTS.includes(hostName)) expect(await page.getByTestId("widget-popup").evaluate((el) => Boolean(el.closest('[data-testid="host"], [aria-hidden="true"], [inert]')))).toBe(false)
          else expect(await page.getByTestId("widget-popup").evaluate((el) => Boolean(el.closest('[data-testid="host"]')))).toBe(true)
          if (size.touch) await tap(page.getByTestId("widget-item"))
          else await page.getByTestId("widget-item").click()
          await expect(page.getByTestId("widget-ran")).toHaveText("1")
          await expectListClosed(page.getByTestId("widget-popup"))
          await expect(host(page)).toBeVisible()
          await expect(page.getByTestId("widget-trigger")).toContainText("In production")
          await page.getByTestId("widget-trigger").focus()
          await page.keyboard.press("Enter")
          await expect(page.getByTestId("widget-popup")).toBeVisible()
          await page.keyboard.press("Escape")
          await expectListClosed(page.getByTestId("widget-popup"))
          await expect(host(page), "the first Escape closes the list only").toBeVisible()
          await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute("data-testid")), { message: "the focus returns to the select" }).toBe("widget-trigger")
          await page.keyboard.press("Escape")
          await expectGone(host(page), "the host")
          expect(errors, "no console error (check 7)").toEqual([])
        })

        test(`a Tooltip inside a ${hostName}: focus shows it at once with its shortcut, Escape closes it only`, async ({ page }) => {
          const errors = watchErrors(page)
          await goto(page, fixture(hostName, "tooltip"))
          await press(page, "open-host", size.touch)
          await expect(host(page)).toBeVisible()
          if (size.touch) {
            await tap(page.getByTestId("widget-trigger"))
            await page.waitForTimeout(700)
            await expect(page.getByTestId("widget-popup"), "a tap never shows a tooltip").toHaveCount(0)
            expect(errors).toEqual([])
            return
          }
          // A host opened by a click puts the focus in it without a focus ring; Tab to the trigger,
          // as a keyboard does, so it shows the ring and opens the tooltip at once.
          await page.getByTestId("before").focus()
          await page.keyboard.press("Tab")
          await expect(page.getByTestId("widget-trigger")).toBeFocused()
          await expect(page.getByTestId("widget-popup")).toBeVisible({ timeout: 300 })
          await expect(page.getByTestId("widget-popup")).toHaveRole("tooltip")
          await expect(page.getByTestId("widget-trigger")).toHaveAttribute("aria-keyshortcuts", "Control+K Meta+K")
          await expect(page.locator('[data-slot="tooltip-shortcut"]').first().locator('[data-slot="kbd"]')).toHaveCount(2)
          await page.keyboard.press("Escape")
          await expectGone(page.getByTestId("widget-popup"), "the tooltip")
          await expect(host(page), "the first Escape closes the tooltip only").toBeVisible()
          await page.keyboard.press("Escape")
          await expectGone(host(page), "the host")
          expect(errors, "no console error (check 7)").toEqual([])
        })

        if (hostName === "foreign") continue
        test(`an undo toast fired inside the ${hostName} shows in its slot and its action works`, async ({ page }) => {
          const errors = watchErrors(page)
          await goto(page, fixture(hostName, "toast"))
          await press(page, "open-host", size.touch)
          await expect(host(page)).toBeVisible()
          await press(page, "widget-trigger", size.touch)
          await expect(page.getByTestId("widget-ran")).toHaveText("1")
          const toast = page.locator('[data-slot="toast"]', { hasText: "Job archived" })
          await expect(toast).toBeVisible()
          expect(await toast.evaluate((el) => Boolean(el.closest('[data-testid="host"] [data-slot="overlay-toast-slot"]'))), "inline in the host's slot").toBe(true)
          const action = toast.locator('[data-slot="toast-action"]')
          if (size.touch) await tap(action)
          else await action.click()
          await expect(page.getByTestId("widget-ran")).toHaveText("0")
          await expect(host(page)).toBeVisible()
          expect(errors, "no console error (check 7)").toEqual([])
        })

        // The merge of wave 5 (slice 4 open issue 1): on a phone a toast in the drawer's slot shows at
        // the drawer's foot, where a DrawerFooter's button sits. The slot is fixed, so a stacking
        // context of its own in Chromium, and at z-index auto it painted in document order, under the
        // footer that came after it. It sits at --z-toast now, as ud-toast-slot does.
        if (hostName === "drawer" && size.touch) {
          test("an undo toast at a phone drawer's foot paints over the drawer's footer, and its Undo works", async ({ page }) => {
            const errors = watchErrors(page)
            await goto(page, fixture("drawer", "toast", "&footer=1"))
            await press(page, "open-host", true)
            await expect(host(page)).toBeVisible()
            await expect(page.getByTestId("host-footer")).toBeVisible()
            await press(page, "widget-trigger", true)
            await expect(page.getByTestId("widget-ran")).toHaveText("1")
            const toast = page.locator('[data-slot="toast"]', { hasText: "Job archived" })
            await expect(toast).toBeVisible()
            const action = toast.locator('[data-slot="toast-action"]')
            const read = () =>
              action.evaluate((el) => {
                const box = el.getBoundingClientRect()
                const footer = document.querySelector('[data-testid="host-footer"]')!.getBoundingClientRect()
                const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
                return { at: `${Math.round(box.top)} ${Math.round(footer.top)}`, overlaps: box.bottom > footer.top && box.top < footer.bottom, onTop: Boolean(hit && el.contains(hit)) }
              })
            // The drawer rises and the toast slides in: read them once both have settled, over each other.
            await expect
              .poll(async () => {
                const first = await read()
                await page.waitForTimeout(100)
                const second = await read()
                return first.at === second.at && second.overlaps
              }, { message: "the toast settles over the footer, so the check means something" })
              .toBe(true)
            expect((await read()).onTop, "the toast's Undo is the element at its own centre").toBe(true)
            await tap(action)
            await expect(page.getByTestId("widget-ran")).toHaveText("0")
            expect(errors, "no console error (check 7)").toEqual([])
          })
        }
      }

      if (engine === "webkit" && !size.touch) {
        // Spike section 13: under load WebKit at 1280 once closed a popup right after it was reopened,
        // and once closed the dialog on a press inside it. Both steps, repeated.
        test("popover inside a dialog: reopened ten times, it stays open each time", async ({ page }) => {
          const errors = watchErrors(page)
          await goto(page, fixture("dialog", "popover"))
          await openAll(page, "dialog", false)
          for (let i = 0; i < 10; i += 1) {
            await page.keyboard.press("Escape")
            await expectClosed(page)
            await page.getByTestId("widget-trigger").click()
            await expect(popup(page)).toBeVisible()
            await page.waitForTimeout(250)
            await expect(popup(page), `reopen ${i + 1}: still open after 250ms`).toBeVisible()
            await expect(host(page)).toBeVisible()
          }
          expect(errors).toEqual([])
        })

        test("popover inside a dialog: ten presses inside the dialog close the popup, never the dialog", async ({ page }) => {
          const errors = watchErrors(page)
          await goto(page, fixture("dialog", "popover"))
          await press(page, "open-host", false)
          for (let i = 0; i < 10; i += 1) {
            await page.getByTestId("widget-trigger").click()
            await expect(popup(page)).toBeVisible()
            await pressAt(page, await freePoint(page, "dialog"), false)
            await expectClosed(page)
            await expect(host(page), `press ${i + 1}: the dialog stays open`).toBeVisible()
          }
          expect(errors).toEqual([])
        })
      }

      if (!size.touch) {
        test("reduced motion: the popover still opens, closes and unmounts", async ({ page }) => {
          await page.emulateMedia({ reducedMotion: "reduce" })
          await goto(page, fixture("dialog", "popover"))
          await openAll(page, "dialog", false)
          expect(await popup(page).evaluate((el) => getComputedStyle(el).transitionDuration)).toMatch(/^0s(, 0s)*$/)
          await page.keyboard.press("Escape")
          await expect(popup(page)).toHaveCount(0, { timeout: 500 })
          await expect(host(page)).toBeVisible()
        })

        // W5-08 (Δ-225): under reduced motion the Dialog and the Sheet only fade (no scale, no slide),
        // at once, and open with no transform.
        for (const hostName of ["dialog", "sheet"] as const) {
          test(`reduced motion: the ${hostName} opens with no transform and leaves at once`, async ({ page }) => {
            await page.emulateMedia({ reducedMotion: "reduce" })
            await goto(page, fixture(hostName, "popover"))
            await page.getByTestId("open-host").click()
            await expect(host(page)).toBeVisible()
            const style = await host(page).evaluate((el) => {
              const computed = getComputedStyle(el)
              return { duration: computed.transitionDuration, transform: [computed.transform, computed.translate, computed.scale].join(" ") }
            })
            expect(style.duration).toMatch(/^0s(, 0s)*$/)
            expect(style.transform, "no scale and no slide").toBe("none none none")
            await page.keyboard.press("Escape")
            await expect(host(page)).toHaveCount(0, { timeout: 500 })
            await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute("data-testid"))).toBe("open-host")
          })
        }

        // Spike 3.5: DialogContent centred by inset-0, m-auto and h-fit lays out the box today's
        // translate classes did, at the spike's five sizes (WebKit at 375 was 0.1px off in the spike).
        for (const viewport of [
          { width: 1280, height: 800 },
          { width: 375, height: 812 },
          { width: 1280, height: 420 },
          { width: 1280, height: 240 },
          { width: 375, height: 300 },
        ]) {
          test(`DialogContent keeps today's box at ${viewport.width}x${viewport.height}`, async ({ page }) => {
            await page.setViewportSize(viewport)
            await goto(page, fixture("dialog", "popover", "&long=1"))
            await press(page, "open-host", false)
            await expect(host(page)).toBeVisible()
            // Measured once the dialog's entrance (scale from 0.98, W2-21) has ended.
            await hostEntered(page)
            const reading = await page.evaluate(() => window.udMeasureDialog?.() ?? null)
            expect(reading).not.toBeNull()
            const { now, today } = reading!
            for (const key of ["x", "y", "width", "height"] as const) {
              expect(Math.abs(now[key] - today[key]), `${key}: ${now[key]} against today's ${today[key]}`).toBeLessThanOrEqual(0.2)
            }
            expect(now.scrolls).toBe(today.scrolls)
            const transform = await host(page).evaluate((el) => {
              const style = getComputedStyle(el)
              return [style.transform, style.translate, style.scale].join(" ")
            })
            expect(transform, "the open dialog carries no transform").toBe("none none none")
          })
        }
      }

      // W3-32 (D-94 proposed): the command menu is a modal of its own, a registry Dialog around Base UI
      // Autocomplete, so it portals to <body> beside the host rather than into it: the checks are its
      // own. It opens over each host from a field by Ctrl+K and from its button; an action runs after it
      // closes and the focus goes back; Tab stays in it; Escape closes it, then the host; its list
      // scrolls and the page does not; axe adds nothing; no console error. Full screen at 375.
      // A consumer's own foreign modal is left out: its focus trap and outside press treat the command
      // menu (a registry Dialog on Base UI since v5.0.0, portalled to <body>) as outside it. A consumer
      // moves its dialogs to the registry's (CHANGELOG v5.0.0, For GlobalVision; Δ-227).
      for (const hostName of HOSTS.filter((name) => name !== "foreign")) {
        const where = hostName === "none" ? "on a bare page" : `over a ${hostName}`
        const menu = (page: Page) => page.locator("[data-command-menu]")
        const field = (page: Page) => page.getByRole("combobox", { name: "Search commands" })
        const openHost = async (page: Page, extra = "") => {
          await page.goto(fixture(hostName, "command-menu", extra))
          if (hostName !== "none") await press(page, "open-host", size.touch)
        }

        test(`command menu ${where}: Ctrl+K from a control, an action runs after it closes, focus goes back`, async ({ page }) => {
          const errors = watchErrors(page)
          await openHost(page)
          await page.getByTestId("before").focus()
          await page.keyboard.press("Control+k")
          await expect(menu(page)).toBeVisible()
          await expect(page.getByRole("dialog", { name: "Command menu" })).toBeVisible()
          await expect(field(page)).toBeFocused()
          await page.keyboard.type("copy")
          await expect(page.getByRole("option", { name: "Copy link" })).toBeVisible()
          await page.keyboard.press("Enter")
          await expect(menu(page)).toHaveCount(0, { timeout: 1500 })
          await expect(page.getByTestId("widget-ran")).toHaveText("1")
          await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute("data-testid"))).toBe("before")
          if (hostName !== "none") await expect(host(page)).toBeVisible()
          expect(errors, "no console error").toEqual([])
        })

        test(`command menu ${where}: from its button, Tab stays in it, Escape closes it, then the host`, async ({ page }) => {
          const errors = watchErrors(page)
          await openHost(page)
          await press(page, "widget-trigger", size.touch)
          await expect(menu(page)).toBeVisible()
          await expect(field(page)).toBeFocused()
          for (let i = 0; i < 3; i += 1) {
            await page.keyboard.press("Tab")
            await expect.poll(() => focusInside(page, "[data-command-menu]"), { message: `Tab ${i + 1} stays in the menu`, timeout: 2000 }).toBe(true)
          }
          await page.keyboard.press("Escape")
          await expect(menu(page)).toHaveCount(0, { timeout: 1500 })
          await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute("data-testid"))).toBe("widget-trigger")
          if (hostName !== "none") {
            await expect(host(page)).toBeVisible()
            await page.keyboard.press("Escape")
            await expect(host(page)).toHaveCount(0, { timeout: 5000 })
          }
          if (size.touch) {
            // Under 768px it fills the screen.
            await openHost(page)
            await press(page, "widget-trigger", true)
            await menu(page).evaluate((el) => Promise.all(el.getAnimations().map((animation) => animation.finished.catch(() => undefined))))
            const box = (await menu(page).boundingBox())!
            expect(box.width).toBeGreaterThanOrEqual(size.viewport.width - 1)
            expect(box.height).toBeGreaterThanOrEqual(size.viewport.height - 1)
          }
          expect(errors, "no console error").toEqual([])
        })

        test(`command menu ${where}: a long list scrolls and the page behind does not; axe adds nothing`, async ({ page }) => {
          const errors = watchErrors(page)
          await openHost(page, "&long=1")
          const scope = hostName === "none" ? '[data-testid="page"]' : '[data-testid="host"]'
          const before = await new AxeBuilder({ page }).include(scope).analyze()
          await press(page, "widget-trigger", size.touch)
          await expect(menu(page)).toBeVisible()
          // Axe reads the colours once the menu has entered: Base UI's Dialog (W5-08) fades it in on a
          // transition from data-starting-style, and a contrast read mid-fade fails.
          await menu(page).evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((animation) => animation.finished.catch(() => undefined))))
          const list = page.locator('[data-slot="command-menu-list"]')
          const room = await list.evaluate((el) => ({ scrollHeight: el.scrollHeight, clientHeight: el.clientHeight }))
          expect(room.scrollHeight, "the long list is taller than its room").toBeGreaterThan(room.clientHeight)
          if (!size.touch) {
            const box = (await list.boundingBox())!
            await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
            await page.mouse.wheel(0, 240)
            await expect.poll(() => list.evaluate((el) => el.scrollTop), { message: "the list scrolled" }).toBeGreaterThan(0)
          }
          expect(await page.evaluate(() => window.scrollY), "the page behind did not scroll").toBe(0)
          const after = await new AxeBuilder({ page }).include("[data-command-menu]").analyze()
          const known = new Set(before.violations.map((violation) => violation.id))
          expect(after.violations.filter((violation) => !known.has(violation.id)).map((violation) => `${violation.id}: ${violation.help}`)).toEqual([])
          expect(errors, "no console error").toEqual([])
        })
      }

      if (engine === "chromium" && !size.touch) {
        // Spike 3.5: in a short window the popover opened in a dialog shows whole, past the dialog's
        // edge, every part reachable, instead of being clipped by the dialog's box and scroll.
        test("a popover in a dialog is not clipped by it", async ({ page }) => {
          await page.setViewportSize({ width: 1280, height: 520 })
          await goto(page, fixture("dialog", "popover"))
          await openAll(page, "dialog", false)
          const fits = await popup(page).evaluate((el) => el.scrollHeight <= el.clientHeight + 1)
          expect(fits, "the popup shows its whole content").toBe(true)
          const item = (await page.getByTestId("widget-item").boundingBox())!
          const hit = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('[data-testid="widget-item"]') !== null, { x: item.x + item.width / 2, y: item.y + item.height / 2 })
          expect(hit, "the item is under the pointer, not under the dialog's clip").toBe(true)
        })

        // Plan 2.4: a portalled overlay copies the region it was opened from.
        test("the dialog and the popover copy the region's scenario and density", async ({ page }) => {
          await goto(page, fixture("dialog", "popover", "&region=1"))
          await openAll(page, "dialog", false)
          await expect(host(page)).toHaveAttribute("data-scenario", "task")
          await expect(host(page)).toHaveAttribute("data-density", "compact")
          const positioner = page.locator('[data-slot="popover-positioner"]')
          await expect(positioner).toHaveAttribute("data-scenario", "task")
          await expect(positioner).toHaveAttribute("data-density", "compact")
          // The popup portals to <body>, beside the dialog (a Base UI host since v5.0.0, Δ-227), and
          // still copies the region it was opened from.
          expect(await positioner.evaluate((el) => Boolean(el.closest('[data-slot="dialog-content"]')))).toBe(false)
        })
      }
    })
  }
}
