import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

// Wave 4 slice 2 (W4-15; D-96, Δ-196 to Δ-198, Δ-200 proposed): the job queue on the registry Peek.
// Docked beside the list from 1024px, floating over it at 1000, a full-height drawer at 375; ?item= in
// the address, so a link opens it and Back closes it. The peek is the home of what left the row (D-75,
// Kaleb: "E. Show less (Recommended)"): the code, the client, the methods, the quantity. Also W4-16
// (Shift+F10 highlights the menu's first item) and W4-34 (Δ-215: no check at rest, a long
// press on touch). The unit rules are in tests/components/peek.test.tsx, peek-core.test.ts and
// wave4-slice2.test.tsx.

const ROW = '#queue-list [data-slot="list-row"]'
const rowOf = (page: Page, code: string) => page.locator(`#queue-list li[data-job="${code}"]`)
const titleOf = (page: Page, code: string) => rowOf(page, code).locator('[data-slot="list-row-title"]')
const checkOf = (page: Page, code: string) => rowOf(page, code).getByRole("checkbox")
const peek = (page: Page) => page.locator('[data-slot="peek"]')
const peekTitle = (page: Page) => peek(page).locator('[data-slot="peek-title"]')
// A press or a pointer outside the list: the trail's own page name (the h1 is out of sight from 768px, W4-29).
const crumb = (page: Page) => page.locator('[data-slot="breadcrumbs"] [aria-current="page"]')
const codes = (page: Page) => page.locator(ROW).evaluateAll((rows) => rows.map((row) => row.getAttribute("data-job")!))
const item = (page: Page) => page.evaluate(() => new URLSearchParams(window.location.search).get("item"))
const ticked = (page: Page) =>
  page.locator(ROW).evaluateAll((rows) => rows.filter((row) => row.querySelector('[role="checkbox"][aria-checked="true"]')).map((row) => row.getAttribute("data-job")!))
const checkOpacity = (page: Page, code: string) =>
  checkOf(page, code).evaluate((check) => getComputedStyle(check.closest('[data-slot="list-row-check"]')!).opacity)

async function openQueue(page: Page, width: number, { theme = "light", query = "" }: { theme?: "light" | "dark"; query?: string } = {}) {
  await page.setViewportSize({ width, height: width < 768 ? 812 : 900 })
  const viewport = width < 768 ? "mobile" : "desktop"
  await page.goto(`/?embed=1&page=ops-queue&design=operations&theme=${theme}&viewport=${viewport}&tokens=current${query}`)
  await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
  await expect(page.locator(ROW).first()).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
}

/** The transitions run to their end. */
const settle = (page: Page) =>
  page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((animation) => animation instanceof CSSTransition)
        .map((animation) => animation.finished.catch(() => undefined)),
    ),
  )

/** A touch held in place for the given time (Chromium's own touch events: the pointer is "touch"). */
async function hold(page: Page, locator: Locator, ms: number, moveBy = 0) {
  const box = (await locator.boundingBox())!
  const point = { x: box.x + Math.min(box.width / 2, 40), y: box.y + box.height / 2 }
  const cdp = await page.context().newCDPSession(page)
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] })
  // The move follows at once: a wait here, on a loaded machine, could pass the 500ms on its own.
  if (moveBy) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: point.x, y: point.y + moveBy }] })
  await page.waitForTimeout(ms)
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
  await cdp.detach()
}

