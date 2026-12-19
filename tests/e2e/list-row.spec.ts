import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

// Wave 3 slice 1 (W3-03 to W3-07): ListRow, the selection, the keys and the bulk bar, end to end on
// the job queue and on their workbench pages. Kaleb, Q2: "Title opens, controls work (Recommended)"
// (D-86): a press anywhere on a row opens it, the check and the pickers work in place, J and K move a
// highlight apart from the ticks. Q3: "Apply now, 8s Annuler toast (Recommended)" (D-87): a bulk
// action applies at once with its undo toast. The unit rules are in tests/components/list-row.test.tsx,
// selection-core.test.ts, use-shortcut.test.tsx and bulk-bar.test.tsx. Wave 4 (W4-34,
// Δ-215): the check is hidden at rest; a long press ticks on touch (tests/e2e/peek.spec.ts too).

async function openQueue(page: Page, width: "desktop" | "mobile", theme: "light" | "dark" = "light") {
  await page.setViewportSize(width === "desktop" ? { width: 1440, height: 1000 } : { width: 375, height: 812 })
  await page.goto(`/?embed=1&page=ops-queue&design=operations&theme=${theme}&viewport=${width}&tokens=current`)
  await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
  await expect(page.locator(ROW).first()).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
}

async function openWorkbench(page: Page, query: string) {
  await page.goto(`/?${query}`)
  const bench = page.getByTestId("workbench")
  await expect(bench).toBeVisible({ timeout: 30_000 })
  let last = -1
  await expect
    .poll(
      async () => {
        const count = Number(await bench.getAttribute("data-forced-rules"))
        const held = count > 0 && count === last
        last = count
        return held
      },
      { intervals: [300], timeout: 30_000 },
    )
    .toBe(true)
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
  return bench
}

/** A touch held 650ms in place (W4-34): Chromium's own touch events, so the pointer is "touch". */
async function longPress(page: Page, locator: Locator) {
  const box = (await locator.boundingBox())!
  const point = { x: box.x + Math.min(box.width / 2, 40), y: box.y + box.height / 2 }
  const cdp = await page.context().newCDPSession(page)
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] })
  await page.waitForTimeout(650)
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
  await cdp.detach()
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

const ROW = '#queue-list [data-slot="list-row"]'
const rowOf = (page: Page, code: string) => page.locator(`#queue-list li[data-job="${code}"]`)
const titleOf = (page: Page, code: string) => rowOf(page, code).locator('[data-slot="list-row-title"]')
const checkOf = (page: Page, code: string) => rowOf(page, code).getByRole("checkbox")
const statusOf = (page: Page, code: string) => rowOf(page, code).getByTestId("row-status")
// The registry Peek (W4-15): an aside named by its title, never a dialog.
const peek = (page: Page) => page.locator('[data-slot="peek"]')
const bar = (page: Page) => page.getByTestId("queue-bulk-bar")
const highlighted = (page: Page) => page.locator(`${ROW}[data-highlighted]`).getAttribute("data-job")
const codes = (page: Page) => page.locator(ROW).evaluateAll((rows) => rows.map((row) => row.getAttribute("data-job")!))
const ticked = (page: Page) =>
  page.locator(ROW).evaluateAll((rows) => rows.filter((row) => row.querySelector('[role="checkbox"][aria-checked="true"]')).map((row) => row.getAttribute("data-job")!))
const toastNamed = (page: Page, title: string | RegExp) => page.locator('[data-slot="toast"]', { has: page.locator('[data-slot="toast-title"]', { hasText: title }) })
const resolved = (locator: Locator, name: string) =>
  locator.evaluate((element, variable) => {
    const probe = document.createElement("i")
    probe.style.color = `var(${variable})`
    element.append(probe)
    const value = getComputedStyle(probe).color
    probe.remove()
    return value
  }, name)

