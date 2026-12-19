import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"
import { NO_TOUCH_HOLD } from "./touch-reach"

// Wave 2 slice 2 (W2-10 to W2-18, D-78 to D-80): the Menu, the ContextMenu and the Picker by the
// keyboard (plan 3.5), presses inside a row or a cell (Q2 "Title opens, controls work"), the long
// press and the phone form at 375 (W2-15), and the job queue and the production table that use them.
// The nesting checks in three engines live in tests/e2e/overlay-nesting.ts.

const fixture = (widget: string, extra = "") => `/fixtures.html?fixture=overlay-nesting&host=none&widget=${widget}${extra}`

async function openFixture(page: Page, widget: string, extra = "") {
  await page.goto(fixture(widget, extra))
  await expect(page.getByTestId("widget-trigger")).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
}

async function openPage(page: Page, name: string, theme: string, width: "desktop" | "mobile", extra = "") {
  await page.goto(`/?embed=1&page=${name}&design=operations&theme=${theme}&viewport=${width}&tokens=current${extra}`)
  await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
}

/** The text of the focused element, or its test id. */
const focused = (page: Page) => page.evaluate(() => (document.activeElement?.getAttribute("data-testid") ?? document.activeElement?.textContent ?? "").trim())
/** The highlighted option of an open Picker or Combobox. */
const highlighted = (popup: Locator) => popup.locator("[data-highlighted]").first().innerText()

test.describe("Menu by the keyboard (plan 3.5)", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openFixture(page, "menu")
  })

  test("Enter and Space open on the first item, Esc closes and the focus returns to the trigger", async ({ page }) => {
    const trigger = page.getByTestId("widget-trigger")
    const popup = page.getByTestId("widget-popup")
    for (const key of ["Enter", " "]) {
      await trigger.focus()
      await page.keyboard.press(key)
      await expect(popup).toBeVisible()
      await expect.poll(() => focused(page)).toBe("widget-item")
      await page.keyboard.press("Escape")
      await expect(popup).toHaveCount(0)
      await expect.poll(() => focused(page)).toBe("widget-trigger")
    }
  })

  test("Down opens on the first item, Up on the last; the list wraps; Home and End; typeahead", async ({ page }) => {
    const trigger = page.getByTestId("widget-trigger")
    const popup = page.getByTestId("widget-popup")
    await trigger.focus()
    await page.keyboard.press("ArrowDown")
    await expect(popup).toBeVisible()
    await expect.poll(() => focused(page)).toBe("widget-item")
    await page.keyboard.press("Escape")
    await expect(popup).toHaveCount(0)
    await trigger.focus()
    await page.keyboard.press("ArrowUp")
    await expect.poll(() => focused(page)).toBe("Delete")
    // The destructive item is last, after a separator; Down from it wraps to the first.
    await page.keyboard.press("ArrowDown")
    await expect.poll(() => focused(page)).toBe("widget-item")
    await page.keyboard.press("ArrowUp")
    await expect.poll(() => focused(page)).toBe("Delete")
    await page.keyboard.press("Home")
    await expect.poll(() => focused(page)).toBe("widget-item")
    await page.keyboard.press("End")
    await expect.poll(() => focused(page)).toBe("Delete")
    // Typeahead: the first item that starts with the letters.
    await page.keyboard.press("m")
    await expect.poll(() => focused(page)).toBe("widget-sub-trigger")
  })

  test("Right opens a submenu on its first item, Left closes it back to its trigger, Tab leaves the menu", async ({ page }) => {
    await page.getByTestId("widget-trigger").focus()
    await page.keyboard.press("Enter")
    await page.keyboard.press("ArrowDown")
    await expect.poll(() => focused(page)).toBe("widget-sub-trigger")
    await page.keyboard.press("ArrowRight")
    await expect(page.getByTestId("widget-sub-popup")).toBeVisible()
    await expect.poll(() => focused(page)).toBe("widget-sub-item")
    await page.keyboard.press("ArrowLeft")
    await expect(page.getByTestId("widget-sub-popup")).toHaveCount(0)
    await expect.poll(() => focused(page)).toBe("widget-sub-trigger")
    // Enter on an item runs it and closes the menu.
    await page.keyboard.press("ArrowUp")
    await page.keyboard.press("Enter")
    await expect(page.getByTestId("widget-popup")).toHaveCount(0)
    await expect(page.getByTestId("widget-ran")).toHaveText("1")
    // Tab closes the menu and moves on: the focus never stays in a closed popup.
    await page.getByTestId("widget-trigger").focus()
    await page.keyboard.press("Enter")
    await expect(page.getByTestId("widget-popup")).toBeVisible()
    await page.keyboard.press("Tab")
    await expect(page.getByTestId("widget-popup")).toHaveCount(0)
  })
})