test.describe("The peek on the job queue, docked at 1440 (W4-15)", () => {
  test.beforeEach(async ({ page }) => {
    await openQueue(page, 1440)
  })

  test("it opens on J-2418 and writes it; it is an aside beside the list, never a dialog", async ({ page }) => {
    await expect(peek(page)).toHaveAttribute("data-mode", "docked")
    await expect.poll(() => item(page)).toBe("J-2418")
    await expect(peekTitle(page)).toHaveText("48 embroidered hoodies, left chest")
    expect(await peek(page).evaluate((node) => node.tagName)).toBe("ASIDE")
    await expect(page.getByRole("complementary", { name: "48 embroidered hoodies, left chest" })).toBeVisible()
    await expect(page.getByRole("dialog")).toHaveCount(0)
    await expect(peek(page).locator('[data-slot="peek-code"]')).toHaveText("J-2418")
    await expect(peek(page).locator('[data-slot="peek-position"]')).toHaveText(/^\d+ of 14\s· Job queue$/)
    // The facts that left the row (D-75), in the dense list (D-98).
    const facts = peek(page).locator('dl[data-variant="dense"]')
    // The due date is the DatePicker chip among the hot properties (W4-29), so it is not a fact here.
    for (const term of ["Client", "Method", "Quantity", "Sizes", "Payment"]) await expect(facts.locator("dt", { hasText: term })).toHaveCount(1)
    await expect(facts.locator("dt", { hasText: /^Due$/ })).toHaveCount(0)
    // Beside the list: its own column, the list keeps the rest; the rows' avatars are 24px (D-104).
    const [list, aside] = [(await page.locator('section[aria-label="Jobs"]').boundingBox())!, (await peek(page).boundingBox())!]
    expect(aside.x).toBeGreaterThanOrEqual(list.x + list.width - 1)
    expect((await rowOf(page, "J-2418").locator('[data-slot="avatar"]').boundingBox())!.width).toBe(24)
  })

  // v5.2.0 (P-13): the header band beside the list's tabs carries the header divider, at the height of
  // the tabs' own line, so the line runs on across the seam.
  test("the header's divider meets the line under the list's tabs (P-13)", async ({ page }) => {
    const header = peek(page).locator('[data-slot="peek-header"]')
    const edge = await header.evaluate((node) => {
      const style = getComputedStyle(node)
      return { width: style.borderBottomWidth, colour: style.borderBottomColor, bottom: node.getBoundingClientRect().bottom }
    })
    expect(edge.width).toBe("1px")
    const divider = await page.evaluate(() => {
      const probe = document.createElement("span")
      probe.style.color = "var(--header-divider)"
      document.querySelector('[data-slot="peek"]')!.appendChild(probe)
      const colour = getComputedStyle(probe).color
      probe.remove()
      return colour
    })
    expect(edge.colour).toBe(divider)
    // The list's view bar: its tabs over the --border line (the queue's .oq-view-bar).
    const tabs = (await page.locator('section[aria-label="Jobs"] .oq-view-bar').boundingBox())!
    expect(Math.abs(edge.bottom - (tabs.y + tabs.height))).toBeLessThanOrEqual(1)
  })

  test("a press on a row opens it and focuses its title; J and K carry it, with no new entry", async ({ page }) => {
    const order = await codes(page)
    const length = await page.evaluate(() => history.length)
    await titleOf(page, order[2]).click()
    await expect.poll(() => item(page)).toBe(order[2])
    await expect(peekTitle(page)).toBeFocused()
    await titleOf(page, order[2]).focus()
    await page.keyboard.press("j")
    await expect.poll(() => item(page)).toBe(order[3])
    await expect(peekTitle(page)).toHaveText((await titleOf(page, order[3]).innerText()).trim())
    await page.keyboard.press("k")
    await page.keyboard.press("k")
    await expect.poll(() => item(page)).toBe(order[1])
    // The peek was open already: every change replaced the entry.
    expect(await page.evaluate(() => history.length)).toBe(length)
    // Previous and Next do the same from the header.
    await peek(page).getByRole("button", { name: "Next item" }).click()
    await expect.poll(() => item(page)).toBe(order[2])
  })

  test("Enter opens and says it, Enter on the row it shows opens the record", async ({ page }) => {
    const order = await codes(page)
    await page.keyboard.press("Escape")
    await expect(peek(page)).toHaveCount(0)
    await titleOf(page, order[4]).focus()
    await page.keyboard.press("Enter")
    await expect.poll(() => item(page)).toBe(order[4])
    await expect(titleOf(page, order[4])).toBeFocused()
    await expect(page.locator('[data-slot="peek-status"]')).toHaveText(`Preview: ${(await titleOf(page, order[4]).innerText()).trim()}`)
    await page.keyboard.press("Enter")
    await expect(page).toHaveURL(/page=ops-record/)
  })

  test("Escape closes it and the focus goes back to its row; a press on a row's Picker never opens it", async ({ page }) => {
    const order = await codes(page)
    await titleOf(page, order[1]).click()
    await expect(peekTitle(page)).toBeFocused()
    await page.keyboard.press("Escape")
    await expect(peek(page)).toHaveCount(0)
    await expect(titleOf(page, order[1])).toBeFocused()
    expect(await item(page)).toBeNull()
    await rowOf(page, order[5]).getByTestId("row-status").click()
    await expect(page.locator('[data-slot="picker-content"]')).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(peek(page)).toHaveCount(0)
    expect(await item(page)).toBeNull()
  })

  test("closed, a press opens it with an entry of its own, and Back closes it", async ({ page }) => {
    const order = await codes(page)
    await peek(page).getByRole("button", { name: "Close the preview" }).click()
    await expect(peek(page)).toHaveCount(0)
    await titleOf(page, order[6]).click()
    await expect.poll(() => item(page)).toBe(order[6])
    await page.goBack()
    await expect(peek(page)).toHaveCount(0)
    expect(await item(page)).toBeNull()
    await expect(page.locator(".showcase-embed")).toBeVisible()
  })

  test("a link opens it on its job; Copy link copies the address with ?item=", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await openQueue(page, 1440, { query: "&item=J-2432" })
    await expect(peek(page).locator('[data-slot="peek-code"]')).toHaveText("J-2432")
    await expect(rowOf(page, "J-2432").locator('[data-slot="list-row-title"]')).toHaveAttribute("aria-current", "true")
    await peek(page).getByRole("button", { name: "Copy link" }).click()
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("item=J-2432")
  })

  test("the separator resizes it by keys and by a drag, and a reload keeps the width", async ({ page }) => {
    const handle = peek(page).getByRole("separator", { name: "Preview width" })
    await expect(handle).toHaveAttribute("aria-valuemin", "360")
    await expect(handle).toHaveAttribute("aria-valuemax", "720")
    const before = Math.round((await peek(page).boundingBox())!.width)
    await handle.focus()
    await page.keyboard.press("ArrowLeft")
    await expect.poll(async () => Math.round((await peek(page).boundingBox())!.width)).toBe(Math.max(360, before + 16))
    // A drag 40px to the left widens it by 40.
    const box = (await handle.boundingBox())!
    const from = Math.round((await peek(page).boundingBox())!.width)
    await page.mouse.move(box.x + box.width / 2, box.y + 200)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width / 2 - 40, box.y + 200, { steps: 4 })
    await page.mouse.up()
    await expect.poll(async () => Math.round((await peek(page).boundingBox())!.width)).toBe(from + 40)
    const kept = await page.evaluate(() => window.localStorage.getItem("ud-peek-width"))
    expect(Number(kept)).toBe(from + 40)
    await page.reload()
    await expect(peek(page)).toBeVisible({ timeout: 30_000 })
    await expect.poll(async () => Math.round((await peek(page).boundingBox())!.width)).toBe(from + 40)
    // Enter on the separator goes back to the default and forgets the width.
    await peek(page).getByRole("separator").focus()
    await page.keyboard.press("Enter")
    expect(await page.evaluate(() => window.localStorage.getItem("ud-peek-width"))).toBeNull()
  })

  test("Shift+F10 on a row opens its menu on the first item, and the row keeps its hover tone (W4-16)", async ({ page }) => {
    const order = await codes(page)
    await titleOf(page, order[3]).focus()
    await page.keyboard.press("Shift+F10")
    const menu = page.getByTestId("queue-row-menu")
    await expect(menu).toBeVisible()
    await expect(menu.getByRole("menuitem", { name: "Open" })).toBeFocused()
    await expect(rowOf(page, order[3])).toHaveAttribute("data-menu-open", "")
    await page.keyboard.press("Escape")
    await expect(menu).toHaveCount(0)
    await expect(rowOf(page, order[3])).not.toHaveAttribute("data-menu-open", /.*/)
    await expect(titleOf(page, order[3])).toBeFocused()
  })

  test("the check is hidden at rest and shows on the row the mouse points at (W4-34)", async ({ page }) => {
    const order = await codes(page)
    await crumb(page).click()
    expect(await checkOpacity(page, order[5])).toBe("0")
    const title = (await titleOf(page, order[5]).boundingBox())!.x
    await rowOf(page, order[5]).hover()
    await expect.poll(() => checkOpacity(page, order[5])).toBe("1")
    // Pointed at, the room opens on the whole list at once; the title does not move under the mouse
    // from row to row.
    const opened = (await titleOf(page, order[5]).boundingBox())!.x
    expect(opened).toBeGreaterThan(title)
    await rowOf(page, order[6]).hover()
    expect((await titleOf(page, order[6]).boundingBox())!.x).toBe(opened)
    expect(await checkOpacity(page, order[5])).not.toBe("1")
    // A tick shows every check.
    await checkOf(page, order[6]).click()
    await crumb(page).hover()
    await expect.poll(() => checkOpacity(page, order[0])).toBe("1")
  })

  // Wave 4 slice 5 (W4-29): the due date is a DatePicker chip among the hot properties, and the
  // activity is the condensed Timeline. Today is Friday 11 December 2026; J-2418 is due Friday the 18th.
  test("the due chip: typed demain, a preset, the month's keys, Escape; each applies with its Undo (W4-29)", async ({ page }) => {
    const chip = peek(page).getByTestId("peek-due")
    const popup = page.getByRole("dialog", { name: "Choose a due date" })
    await expect(chip).toHaveAccessibleName(/^Due: Friday, December 18, 2026/)
    // Borderless, as the status and the owner beside it and as in the record (question 121, b).
    await expect(chip).toHaveAttribute("data-variant", "ghost")
    expect(await chip.evaluate((node) => getComputedStyle(node).borderTopWidth)).toBe("0px")
    // On the status and the owner's line, as in the record.
    const top = async (testId: string) => (await peek(page).getByTestId(testId).boundingBox())?.y ?? -1
    expect(Math.abs((await top("peek-due")) - (await top("peek-owner")))).toBeLessThan(6)
    // A press opens it with the focus in the field; "demain" reads in English too.
    await chip.click()
    await expect(popup).toBeVisible()
    await expect(popup.getByRole("textbox", { name: "Type a date" })).toBeFocused()
    await page.keyboard.type("demain")
    await expect(popup.locator('[data-slot="date-picker-parsed"]')).toHaveText(/December 12, 2026/)
    await page.keyboard.press("Enter")
    await expect(popup).toHaveCount(0)
    await expect(chip).toBeFocused()
    await expect(chip).toHaveAccessibleName(/^Due: Saturday, December 12, 2026/)
    await expect(page.locator('[data-slot="toast"]', { hasText: "Due Sat, Dec 12 on J-2418" })).toBeVisible()
    // The change is a line of the peek's activity, at its top.
    await expect(peek(page).getByTestId("peek-timeline").locator("li").first()).toContainText("moved the due date to Sat, Dec 12")
    // A preset.
    await chip.click()
    await popup.getByRole("button", { name: "Next Monday" }).click()
    await expect(popup).toHaveCount(0)
    await expect(chip).toHaveAccessibleName(/^Due: Monday, December 14, 2026/)
    // The keys: Enter opens, ArrowDown goes into the month on the chosen day, ArrowRight a day on,
    // Enter picks; Escape closes with the value kept.
    await chip.focus()
    await page.keyboard.press("Enter")
    await expect(popup).toBeVisible()
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("ArrowRight")
    await page.keyboard.press("Enter")
    await expect(popup).toHaveCount(0)
    await expect(chip).toBeFocused()
    await expect(chip).toHaveAccessibleName(/^Due: Tuesday, December 15, 2026/)
    await page.keyboard.press("Enter")
    await expect(popup).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(popup).toHaveCount(0)
    await expect(chip).toBeFocused()
    await expect(peek(page)).toBeVisible()
    await expect(chip).toHaveAccessibleName(/^Due: Tuesday, December 15, 2026/)
  })

  // Skeptic FIX-NOW 3 (Δ-195): the peek is where the date shows, so its chip is the full form, the
  // word and the date (DatePicker dueForm="full"); the row keeps the word alone.
  test("the due chip of an overdue job says the word and the date: Overdue · Wed, Dec 9", async ({ page }) => {
    await openQueue(page, 1440, { query: "&item=J-2423" })
    await expect(peekTitle(page)).toHaveText("60 team hoodies, crest and numbers")
    const chip = peek(page).getByTestId("peek-due")
    await expect(chip.locator('[data-slot="due-date"]')).toHaveAttribute("data-form", "full")
    await expect(chip.locator('[data-slot="due-date"] > span[aria-hidden="true"]')).toHaveText("Overdue · Wed, Dec 9")
    await expect(chip).toHaveAccessibleName("Due: Wednesday, December 9, 2026, overdue")
    // The row keeps the word alone (D-75).
    const row = rowOf(page, "J-2423").locator('[data-slot="due-date"]')
    await expect(row).toHaveAttribute("data-form", "row")
    await expect(row.locator('> span[aria-hidden="true"]')).toHaveText("Overdue")
  })

  test("the activity is the condensed Timeline, its days under the section's h3 (W4-29)", async ({ page }) => {
    const timeline = peek(page).getByTestId("peek-timeline")
    await expect(timeline).toHaveAttribute("data-condensed", "")
    await expect(peek(page).getByRole("heading", { level: 3, name: "Activity" })).toBeVisible()
    await expect(timeline.getByRole("heading", { level: 4 }).first()).toHaveText("Saturday, December 5")
    expect(await timeline.locator("li").count()).toBeLessThanOrEqual(4)
  })

  for (const theme of ["light", "dark"] as const) {
    test(`axe finds nothing on the queue with its peek, ${theme}`, async ({ page }) => {
      await openQueue(page, 1440, { theme })
      await expect(peek(page)).toBeVisible()
      await settle(page)
      const results = await new AxeBuilder({ page }).include(".oq-shell").analyze()
      expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`)).toEqual([])
    })
  }
})

test.describe("The peek at 1000: floating (W4-15)", () => {
  test("no peek until a press; then it floats over the list's end, raised, and the list keeps its width", async ({ page }) => {
    await openQueue(page, 1000)
    await expect(peek(page)).toHaveCount(0)
    const listBefore = (await page.locator('section[aria-label="Jobs"]').boundingBox())!.width
    const order = await codes(page)
    await titleOf(page, order[0]).click()
    await expect(peek(page)).toHaveAttribute("data-mode", "floating")
    await expect(peekTitle(page)).toBeFocused()
    expect(await peek(page).evaluate((node) => getComputedStyle(node).position)).toBe("absolute")
    expect((await page.locator('section[aria-label="Jobs"]').boundingBox())!.width).toBe(listBefore)
    await expect(peek(page).getByRole("separator")).toHaveCount(0)
    // Not modal: the list behind still takes a press.
    await titleOf(page, order[1]).click({ position: { x: 20, y: 10 } })
    await expect.poll(() => item(page)).toBe(order[1])
    await page.keyboard.press("Escape")
    await expect(peek(page)).toHaveCount(0)
  })
})

test.describe("The peek at 375: a drawer, and the long press (W4-15, W4-34)", () => {
  test.use({ hasTouch: true, isMobile: true })

  test("a tap opens a full-height drawer on the title; Back closes it", async ({ page }) => {
    await openQueue(page, 375)
    const order = await codes(page)
    await titleOf(page, order[1]).tap()
    const drawer = page.getByRole("dialog")
    await expect(drawer).toBeVisible()
    await expect(drawer).toHaveAttribute("data-size", "full")
    await expect(peek(page)).toHaveAttribute("data-mode", "drawer")
    await expect(peekTitle(page)).toBeFocused()
    await settle(page)
    const box = (await drawer.boundingBox())!
    expect(box.width).toBe(375)
    expect(box.height).toBeGreaterThan(800)
    await page.goBack()
    await expect(drawer).toHaveCount(0)
    expect(await item(page)).toBeNull()
    await expect(page.locator(".showcase-embed")).toBeVisible()
  })

  test("no check at rest; a long press ticks the row and enters selection mode, where a tap toggles; Back ends it", async ({ page }) => {
    await openQueue(page, 375)
    const order = await codes(page)
    expect(await checkOpacity(page, order[0])).toBe("0")
    const height = (await rowOf(page, order[0]).boundingBox())!.height
    await hold(page, titleOf(page, order[0]), 650)
    await expect.poll(() => ticked(page)).toEqual([order[0]])
    await expect(page.locator("#queue-list")).toHaveAttribute("data-selecting", "")
    await expect.poll(() => checkOpacity(page, order[2])).toBe("1")
    // The same row height with the checks shown (Kaleb: "dont full break the viewe").
    expect((await rowOf(page, order[0]).boundingBox())!.height).toBe(height)
    // The menu the browser and Base UI would open on a long press stays shut.
    await expect(page.getByTestId("queue-row-menu")).toHaveCount(0)
    // A tap toggles, never opens.
    await titleOf(page, order[2]).tap()
    await expect.poll(() => ticked(page)).toEqual([order[0], order[2]])
    await expect(peek(page)).toHaveCount(0)
    await titleOf(page, order[2]).tap()
    await expect.poll(() => ticked(page)).toEqual([order[0]])
    await page.goBack()
    await expect.poll(() => ticked(page)).toEqual([])
    await expect(page.locator("#queue-list")).not.toHaveAttribute("data-selecting", /.*/)
    await expect(page.locator(".showcase-embed")).toBeVisible()
  })

  test("a touch that moves is a scroll, never a long press; a short tap opens the row", async ({ page }) => {
    await openQueue(page, 375)
    const order = await codes(page)
    await hold(page, titleOf(page, order[3]), 650, 20)
    expect(await ticked(page)).toEqual([])
    await expect(page.getByRole("dialog")).toHaveCount(0)
    await hold(page, titleOf(page, order[3]), 80)
    await expect(peek(page)).toHaveAttribute("data-mode", "drawer")
  })

  // v5.2.0 (Q-10): the drawer's sticky header has no edge at rest and draws the header divider once
  // the body scrolls under it; back at the top it goes again.
  test("the drawer's header draws its edge once the body scrolls under it (Q-10)", async ({ page }) => {
    await openQueue(page, 375, { query: "&item=J-2418" })
    await expect(page.getByRole("dialog")).toBeVisible()
    await settle(page)
    const header = peek(page).locator('[data-slot="peek-header"]')
    const width = () => header.evaluate((node) => getComputedStyle(node).borderBottomWidth)
    await expect(header).not.toHaveAttribute("data-scrolled")
    expect(await width()).toBe("0px")
    const body = page.locator('[data-slot="drawer-body"]')
    await body.evaluate((node) => node.scrollTo(0, 40))
    await expect(header).toHaveAttribute("data-scrolled", "")
    expect(await width()).toBe("1px")
    await body.evaluate((node) => node.scrollTo(0, 0))
    await expect(header).not.toHaveAttribute("data-scrolled")
  })

  for (const theme of ["light", "dark"] as const) {
    test(`axe finds nothing in the drawer, ${theme}`, async ({ page }) => {
      await openQueue(page, 375, { theme, query: "&item=J-2418" })
      await expect(page.getByRole("dialog")).toBeVisible()
      await settle(page)
      const results = await new AxeBuilder({ page }).include('[role="dialog"]').analyze()
      expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`)).toEqual([])
    })
  }
})