test.describe("ListRow on the job queue, desktop (W3-07)", () => {
  test.beforeEach(async ({ page }) => {
    await openQueue(page, "desktop")
  })

  test("a press anywhere on a row opens it; its pickers work in place and never open it", async ({ page }) => {
    const [, , third, , fifth] = await codes(page)
    const title = (await titleOf(page, third).innerText()).trim()
    // A press on the due date, which sits under the stretched title: the title takes it, the row opens.
    const due = (await rowOf(page, third).locator(".oq-due").boundingBox())!
    expect(await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.getAttribute("data-slot"), [due.x + due.width / 2, due.y + due.height / 2] as const)).toBe("list-row-title")
    await page.mouse.click(due.x + due.width / 2, due.y + due.height / 2)
    await expect(peek(page).locator("h2")).toHaveText(title)
    await expect(titleOf(page, third)).toHaveAttribute("aria-current", "true")
    // The open row takes the hover tone, not the selected fill (Δ-148).
    await page.mouse.move(0, 0)
    expect(await rowOf(page, third).evaluate((row) => getComputedStyle(row).backgroundColor)).toBe(await resolved(rowOf(page, third), "--interactive-hover"))
    // The fifth row's status Picker opens in place; picking applies with its toast; the peek stays.
    await statusOf(page, fifth).click()
    const popup = page.locator('[data-slot="picker-content"]')
    await expect(popup).toBeVisible()
    // The page behind a modal Picker is hidden from assistive technology, so read the pane itself.
    await expect(page.locator('[data-slot="peek"] h2')).toHaveText(title)
    const choice = popup.getByRole("option", { selected: false }).first()
    const label = (await choice.innerText()).trim()
    await choice.click()
    await expect(popup).toHaveCount(0)
    await expect(peek(page).locator("h2")).toHaveText(title)
    await expect(toastNamed(page, `Moved ${fifth} to ${label}`)).toBeVisible()
    // The row shows no code (D-75): the toast names the job by its title too (Δ-180).
    await expect(toastNamed(page, `Moved ${fifth} to ${label}`).locator('[data-slot="toast-description"]')).toHaveText((await titleOf(page, fifth).innerText()).trim())
    await expect(statusOf(page, fifth)).toContainText(label)
  })

  test("J and K move the highlight and the peek follows; X ticks, and the ticks stay apart from the highlight", async ({ page }) => {
    const order = await codes(page)
    const start = (await highlighted(page))!
    const at = order.indexOf(start)
    await page.keyboard.press("j")
    await expect.poll(() => highlighted(page)).toBe(order[at + 1])
    await expect(page.locator("#queue-list")).toHaveAttribute("data-keyboard", "")
    await expect(peek(page).locator("h2")).toHaveText((await titleOf(page, order[at + 1]).innerText()).trim())
    await page.keyboard.press("x")
    await expect(checkOf(page, order[at + 1])).toBeChecked()
    await expect(bar(page)).toBeVisible()
    await expect(bar(page)).toHaveAccessibleName("Actions for 1 job")
    await expect(bar(page)).toContainText("1 selected")
    await page.keyboard.press("k")
    await expect.poll(() => highlighted(page)).toBe(start)
    expect(await ticked(page)).toEqual([order[at + 1]])
    // A ticked row is the selected fill; the highlight is the hover tone with the ring.
    expect(await rowOf(page, order[at + 1]).evaluate((row) => getComputedStyle(row).backgroundColor)).toBe(
      await resolved(rowOf(page, order[at + 1]), "--interactive-selected"),
    )
  })

  // Δ-179 (the wave 3 skeptic's finding 1): with the peek open, a tick moves neither the highlight nor
  // the peek that follows it.
  test("with the peek open, a check press, a Shift+click and a Ctrl+click tick in place: the highlight and the peek stay", async ({ page }) => {
    const order = await codes(page)
    const open = (await highlighted(page))!
    const name = (await titleOf(page, open).innerText()).trim()
    await expect(titleOf(page, open)).toHaveAttribute("aria-current", "true")
    const others = order.filter((code) => code !== open)
    // No check shows at rest (W4-34): the mouse points at the row first, as a person does.
    await rowOf(page, others[2]).hover()
    await checkOf(page, others[2]).click()
    await titleOf(page, others[4]).click({ modifiers: ["Shift"] })
    await titleOf(page, others[6]).click({ modifiers: ["ControlOrMeta"] })
    expect((await ticked(page)).length).toBeGreaterThan(2)
    expect(await highlighted(page)).toBe(open)
    await expect(page.locator('#queue-list [data-slot="list-row-title"][aria-current="true"]')).toHaveCount(1)
    await expect(titleOf(page, open)).toHaveAttribute("aria-current", "true")
    await expect(peek(page).locator("h2")).toHaveText(name)
  })

  // Δ-179 (finding 2): the floating bar never hides the highlighted row as J walks the list.
  test("at 1280 x 600 with a row ticked, J stops every row above the floating bulk bar, the last one included", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 600 })
    await page.keyboard.press("x")
    await expect(bar(page)).toBeVisible()
    await expect(page.locator("#queue-list")).toHaveAttribute("style", /--bulk-bar-room/)
    const order = await codes(page)
    const from = order.indexOf((await highlighted(page))!)
    for (let i = from + 1; i < order.length; i++) {
      await page.keyboard.press("j")
      await expect.poll(() => highlighted(page)).toBe(order[i])
      await expect
        .poll(async () => {
          const row = (await rowOf(page, order[i]).boundingBox())!
          const top = (await bar(page).boundingBox())!.y
          return Math.round(row.y + row.height - top)
        }, { message: order[i] })
        .toBeLessThanOrEqual(0)
    }
    // The bar gone, the room goes with it.
    await page.keyboard.press("Escape")
    await page.keyboard.press("Escape")
    await expect(bar(page)).toHaveCount(0)
    await expect(page.locator("#queue-list")).not.toHaveAttribute("style", /--bulk-bar-room/)
  })

  // Δ-179 (finding 10): the fill means ticked (Δ-148), also on the open, highlighted or focused row.
  for (const theme of ["light", "dark"] as const) {
    test(`${theme}: a ticked row keeps the selected fill while it is open, highlighted and focused`, async ({ page }) => {
      await openQueue(page, "desktop", theme)
      const open = (await highlighted(page))!
      const row = rowOf(page, open)
      await page.keyboard.press("x")
      await page.mouse.move(0, 0)
      await expect(titleOf(page, open)).toHaveAttribute("aria-current", "true")
      const selected = await resolved(row, "--interactive-selected")
      expect(selected).not.toBe(await resolved(row, "--interactive-hover"))
      expect(await row.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(selected)
      await page.keyboard.press("j")
      await page.keyboard.press("k")
      await expect(titleOf(page, open)).toBeFocused()
      expect(await titleOf(page, open).evaluate((element) => element.matches(":focus-visible"))).toBe(true)
      expect(await row.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(selected)
    })
  }

  // With the peek closed, no tick opens it (with the peek open, Δ-179 above: it stays on its job).
  test("Ctrl+click ticks one row, Shift+click ticks the range from it, and neither opens a row", async ({ page }) => {
    const order = await codes(page)
    await page.keyboard.press("Escape")
    await expect(peek(page)).toHaveCount(0)
    await titleOf(page, order[1]).click({ modifiers: ["ControlOrMeta"] })
    expect(await ticked(page)).toEqual([order[1]])
    await titleOf(page, order[4]).click({ modifiers: ["Shift"] })
    expect(await ticked(page)).toEqual(order.slice(1, 5))
    await expect(bar(page)).toContainText("4 selected")
    await titleOf(page, order[2]).click({ modifiers: ["ControlOrMeta"] })
    expect(await ticked(page)).toEqual([order[1], order[3], order[4]])
    await expect(peek(page)).toHaveCount(0)
    // A press on a check ticks in place too.
    await checkOf(page, order[6]).click()
    expect(await ticked(page)).toEqual([order[1], order[3], order[4], order[6]])
    await expect(peek(page)).toHaveCount(0)
  })

  test("Escape closes a row's popup, then the peek, then the ticks, one per press", async ({ page }) => {
    const order = await codes(page)
    await titleOf(page, order[0]).click({ modifiers: ["ControlOrMeta"] })
    await titleOf(page, order[1]).click({ modifiers: ["ControlOrMeta"] })
    await statusOf(page, order[3]).click()
    const popup = page.locator('[data-slot="picker-content"]')
    await expect(popup).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(popup).toHaveCount(0)
    await expect(peek(page)).toBeVisible()
    expect(await ticked(page)).toHaveLength(2)
    await page.keyboard.press("Escape")
    await expect(peek(page)).toHaveCount(0)
    expect(await ticked(page)).toHaveLength(2)
    await page.keyboard.press("Escape")
    await expect.poll(() => ticked(page)).toEqual([])
    await expect(bar(page)).toHaveCount(0)
    await expect(page.locator('#queue-list [role="status"]')).toHaveText("Selection cleared")
  })

  test("a bulk Move applies at once; Undo puts back each row's status and the ticks; Ctrl+Z works after the toast closed", async ({ page }) => {
    const order = await codes(page)
    const pair = [order[0], order[1]]
    const statuses = async () => Promise.all(pair.map(async (code) => (await statusOf(page, code).innerText()).trim()))
    const was = await statuses()
    expect(was).not.toContain("Ready for pickup")
    for (const code of pair) await titleOf(page, code).click({ modifiers: ["ControlOrMeta"] })
    const move = async () => {
      await bar(page).getByTestId("bulk-move").click()
      await page.locator('[data-slot="picker-content"]').getByRole("option", { name: "Ready for pickup" }).click()
      await expect.poll(statuses).toEqual(["Ready for pickup", "Ready for pickup"])
      // Applied: the ticks clear and the bar leaves; the focus goes back to the list.
      await expect.poll(() => ticked(page)).toEqual([])
      await expect(bar(page)).toHaveCount(0)
    }
    await move()
    const shown = toastNamed(page, "Moved 2 jobs to Ready for pickup")
    await shown.getByRole("button", { name: /Undo/ }).click()
    await expect.poll(statuses).toEqual(was)
    await expect.poll(() => ticked(page)).toEqual(pair)
    await expect(bar(page)).toBeVisible()
    const undone = toastNamed(page, "Undone")
    await undone.locator('[data-slot="toast-close"]').click()
    await expect(undone).toHaveCount(0)
    // Again, and this time the toast closes before Ctrl+Z.
    await move()
    const again = toastNamed(page, "Moved 2 jobs to Ready for pickup")
    await again.locator('[data-slot="toast-close"]').click()
    await expect(again).toHaveCount(0)
    await expect(page.locator('[role="menu"], [data-slot="picker-content"]')).toHaveCount(0)
    await page.keyboard.press("Control+z")
    await expect.poll(statuses).toEqual(was)
    await expect(toastNamed(page, "Undone")).toBeVisible()
  })

  test("bulk Delete confirms first and clears the ticks; nothing to undo", async ({ page }) => {
    const order = await codes(page)
    for (const code of [order[2], order[3]]) await titleOf(page, code).click({ modifiers: ["ControlOrMeta"] })
    await bar(page).getByTestId("bulk-more").click()
    const menu = page.getByRole("menu", { name: "More actions" })
    expect((await menu.getByRole("menuitem").allInnerTexts()).map((text) => text.trim())).toEqual(["Archive", "Delete"])
    await menu.getByRole("menuitem", { name: "Delete" }).click()
    const confirm = page.getByRole("alertdialog", { name: "Delete 2 jobs" })
    await expect(confirm).toBeVisible()
    await confirm.getByRole("button", { name: "Delete 2 jobs" }).click()
    await expect(confirm).toHaveCount(0)
    for (const code of [order[2], order[3]]) await expect(rowOf(page, code)).toHaveCount(0)
    await expect(toastNamed(page, "Deleted 2 jobs")).toBeVisible()
    await expect(toastNamed(page, "Deleted 2 jobs").getByRole("button", { name: /Undo/ })).toHaveCount(0)
    expect(await ticked(page)).toEqual([])
  })

  test("the keyboard ring is drawn inside the row, on the focus colour, and leaves at the next press", async ({ page }) => {
    await page.keyboard.press("j")
    const code = (await highlighted(page))!
    const ring = () =>
      titleOf(page, code).evaluate((title) => {
        const after = getComputedStyle(title, "::after")
        return {
          outline: after.outlineStyle,
          width: after.outlineWidth,
          offset: after.outlineOffset,
          colour: after.outlineColor,
          box: [after.position, after.top, after.right, after.bottom, after.left],
          row: getComputedStyle(title.closest("li")!).position,
        }
      })
    const drawn = await ring()
    expect(drawn.outline).toBe("solid")
    expect(drawn.width).toBe("2px")
    // Inside: the outline sits at minus its width on a box that is the row's own (Δ-147), so the
    // pane's clip never cuts it.
    expect(drawn.offset).toBe("-2px")
    expect(drawn.box).toEqual(["absolute", "0px", "0px", "0px", "0px"])
    expect(drawn.row).toBe("relative")
    expect(drawn.colour).toBe(await resolved(rowOf(page, code), "--interactive-focus"))
    // A press outside the list (the trail's own page name; the h1 is out of sight from 768px, W4-29).
    await page.locator('[data-slot="breadcrumbs"] [aria-current="page"]').click()
    await expect(page.locator("#queue-list")).not.toHaveAttribute("data-keyboard", /.*/)
    expect((await ring()).outline).toBe("none")
  })

  test("with single keys off, J and X do nothing, and the arrows and Space still work", async ({ page }) => {
    const order = await codes(page)
    const start = (await highlighted(page))!
    await page.evaluate(() => document.documentElement.setAttribute("data-single-keys", "off"))
    await page.keyboard.press("j")
    await page.keyboard.press("x")
    await page.waitForTimeout(200)
    expect(await highlighted(page)).toBe(start)
    expect(await ticked(page)).toEqual([])
    await page.keyboard.press("ArrowDown")
    const next = order[order.indexOf(start) + 1]
    await expect.poll(() => highlighted(page)).toBe(next)
    await titleOf(page, next).focus()
    await page.keyboard.press(" ")
    await expect.poll(() => ticked(page)).toEqual([next])
  })

  test("the list is one Tab stop, the highlighted row's title", async ({ page }) => {
    const start = (await highlighted(page))!
    const stops = await page.locator("#queue-list").evaluate((list) =>
      [...list.querySelectorAll<HTMLElement>("a[href], button, input, [tabindex]")].filter((el) => el.tabIndex >= 0).map((el) => el.closest("li")?.getAttribute("data-job") + " " + el.dataset.slot),
    )
    expect(stops).toEqual([`${start} list-row-title`])
  })

  for (const theme of ["light", "dark"] as const) {
    test(`axe finds nothing on the list and the bulk bar, ${theme}`, async ({ page }) => {
      await openQueue(page, "desktop", theme)
      const order = await codes(page)
      for (const code of [order[0], order[2]]) await titleOf(page, code).click({ modifiers: ["ControlOrMeta"] })
      await expect(bar(page)).toBeVisible()
      await settle(page)
      const results = await new AxeBuilder({ page }).include("#queue-list").include('[data-testid="queue-bulk-bar"]').analyze()
      expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`)).toEqual([])
    })
  }
})

test.describe("ListRow on the job queue at 375 (W3-07)", () => {
  test.use({ hasTouch: true, isMobile: true })

  test("rows stack, the check waits for a long press, and the bulk bar floats above the toasts", async ({ page }) => {
    await openQueue(page, "mobile")
    const order = await codes(page)
    const first = rowOf(page, order[0])
    const box = async (locator: Locator) => (await locator.boundingBox())!
    const [title, due, status] = [await box(first.locator(".ud-list-row-title")), await box(first.locator(".oq-due")), await box(statusOf(page, order[0]))]
    expect(due.y).toBeGreaterThan(title.y + title.height - 1)
    // The status's 44px target reaches into the row's padding (W4-34: "using too much vertical"); its
    // line is the second.
    expect(status.y + status.height / 2).toBeGreaterThan(title.y + title.height)
    // Kaleb (W4-34): "the checkboxes  deefault dont appear". At rest no check and no room.
    const checkOpacity = () => checkOf(page, order[0]).evaluate((check) => getComputedStyle(check.closest('[data-slot="list-row-check"]')!).opacity)
    expect(await checkOpacity()).toBe("0")
    expect(Math.round(title.x - (await box(first)).x)).toBeLessThanOrEqual(16)
    await longPress(page, first.locator(".ud-list-row-title"))
    await expect(bar(page)).toBeVisible()
    await expect.poll(checkOpacity).toBe("1")
    expect(await ticked(page)).toEqual([order[0]])
    const shown = await box(bar(page))
    expect(shown.y + shown.height).toBeLessThanOrEqual(812)
    expect(shown.x).toBeGreaterThanOrEqual(15)
    expect(shown.x + shown.width).toBeLessThanOrEqual(375 - 15)
    // On a phone one action shows in the bar, the rest are in "•••".
    await expect(bar(page).getByTestId("bulk-move")).toBeVisible()
    await expect(bar(page).getByTestId("bulk-assign")).toHaveCount(0)
    // The bar lifts the toasts by its own inset; --toaster-inset-bottom is the page's (Δ-249).
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--bulk-bar-inset").trim())).not.toBe("")
    // A toast while rows stay ticked sits above the bar: a bulk Move clears the ticks, and its Undo
    // puts them back with the "Undone" toast. (In selection mode a tap on a row's status toggles the
    // row, so a row's own change cannot happen here: the next test.)
    await bar(page).getByTestId("bulk-move").tap()
    await page.locator('[data-slot="picker-content"]').getByRole("option", { selected: false }).first().tap()
    await expect.poll(() => ticked(page)).toEqual([])
    await toastNamed(page, /^Moved /).getByRole("button", { name: /Undo/ }).tap()
    await expect.poll(() => ticked(page)).toEqual([order[0]])
    await expect(bar(page)).toBeVisible()
    const toast = toastNamed(page, "Undone")
    await expect(toast).toBeVisible()
    await settle(page)
    const placed = await box(toast)
    const barNow = await box(bar(page))
    expect(placed.y + placed.height).toBeLessThanOrEqual(barNow.y + 1)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  })

  // Δ-249: a page with a standing bottom bar sets --toaster-inset-bottom and owns it. The BulkBar
  // lifts the toasts by its own --bulk-bar-inset, the Toaster takes the higher of the two, and the
  // page's value survives the bar closing.
  test("a page's own bottom bar keeps the toasts above it through a bulk action (Δ-249)", async ({ page }) => {
    await openQueue(page, "mobile")
    await page.evaluate(() => document.documentElement.style.setProperty("--toaster-inset-bottom", "120px"))
    const box = async (locator: Locator) => (await locator.boundingBox())!
    const ceiling = 812 - 120 - 16
    const order = await codes(page)
    await longPress(page, titleOf(page, order[0]))
    await expect(bar(page)).toBeVisible()
    await bar(page).getByTestId("bulk-move").tap()
    await page.locator('[data-slot="picker-content"]').getByRole("option", { selected: false }).first().tap()
    await expect.poll(() => ticked(page)).toEqual([])
    const moved = toastNamed(page, /^Moved /)
    await expect(moved).toBeVisible()
    await settle(page)
    const movedBox = await box(moved)
    expect(movedBox.y + movedBox.height).toBeLessThanOrEqual(ceiling)
    await moved.getByRole("button", { name: /Undo/ }).tap()
    await expect.poll(() => ticked(page)).toEqual([order[0]])
    // While the bar shows: the toast sits above the page's bar, the higher of the two.
    await expect(bar(page)).toBeVisible()
    const undone = toastNamed(page, "Undone")
    await expect(undone).toBeVisible()
    await settle(page)
    const undoneBox = await box(undone)
    expect(undoneBox.y + undoneBox.height).toBeLessThanOrEqual(ceiling)
    // Escape clears the ticks: the bar's inset goes, the page's stays.
    await page.keyboard.press("Escape")
    await expect.poll(() => ticked(page)).toEqual([])
    await expect(bar(page)).toHaveCount(0)
    const inset = (name: string) => page.evaluate((variable) => getComputedStyle(document.documentElement).getPropertyValue(variable).trim(), name)
    expect(await inset("--bulk-bar-inset")).toBe("")
    expect(await inset("--toaster-inset-bottom")).toBe("120px")
    // The next toast: a row's own status change.
    await statusOf(page, order[1]).tap()
    const choice = page.locator('[data-slot="picker-content"]').getByRole("option", { selected: false }).first()
    const label = (await choice.innerText()).trim()
    await choice.tap()
    const next = toastNamed(page, `Moved ${order[1]} to ${label}`)
    await expect(next).toBeVisible()
    await settle(page)
    const nextBox = await box(next)
    expect(nextBox.y + nextBox.height).toBeLessThanOrEqual(ceiling)
  })

  // Skeptic FIX-NOW 2 (Δ-215): "a long press on a row ... ticks it", and in selection mode "a tap
  // toggles a row", wherever on the row it lands. The status Picker stops its own pointer events, so
  // the row listens in the capture phase, and in selection mode the controls take no pointer.
  test("a long press on a row's status ticks the row and opens nothing; in selection mode a tap on another row's status toggles that row", async ({ page }) => {
    await openQueue(page, "mobile")
    const order = await codes(page)
    await longPress(page, statusOf(page, order[0]))
    await expect(bar(page)).toBeVisible()
    expect(await ticked(page)).toEqual([order[0]])
    await page.waitForTimeout(300)
    await expect(page.getByRole("listbox")).toHaveCount(0)
    await expect(page.locator('[data-slot="picker-content"]')).toHaveCount(0)
    await statusOf(page, order[1]).tap({ force: true })
    await expect.poll(() => ticked(page)).toEqual([order[0], order[1]])
    await expect(page.getByRole("listbox")).toHaveCount(0)
    await statusOf(page, order[1]).tap({ force: true })
    await expect.poll(() => ticked(page)).toEqual([order[0]])
    await expect(page.getByRole("listbox")).toHaveCount(0)
  })

  // Skeptic FIX-NOW 17: the stacked row is 70px in operations (the status's 44 reaches 7px into the
  // padding above and below, Δ-215), and selection mode moves nothing: the check takes the lead's place.
  test("in operations a stacked row is 70px, at rest and in selection mode", async ({ page }) => {
    await openQueue(page, "mobile")
    const order = await codes(page)
    const heights = () => page.locator(ROW).evaluateAll((rows) => rows.slice(0, 3).map((row) => Math.round(row.getBoundingClientRect().height)))
    expect(await heights()).toEqual([70, 70, 70])
    await longPress(page, titleOf(page, order[0]))
    await expect(bar(page)).toBeVisible()
    await settle(page)
    expect(await heights()).toEqual([70, 70, 70])
  })
})

// v5.1.0 (D-118 proposed, amends D-70; ECH-582): on a phone, where a list's rows stack, a row of two
// lines takes the row divider above it. A list of one-line rows keeps space only.
test.describe("Phone list separation (phone-list-separation, D-118)", () => {
  const topLine = (row: Locator) => row.evaluate((element) => getComputedStyle(element).borderTopWidth)

  test("rows of two lines are separated at 375 and not at 1280 (phone-list-separation, D-118)", async ({ page }) => {
    await openQueue(page, "mobile")
    const rows = page.locator(ROW)
    expect(await topLine(rows.first()), "the first row has nothing above it").toBe("0px")
    expect(await topLine(rows.nth(1))).toBe("1px")
    expect(await topLine(rows.nth(2))).toBe("1px")
    // The divider is the table's: --row-divider.
    const [line, divider] = await rows.nth(1).evaluate((element) => {
      const probe = document.createElement("span")
      probe.style.color = "var(--row-divider)"
      element.append(probe)
      const colour = getComputedStyle(probe).color
      probe.remove()
      return [getComputedStyle(element).borderTopColor, colour]
    })
    expect(line).toBe(divider)
    // A list of one-line rows (titles alone, in the same stylesheet) keeps space only.
    const oneLine = await page.evaluate(() => {
      const host = document.createElement("div")
      host.className = "ud-list-rows"
      host.innerHTML =
        '<ul aria-label="Une ligne"><li class="ud-list-row"><button type="button" class="ud-list-row-title">Brodeuse</button></li><li class="ud-list-row"><button type="button" class="ud-list-row-title">Presse</button></li></ul>'
      document.querySelector("#queue-list")!.after(host)
      const width = getComputedStyle(host.querySelectorAll("li")[1]).borderTopWidth
      host.remove()
      return width
    })
    expect(oneLine).toBe("0px")
    // At 1280 the rows are one line and keep space only (D-70).
    await page.setViewportSize({ width: 1280, height: 900 })
    await expect.poll(() => topLine(rows.nth(1))).toBe("0px")
  })

  test("the task tool's one-line rows keep space only at 375 (D-118)", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto("/?embed=1&page=task&design=operations&theme=light&viewport=mobile&tokens=current")
    const rows = page.locator(".ud-list-row.tt-row")
    await expect(rows.nth(1)).toBeVisible({ timeout: 30_000 })
    expect(await topLine(rows.nth(1))).toBe("0px")
  })
})

test.describe("Workbench pages (W3-05, W3-06)", () => {
  for (const name of ["list-row", "bulk-bar"]) {
    test(`axe finds nothing in any quadrant of ${name}`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 1000 })
      await openWorkbench(page, `component=${name}&quadrants=1`)
      await settle(page)
      const found: string[] = []
      for (const quadrant of ["presentation-light", "presentation-dark", "operations-light", "operations-dark"]) {
        const result = await new AxeBuilder({ page }).include(`[data-quadrant="${quadrant}"]`).exclude("iframe").analyze()
        for (const violation of result.violations) found.push(`${quadrant} ${violation.id} ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`)
      }
      // The phone's frames (wave 4, W4-34), one at a time, as workbench-coverage.spec.ts
      // reads them: a frame is part of a page, so the whole-page rules are off.
      const frames = page.locator("iframe[data-wbx-frame]")
      for (let i = 0; i < (await frames.count()); i++) {
        const frame = frames.nth(i)
        await frame.scrollIntoViewIfNeeded()
        await expect(frame).toHaveAttribute("data-ready", "", { timeout: 30_000 })
        // Each quadrant holds the same frames: name this one alone, so axe reads one document.
        await frame.evaluate((element, index) => element.setAttribute("data-axe-frame", String(index)), i)
        const result = await new AxeBuilder({ page })
          .include(`iframe[data-axe-frame="${i}"]`)
          .disableRules(["landmark-one-main", "page-has-heading-one", "region"])
          .analyze()
        for (const violation of result.violations) found.push(`frame ${i} ${violation.id} ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`)
      }
      expect(found).toEqual([])
    })

    test(`the ${name} matrix matches its baseline`, async ({ page }) => {
      // As the other matrix baselines: 1280, four quadrants. ListRow's single rows are narrow there
      // (their titles give way to the check's room first); the one-quadrant page shows them as they read.
      await page.setViewportSize({ width: 1280, height: 900 })
      const bench = await openWorkbench(page, `embed=1&component=${name}&quadrants=1&viewport=desktop`)
      await settle(page)
      await expect(bench.locator(".wb-quadrants")).toHaveScreenshot(`${name}-matrix.png`, {
        animations: "disabled",
        threshold: 0,
        maxDiffPixels: 100,
        timeout: 30_000,
      })
    })
  }

  // v5.1.0 (Δ-261, list-row-static): a row with nothing to open, a machine with its switch. Its title is
  // text: no hand, no hover tone, no press tone; its control works in place.
  test("a static row: no pointer cursor, no hover tone, its control still works (Δ-261)", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openWorkbench(page, "component=list-row")
    const cell = page.locator('td[data-wb-kind="react"][data-state="rest"][data-example="Nothing to open"]').first()
    const row = cell.locator('[data-slot="list-row"]')
    await expect(row).toHaveAttribute("data-static", "")
    const title = row.locator('[data-slot="list-row-title"]')
    expect(await title.evaluate((node) => node.tagName)).toBe("SPAN")
    await row.scrollIntoViewIfNeeded()
    const look = () =>
      row.evaluate((node) => ({
        row: getComputedStyle(node).cursor,
        title: getComputedStyle(node.querySelector('[data-slot="list-row-title"]')!).cursor,
        background: getComputedStyle(node).backgroundColor,
      }))
    const rest = await look()
    expect(rest.row).not.toBe("pointer")
    expect(rest.title).not.toBe("pointer")
    // Pointed at, on the title and on the meta under it: the same fill.
    await title.hover()
    await settle(page)
    expect((await look()).background).toBe(rest.background)
    await row.getByTestId("machine-state").hover()
    await settle(page)
    expect((await look()).background).toBe(rest.background)
    // Held down on the title: no press tone either.
    const box = (await title.boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await settle(page)
    expect((await look()).background).toBe(rest.background)
    await page.mouse.up()
    // Its control works in place.
    await row.getByRole("button", { name: "Arrêter" }).click()
    await expect(row.getByTestId("machine-state")).toHaveText("Arrêtée")
    await expect(row.getByRole("button", { name: "Démarrer" })).toBeVisible()
  })

  // v5.1.0 review (Kaleb, v510-list-static: "Looks good but the sélection box overlaps"): with its
  // control focused, a static row draws one ring, the control's, and that ring stays inside the row
  // instead of crossing the row's own ring and its edge.
  test("a static row: its control's ring stays inside the row, and the row's ring gives way to it (Δ-261)", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openWorkbench(page, "component=list-row")
    for (const kind of ["react", "static"]) {
      const cell = page.locator(`td[data-wb-kind="${kind}"][data-state="focus-visible"][data-example="Nothing to open"]`).first()
      const row = cell.locator(".ud-list-row")
      await row.scrollIntoViewIfNeeded()
      await settle(page)
      const look = await row.evaluate((node) => {
        const title = node.querySelector(".ud-list-row-title")!
        const control = node.querySelector(".ud-list-row-controls button")!
        const ring = getComputedStyle(control)
        const width = parseFloat(ring.outlineWidth) || 0
        const offset = parseFloat(ring.outlineOffset) || 0
        const box = control.getBoundingClientRect()
        const rowBox = node.getBoundingClientRect()
        const reach = width + offset
        return {
          rowRing: getComputedStyle(title, "::after").outlineStyle,
          controlRing: ring.outlineStyle,
          inside:
            box.top - reach >= rowBox.top - 0.5 &&
            box.bottom + reach <= rowBox.bottom + 0.5 &&
            box.right + reach <= rowBox.right + 0.5,
        }
      })
      expect(look.controlRing, kind).toBe("solid")
      expect(look.rowRing, kind).toBe("none")
      expect(look.inside, kind).toBe(true)
    }
  })

  // The same overlap on a row's check (v5.1.0 review, after Kaleb's note on v510-list-static): the
  // check is a 44px box in the row's start padding, 2px from its edge, so its ring, drawn outside the
  // box, crossed the row's edge and the row's own ring. The static ud-checkbox and ListRow's check alike.
  // Since v5.2.0 (P-06) the ring goes round the 20px square, not the 44px target: React's checkbox-box,
  // the static box's ::before.
  test("a row's check: its ring stays inside the row, and the row's ring gives way to it (v510-list-static)", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openWorkbench(page, "component=list-row")
    for (const kind of ["static", "react"]) {
      const cell = page.locator(`td[data-wb-kind="${kind}"][data-state="focus-visible"][data-example="Open in the peek"]`).first()
      const row = cell.locator(".ud-list-row")
      await row.scrollIntoViewIfNeeded()
      await settle(page)
      const look = await row.evaluate((node) => {
        const title = node.querySelector(".ud-list-row-title")!
        const check = node.querySelector(".ud-list-row-check :is(.ud-checkbox, [role=checkbox])")!
        const square = check.querySelector('[data-slot="checkbox-box"]')
        const ring = square ? getComputedStyle(square) : getComputedStyle(check, "::before")
        const reach = (parseFloat(ring.outlineWidth) || 0) + (parseFloat(ring.outlineOffset) || 0)
        const target = check.getBoundingClientRect()
        // The static square is its ::before, 20px centred in the target.
        const side = parseFloat(ring.width) || 20
        const box = square ? square.getBoundingClientRect() : new DOMRect(target.left + (target.width - side) / 2, target.top + (target.height - side) / 2, side, side)
        const rowBox = node.getBoundingClientRect()
        return {
          checkShown: getComputedStyle(check.closest(".ud-list-row-check")!).opacity,
          rowRing: getComputedStyle(title, "::after").outlineStyle,
          checkRing: ring.outlineStyle,
          targetRing: getComputedStyle(check).outlineStyle,
          inside:
            box.left - reach >= rowBox.left - 0.5 &&
            box.top - reach >= rowBox.top - 0.5 &&
            box.bottom + reach <= rowBox.bottom + 0.5 &&
            box.right + reach <= rowBox.right + 0.5,
        }
      })
      expect(look.checkShown, kind).toBe("1")
      expect(look.checkRing, kind).toBe("solid")
      expect(look.targetRing, kind).toBe("none")
      expect(look.rowRing, kind).toBe("none")
      expect(look.inside, kind).toBe(true)
    }
  })

  test("a whole list on the workbench: J, X, Shift+J and Escape inside it", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 })
    await openWorkbench(page, "component=list-row")
    // The first whole list with pickers (v5.1.0's machine row, a list of one, comes before it).
    const list = page
      .locator('[data-slot="list-rows"]')
      .filter({ has: page.locator('[data-slot="list-row-controls"]') })
      .filter({ hasText: "60 tuques avec écusson" })
      .first()
    const titles = list.locator('[data-slot="list-row-title"]')
    await titles.nth(0).focus()
    await page.keyboard.press("j")
    await expect(titles.nth(1)).toBeFocused()
    await page.keyboard.press("x")
    await page.keyboard.press("Shift+j")
    const checked = () => list.locator('[role="checkbox"][aria-checked="true"]').count()
    // The third row starts ticked; X ticks the second; Shift+J extends to the third.
    await expect.poll(checked).toBe(2)
    await page.keyboard.press("Escape")
    await expect.poll(checked).toBe(0)
  })
})