test.describe("Picker by the keyboard (plan 3.5)", () => {
  test("the search takes the focus, arrows wrap, Home and End, Enter picks and the focus returns", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openFixture(page, "picker")
    const trigger = page.getByTestId("widget-trigger")
    const popup = page.locator('[data-slot="picker-content"]')
    await trigger.focus()
    await page.keyboard.press("Enter")
    await expect(popup).toBeVisible()
    await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute("data-slot"))).toBe("picker-input")
    // The chosen option is first, and the list does not reorder while open.
    const options = await popup.getByRole("option").allInnerTexts()
    expect(options[0]).toBe("Ready")
    expect(await highlighted(popup)).toBe(options[0])
    await page.keyboard.press("ArrowDown")
    expect(await highlighted(popup)).toBe(options[1])
    await page.keyboard.press("End")
    expect(await highlighted(popup)).toBe(options.at(-1))
    await page.keyboard.press("ArrowDown")
    expect(await highlighted(popup)).toBe(options[0])
    await page.keyboard.press("Home")
    expect(await highlighted(popup)).toBe(options[0])
    // Typing filters; nothing found says so in the page's language.
    await page.keyboard.type("zzz")
    await expect(popup.locator('[data-slot="picker-empty"]')).toHaveText("No results for “zzz”")
    for (let i = 0; i < 3; i++) await page.keyboard.press("Backspace")
    await page.keyboard.type("prod")
    await expect(popup.getByRole("option")).toHaveCount(1)
    await page.keyboard.press("Enter")
    await expect(popup).toHaveCount(0)
    await expect(trigger).toHaveAccessibleName("Status: In production")
    await expect.poll(() => focused(page)).toBe("widget-trigger")
    // Esc closes without a change, the focus back on the trigger.
    await page.keyboard.press("Enter")
    await expect(popup).toBeVisible()
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("Escape")
    await expect(popup).toHaveCount(0)
    await expect(trigger).toHaveAccessibleName("Status: In production")
    await expect.poll(() => focused(page)).toBe("widget-trigger")
  })
})

test.describe("ContextMenu (W2-12)", () => {
  test("Shift+F10 and the menu key open it at the row; Esc returns the focus to the row; the row never opens", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openFixture(page, "context-menu")
    const row = page.getByTestId("widget-trigger")
    const popup = page.getByTestId("widget-popup")
    for (const key of ["Shift+F10", "ContextMenu"]) {
      await row.focus()
      await page.keyboard.press(key)
      await expect(popup).toBeVisible()
      await expect(page.getByRole("menu", { name: "Actions for UD-1042" })).toBeVisible()
      // At the row: its top-left corner is inside the row's box, give or take the offset.
      const [r, p] = [(await row.boundingBox())!, (await popup.boundingBox())!]
      expect(p.x).toBeGreaterThanOrEqual(r.x - 1)
      expect(p.x).toBeLessThan(r.x + r.width)
      expect(p.y).toBeGreaterThanOrEqual(r.y)
      expect(p.y).toBeLessThan(r.y + r.height + 40)
      await page.keyboard.press("Escape")
      await expect(popup).toHaveCount(0)
      await expect.poll(() => focused(page)).toBe("widget-trigger")
    }
    await expect(page.getByTestId("widget-opened")).toHaveText("0")
  })

  test("a press on every item never opens the row under it, and the closing press lands on the backdrop", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openFixture(page, "context-menu", "&long=1")
    const row = page.getByTestId("widget-trigger")
    const popup = page.getByTestId("widget-popup")
    const box = (await row.boundingBox())!
    const items = await (async () => {
      await row.click({ button: "right", position: { x: 12, y: box.height / 2 } })
      await expect(popup).toBeVisible()
      const n = await popup.getByRole("menuitem").count()
      await page.keyboard.press("Escape")
      await expect(popup).toHaveCount(0)
      return n
    })()
    expect(items).toBeGreaterThan(3)
    for (let index = 0; index < items; index++) {
      await row.click({ button: "right", position: { x: 12, y: box.height / 2 } })
      await expect(popup).toBeVisible()
      const item = popup.getByRole("menuitem").nth(index)
      if ((await item.getAttribute("data-testid")) === "widget-sub-trigger") {
        await item.click()
        await page.getByTestId("widget-sub-item").click()
      } else await item.click()
      await expect(popup).toHaveCount(0)
    }
    // The closing press, over the row itself: the backdrop takes it.
    await row.click({ button: "right", position: { x: 12, y: box.height / 2 } })
    await expect(popup).toBeVisible()
    await page.mouse.click(box.x + box.width - 8, box.y + box.height / 2)
    await expect(popup).toHaveCount(0)
    await expect(page.getByTestId("widget-opened")).toHaveText("0")
  })
})