test.describe("The peek's workbench page (W4-11)", () => {
  // As workbench-coverage.spec.ts reads frames: one frame at a time, the whole-page rules off (a frame
  // is part of a page). The page outside the frames, the static twin included, under the page's rules.
  const FRAME_RULES_OFF = ["landmark-one-main", "page-has-heading-one", "region"]
  for (const [design, theme] of [["operations", "light"], ["presentation", "dark"]] as const) {
    test(`axe finds nothing on the page and in each frame, ${design} ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 })
      await page.goto(`/?component=peek&design=${design}&theme=${theme}`)
      await expect(page.getByTestId("workbench")).toBeVisible({ timeout: 30_000 })
      const frames = page.locator("iframe[data-wbx-frame]")
      const found: string[] = []
      for (let i = 0; i < (await frames.count()); i++) {
        const frame = frames.nth(i)
        await frame.scrollIntoViewIfNeeded()
        await expect(frame).toHaveAttribute("data-ready", "", { timeout: 30_000 })
        const key = (await frame.getAttribute("data-wbx-frame"))!
        const result = await new AxeBuilder({ page }).include(`iframe[data-wbx-frame="${key}"]`).disableRules(FRAME_RULES_OFF).analyze()
        for (const violation of result.violations) found.push(`${key} ${violation.id} ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`)
      }
      const outside = await new AxeBuilder({ page }).include('[data-testid="workbench"]').exclude("iframe").analyze()
      for (const violation of outside.violations) found.push(`page ${violation.id} ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`)
      expect(found).toEqual([])
    })
  }
})

// v5.1.0 (Δ-265, peek-two-lists): two lists on one page share one peek, one usePeek above both with
// listId naming both. The spec's frame, opened as its own page so its address is the browser's: the
// open pushes one entry, the switch to the other list replaces it, and one Back closes the peek and
// stays on the page.
test.describe("One peek for two lists (Δ-265)", () => {
  test("two lists, one peek: switch lists, then Back closes the peek and stays on the page (Δ-265)", async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 900 })
    const frame = encodeURIComponent("peek:Two lists, one peek")
    await page.goto(`/?embed=1&page=system&design=operations&theme=light&viewport=desktop&tokens=current&component=peek&wbframe=${frame}`)
    const jobs = page.getByRole("list", { name: "Commandes" })
    const machines = page.getByRole("list", { name: "Machines" })
    await expect(machines.locator('[data-slot="list-row"]').first()).toBeVisible({ timeout: 30_000 })
    const length = () => page.evaluate(() => window.history.length)
    const before = await length()

    await jobs.getByText("48 hoodies brodés, cœur").click()
    await expect.poll(() => item(page)).toBe("UD-1050")
    await expect(peekTitle(page)).toContainText("48 hoodies brodés, cœur")
    expect(await length()).toBe(before + 1)

    // The other list's row, while the first's shows: the entry is replaced, not pushed.
    await machines.getByText("Brodeuse Brother PR1050X").click()
    await expect.poll(() => item(page)).toBe("M-01")
    await expect(peekTitle(page)).toContainText("Brodeuse Brother PR1050X")
    expect(await length()).toBe(before + 1)

    await page.goBack()
    await expect(peek(page)).toHaveCount(0)
    expect(await item(page)).toBeNull()
    // Still this page: the lists, and the frame's own address.
    await expect(machines).toBeVisible()
    expect(new URL(page.url()).searchParams.get("wbframe")).toBe("peek:Two lists, one peek")
  })
})