test.describe("phones (W2-15)", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })

  test("a long press opens the menu at the bottom edge; lifting the finger runs nothing; it fits at 375", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", NO_TOUCH_HOLD)
    await openFixture(page, "context-menu")
    const row = page.getByTestId("widget-trigger")
    const box = (await row.boundingBox())!
    const cdp = await page.context().newCDPSession(page)
    const point = { x: box.x + 24, y: box.y + box.height / 2 }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] })
    await page.waitForTimeout(700)
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
    const popup = page.getByTestId("widget-popup")
    await expect(popup).toBeVisible()
    await page.waitForTimeout(300)
    await expect(popup, "the lifting finger did not close it").toBeVisible()
    await expect(page.getByTestId("widget-ran")).toHaveText("0")
    await expect(page.getByTestId("widget-opened")).toHaveText("0")
    const p = (await popup.boundingBox())!
    expect(Math.round(p.x)).toBe(0)
    expect(Math.round(p.width)).toBe(375)
    expect(Math.round(p.y + p.height)).toBe(812)
    expect(p.height).toBeLessThanOrEqual(812 * 0.7 + 1)
    for (const height of await popup.getByRole("menuitem").evaluateAll((items) => items.map((item) => item.getBoundingClientRect().height))) {
      expect(height).toBeGreaterThanOrEqual(44)
    }
    await expect(page.locator('[data-slot="context-menu-handle"]')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    // A tap on the backdrop closes it, and the row under it stays shut.
    await page.touchscreen.tap(187, 40)
    await expect(popup).toHaveCount(0)
    await expect(page.getByTestId("widget-opened")).toHaveText("0")
  })

  for (const widget of ["menu", "picker"] as const) {
    test(`the ${widget} opens as a bottom sheet with 44px rows and fits at 375`, async ({ page }) => {
      await openFixture(page, widget)
      await page.getByTestId("widget-trigger").tap()
      const popup = widget === "menu" ? page.getByTestId("widget-popup") : page.locator('[data-slot="picker-content"]')
      await expect(popup).toBeVisible()
      await page.waitForTimeout(300)
      const p = (await popup.boundingBox())!
      expect(Math.round(p.width)).toBe(375)
      expect(Math.round(p.y + p.height)).toBe(812)
      const rows = popup.getByRole(widget === "menu" ? "menuitem" : "option")
      for (const height of await rows.evaluateAll((items) => items.map((item) => item.getBoundingClientRect().height))) expect(height).toBeGreaterThanOrEqual(44)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    })
  }
})

test.describe("job queue (W2-17)", () => {
  // Wave 3 (W3-20): the status filter is a chip's value Picker, added from "+ Filter".
  test("the status filter takes several choices, counts them, and a press on its options never opens a row", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openPage(page, "ops-queue", "light", "desktop", "&status=draft")
    // By its slot, not its role: the page behind the open modal Picker is hidden from assistive technology.
    const filter = page.locator('[data-slot="filter-chip"][data-field="status"] [data-slot="picker"]')
    const peekTitle = page.locator('[data-slot="peek"]').locator("h2")
    const before = await peekTitle.innerText()
    await filter.click()
    const popup = page.locator('[data-slot="picker-content"]')
    for (const name of ["In production", "Ready for pickup"]) await popup.getByRole("option", { name }).click()
    await expect(popup, "a multiple choice stays open").toBeVisible()
    // The page behind a modal Picker is hidden from assistive technology, so read the name itself.
    await expect(filter).toHaveAttribute("aria-label", "Status: 3 statuses")
    // The closing press, over the list: the backdrop takes it, no row opens.
    const row = page.locator('#queue-list [data-slot="list-row"]').first()
    const box = (await row.boundingBox())!
    await page.mouse.click(box.x + 40, box.y + box.height / 2)
    await expect(popup).toHaveCount(0)
    await expect(peekTitle).toHaveText(before)
    expect(await page.locator('#queue-list [data-slot="list-row"]').count()).toBeLessThan(14)
    // v5.2.0 (P-04): no keycap legend above the rows; the list names its keys (J, K, X, Enter and
    // Escape, W3-07), and the band says what the filter left of the view.
    await expect(page.locator('#queue-list [data-slot="kbd"], [data-testid="queue-count"] [data-slot="kbd"]')).toHaveCount(0)
    await expect(page.locator("#queue-list")).toHaveAttribute("aria-keyshortcuts", "J K X Enter Escape")
    await expect(page.getByTestId("queue-count")).toHaveText(/^\d+ of 14 jobs$/)
  })

  test("the peek's owner applies at once; Esc closes the Picker first, then the peek", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openPage(page, "ops-queue", "light", "desktop")
    const owner = page.getByTestId("peek-owner")
    await expect(owner).toHaveAccessibleName("Owner: Théo")
    await owner.click()
    const popup = page.locator('[data-slot="picker-content"]')
    await popup.getByRole("option", { name: "Samuel" }).click()
    await expect(popup).toHaveCount(0)
    // Shown at once (optimistic), saved after the preview's delay, then named in the activity.
    await expect(owner).toHaveAccessibleName("Owner: Samuel")
    await expect(page.locator('[data-slot="peek"]')).toContainText("gave it to Samuel")
    await owner.click()
    await expect(popup).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(popup).toHaveCount(0)
    await expect(page.locator('[data-slot="peek"]')).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(page.locator('[data-slot="peek"]')).toHaveCount(0)
  })

  for (const theme of ["light", "dark"] as const) {
    test(`${theme}: the open filter adds no axe violation`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 })
      await openPage(page, "ops-queue", theme, "desktop", "&status=draft")
      const before = await new AxeBuilder({ page }).analyze()
      await page.getByRole("group", { name: "Status filter" }).getByRole("combobox").click()
      await expect(page.locator('[data-slot="picker-content"]')).toBeVisible()
      const after = await new AxeBuilder({ page }).include('[data-slot="picker-content"]').analyze()
      const known = new Set(before.violations.map((violation) => violation.id))
      expect(after.violations.filter((violation) => !known.has(violation.id)).map((violation) => `${violation.id}: ${violation.help}`)).toEqual([])
    })
  }
})

test.describe("production table (W2-18)", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 })
    await openPage(page, "ops-table", "light", "desktop")
  })

  test("a station chip applies at once, and its options never tick the row", async ({ page }) => {
    const row = page.locator("tr[data-job]").first()
    const jobCode = (await row.locator("td").nth(1).innerText()).trim()
    const chip = page.getByTestId(`station-${jobCode}`)
    await chip.click()
    const popup = page.locator('[data-slot="picker-content"]')
    await popup.getByRole("option", { name: "Embroidery 2" }).click()
    await expect(popup).toHaveCount(0)
    await expect(chip).toHaveAccessibleName(`Station of ${jobCode}: Embroidery 2`)
    // Slice 3 (W2-24, D-77): the result is the undo toast's, not the status line's.
    await expect(page.locator('[data-slot="toast-title"]', { hasText: `Assigned ${jobCode} to Embroidery 2` })).toBeVisible()
    await expect(row).not.toHaveAttribute("data-state", "selected")
    // The closing press over another row's checkbox lands on the backdrop: nothing is ticked.
    await chip.click()
    await expect(popup).toBeVisible()
    const other = page.locator("tr[data-job] button[role=checkbox]").nth(4)
    const box = (await other.boundingBox())!
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    await expect(popup).toHaveCount(0)
    await expect(page.locator("tr[data-job][data-state=selected]")).toHaveCount(0)
  })

  test("the row menu names the count on a ticked row and moves them all; Esc puts the focus back on the row", async ({ page }) => {
    const boxes = page.locator("tr[data-job] button[role=checkbox]")
    for (const index of [0, 1, 2]) await boxes.nth(index).click()
    const row = page.locator("tr[data-job]").nth(1)
    const jobCode = (await row.locator("td").nth(1).innerText()).trim()
    await row.locator("td").nth(3).click({ button: "right" })
    const menu = page.getByTestId("row-menu")
    await expect(menu).toBeVisible()
    await expect(page.getByRole("menu", { name: "Actions for 3 jobs" })).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(menu).toHaveCount(0)
    await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute("aria-label"))).toBe(`Select ${jobCode}`)
    // Shift+F10 from the focused checkbox opens the same menu.
    await page.keyboard.press("Shift+F10")
    await expect(menu).toBeVisible()
    await menu.getByRole("menuitem", { name: "Move 3 jobs to" }).click()
    await page.getByRole("menuitem", { name: "Done" }).click()
    await expect(menu).toHaveCount(0)
    await expect(page.locator('[data-slot="toast-title"]', { hasText: "Moved 3 jobs to Done" })).toBeVisible()
    await expect(page.locator("tr[data-job][data-state=selected]")).toHaveCount(0)
    // An unticked row's menu acts on that row alone.
    const lone = page.locator("tr[data-job]:not([data-state=selected])").first()
    await lone.locator("td").nth(3).click({ button: "right" })
    await expect(menu.getByRole("menuitem", { name: "Move to", exact: true })).toBeVisible()
    await expect(menu.getByRole("menuitem", { name: "Copy link" })).toBeVisible()
    await page.keyboard.press("Escape")
  })

  test("the bulk bar's Move applies at once to the ticked rows, then clears them", async ({ page }) => {
    const boxes = page.locator("tr[data-job] button[role=checkbox]")
    await boxes.nth(0).click()
    await boxes.nth(1).click()
    const move = page.getByTestId("bulk-move")
    await expect(move).toHaveAccessibleName(/^Move 2 jobs to/)
    await move.click()
    const popup = page.locator('[data-slot="picker-content"]')
    await popup.getByRole("option", { name: "On hold" }).click()
    await expect(popup).toHaveCount(0)
    await expect(page.locator('[data-slot="toast-title"]', { hasText: "Moved 2 jobs to On hold" })).toBeVisible()
    await expect(page.locator("tr[data-job][data-state=selected]")).toHaveCount(0)
  })

  test("the open row menu adds no axe violation", async ({ page }) => {
    const before = await new AxeBuilder({ page }).analyze()
    await page.locator("tr[data-job]").first().locator("td").nth(3).click({ button: "right" })
    await expect(page.getByTestId("row-menu")).toBeVisible()
    const after = await new AxeBuilder({ page }).include('[data-testid="row-menu"]').analyze()
    const known = new Set(before.violations.map((violation) => violation.id))
    expect(after.violations.filter((violation) => !known.has(violation.id)).map((violation) => `${violation.id}: ${violation.help}`)).toEqual([])
  })
})

// v5.1.0 slice C (Δ-271 proposed): an option with a second line grows to 48, as a menu item's does
// (D-78), on a mouse in operations too, where a one-line option is 32. The workbench frame on its own.
test("a Picker option with a description is at least 48px high (Δ-271)", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 800 })
  await page.goto(`/?embed=1&page=system&design=operations&theme=light&viewport=desktop&tokens=current&component=picker&wbframe=${encodeURIComponent("picker:Open, a second line and a detail")}`)
  const popup = page.locator('[data-slot="picker-content"]')
  await expect(popup).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
  const described = popup.getByRole("option", { name: "Purolator Ground, $18.40" })
  await expect(described).toHaveAccessibleDescription("Door to door, signed for")
  const plain = popup.getByRole("option", { name: "Local courier, $9.00" })
  const [tall, short] = [(await described.boundingBox())!, (await plain.boundingBox())!]
  expect(tall.height).toBeGreaterThanOrEqual(47.5)
  expect(short.height, "an option with no second line keeps the control's height").toBeLessThan(47.5)
  // The second line under the label, the price at the end on the label's row.
  const label = (await described.locator("span.truncate").first().boundingBox())!
  const second = (await described.locator('[data-slot="picker-option-description"]').boundingBox())!
  const price = (await described.locator('[data-slot="picker-option-detail"]').boundingBox())!
  expect(second.y).toBeGreaterThanOrEqual(label.y + label.height - 0.5)
  expect(price.x).toBeGreaterThan(label.x + label.width)
  expect(price.x + price.width).toBeLessThanOrEqual(tall.x + tall.width)
})
