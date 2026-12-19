import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import { NO_TOUCH_HOLD } from "./touch-reach"

// Wave 2 slice 3 (W2-24): the ops pages' actions, end to end. A change applies at once and the toast
// offers Undo for 8s; Ctrl+Z still puts it back after the toast closed (D-77 proposed; Kaleb, Q3:
// "Apply now, 8s Annuler toast (Recommended)"). A delete confirms first and is never on the undo
// stack (D-81). The task page's tick keeps its 3s hold, in French (D-65). The Toaster's own rules are
// in tests/e2e/overlays-slice3.spec.ts.

async function openPage(page: Page, name: string, width: "desktop" | "mobile", extra = "") {
  await page.setViewportSize(width === "desktop" ? { width: 1440, height: 1000 } : { width: 375, height: 812 })
  await page.goto(`/?embed=1&page=${name}&design=operations&theme=light&viewport=${width}&tokens=current${extra}`)
  await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
}

const toastNamed = (page: Page, title: string | RegExp) => page.locator('[data-slot="toast"]', { has: page.locator('[data-slot="toast-title"]', { hasText: title }) })

/** Closes a toast with its own button and waits for it to leave. */
async function closeToast(page: Page, title: string | RegExp) {
  const shown = toastNamed(page, title)
  await shown.locator('[data-slot="toast-close"]').click()
  await expect(shown).toHaveCount(0)
}

/**
 * Ctrl+Z once every menu and picker has closed. A key pressed inside an open popup stops there
 * (isolateEvent, Δ-121), so it never reaches the Toaster's listener; a person presses it after the
 * menu has gone.
 */
async function pressUndo(page: Page) {
  await expect(page.locator('[role="menu"], [data-slot="picker-content"]')).toHaveCount(0)
  await page.keyboard.press("Control+z")
}

/** Axe on the page with what is open, less what the page had before (its own known findings). */
async function newAxe(page: Page, before: Set<string>, include?: string) {
  const builder = new AxeBuilder({ page })
  const results = await (include ? builder.include(include) : builder).analyze()
  return results.violations.filter((violation) => !before.has(violation.id)).map((violation) => `${violation.id}: ${violation.help}`)
}
const axeIds = async (page: Page) => new Set((await new AxeBuilder({ page }).analyze()).violations.map((violation) => violation.id))

test.describe("Job queue (W2-24)", () => {
  test.beforeEach(async ({ page }) => {
    await openPage(page, "ops-queue", "desktop")
  })

  test("a row's menu: Archive applies with its toast, and Ctrl+Z puts the row back after the toast closed", async ({ page }) => {
    const row = page.locator("li[data-job]").nth(1)
    const code = (await row.getAttribute("data-job"))!
    const count = await page.locator("li[data-job]").count()
    await row.click({ button: "right" })
    const menu = page.getByTestId("queue-row-menu")
    await expect(menu).toBeVisible()
    // Destructive last, after a separator.
    const items = await menu.getByRole("menuitem").allInnerTexts()
    expect(items.map((text) => text.trim())).toEqual(["Open", "Move to", "Assign to", "Copy link", "Archive", "Delete"])
    await menu.getByRole("menuitem", { name: "Archive" }).click()
    await expect(page.locator(`li[data-job="${code}"]`)).toHaveCount(0)
    await expect(page.locator("li[data-job]")).toHaveCount(count - 1)
    const shown = toastNamed(page, `Archived ${code}`)
    await expect(shown.getByRole("button", { name: /Undo/ })).toBeVisible()
    await closeToast(page, `Archived ${code}`)
    await pressUndo(page)
    await expect(page.locator(`li[data-job="${code}"]`)).toHaveCount(1)
    await expect(toastNamed(page, "Undone")).toBeVisible()
  })

  test("a row's menu: Delete asks first, holds while it runs, and leaves nothing to undo", async ({ page }) => {
    const row = page.locator("li[data-job]").first()
    const code = (await row.getAttribute("data-job"))!
    await row.click({ button: "right" })
    await page.getByTestId("queue-row-menu").getByRole("menuitem", { name: "Delete" }).click()
    const confirm = page.getByRole("alertdialog", { name: `Delete ${code}` })
    await expect(confirm).toBeVisible()
    await expect(confirm.getByRole("button", { name: "Cancel" })).toBeFocused()
    const press = confirm.getByRole("button", { name: `Delete ${code}` })
    await press.click()
    await expect(press).toHaveAttribute("aria-busy", "true")
    await expect(confirm).toHaveCount(0)
    await expect(page.locator(`li[data-job="${code}"]`)).toHaveCount(0)
    await expect(toastNamed(page, `Deleted ${code}`)).toBeVisible()
    await expect(toastNamed(page, `Deleted ${code}`).getByRole("button", { name: /Undo/ })).toHaveCount(0)
    await page.locator("li[data-job]").first().locator('[data-slot="list-row-title"]').focus()
    await pressUndo(page)
    await page.waitForTimeout(300)
    await expect(page.locator(`li[data-job="${code}"]`)).toHaveCount(0)
  })

  // Skeptic FIX-NOW 4: the peek's "•••" closes onto the list as the row menu does. The peek shows
  // J-2418 at 1440.
  test("the peek's •••: Archive puts the focus on the next row; Delete then Cancel on the job's row; Escape back on •••", async ({ page }) => {
    const more = page.getByTestId("peek-more")
    const peekMenu = page.getByRole("menu", { name: "Actions for J-2418" })
    const title = (code: string) => page.locator(`li[data-job="${code}"] [data-slot="list-row-title"]`)
    const order = await page.locator("li[data-job]").evaluateAll((rows) => rows.map((row) => row.getAttribute("data-job")!))
    const next = order[order.indexOf("J-2418") + 1]
    // Escape on the menu: back on "•••".
    await more.click()
    await expect(peekMenu).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(peekMenu).toHaveCount(0)
    await expect(more).toBeFocused()
    // Delete, then Cancel by its button and by Escape: on the job's row.
    for (const close of ["button", "Escape"] as const) {
      await more.click()
      await peekMenu.getByRole("menuitem", { name: "Delete" }).click()
      const confirm = page.getByRole("alertdialog", { name: "Delete J-2418" })
      await expect(confirm).toBeVisible()
      // The keys are the confirm's once it holds the focus (on Cancel). On a loaded machine it shows a
      // moment before, and an Escape pressed then reaches the peek's "•••" under it and closes the peek.
      await expect(confirm.getByRole("button", { name: "Cancel" })).toBeFocused()
      if (close === "button") await confirm.getByRole("button", { name: "Cancel" }).click()
      else await page.keyboard.press("Escape")
      await expect(confirm).toHaveCount(0)
      await expect(title("J-2418")).toBeFocused()
    }
    // Archive: the job leaves, the focus is on the next row's title.
    await more.click()
    await peekMenu.getByRole("menuitem", { name: "Archive" }).click()
    await expect(page.locator('li[data-job="J-2418"]')).toHaveCount(0)
    await expect(title(next)).toBeFocused()
  })

  test("Copy link says so in a toast; the open menu and toast add no axe violation", async ({ page }) => {
    const before = await axeIds(page)
    const row = page.locator("li[data-job]").first()
    await row.click({ button: "right" })
    expect(await newAxe(page, before, '[data-testid="queue-row-menu"]')).toEqual([])
    await page.getByTestId("queue-row-menu").getByRole("menuitem", { name: "Copy link" }).click()
    await expect(toastNamed(page, "Link copied")).toBeVisible()
    expect(await newAxe(page, before, "[data-sonner-toaster]")).toEqual([])
  })
})

test.describe("Production table (W2-24)", () => {
  test.beforeEach(async ({ page }) => {
    await openPage(page, "ops-table", "desktop")
  })

  /** The group a job's row sits under (rows are grouped by status). */
  const groupOf = (page: Page, code: string) =>
    page.evaluate((jobCode) => {
      const row = [...document.querySelectorAll<HTMLTableRowElement>("tr[data-job]")].find((tr) => tr.cells[1]?.innerText.trim() === jobCode)
      let at: Element | null | undefined = row?.previousElementSibling
      while (at && !at.hasAttribute("data-row")) at = at.previousElementSibling
      return at?.textContent?.match(/^[A-Za-z ]+?(?=\d)/)?.[0].trim() ?? null
    }, code)
  const codesOf = async (page: Page, indexes: number[]) => {
    const rows = page.locator("tr[data-job]")
    return Promise.all(indexes.map(async (index) => (await rows.nth(index).locator("td").nth(1).innerText()).trim()))
  }

  test("bulk Move shows the toast, and Ctrl+Z after it closed puts every row back", async ({ page }) => {
    const codes = await codesOf(page, [0, 1, 4])
    const before = await Promise.all(codes.map((code) => groupOf(page, code)))
    for (const code of codes) await page.getByRole("checkbox", { name: `Select ${code}` }).click()
    await page.getByTestId("bulk-move").click()
    await page.locator('[data-slot="picker-content"]').getByRole("option", { name: "On hold" }).click()
    const title = "Moved 3 jobs to On hold"
    await expect(toastNamed(page, title)).toBeVisible()
    for (const code of codes) expect(await groupOf(page, code), code).toBe("On hold")
    await closeToast(page, title)
    await pressUndo(page)
    await expect.poll(() => Promise.all(codes.map((code) => groupOf(page, code)))).toEqual(before)
  })

  test("bulk Assign shows the toast, and Ctrl+Z puts every station back", async ({ page }) => {
    const codes = await codesOf(page, [0, 2])
    const before = await Promise.all(codes.map((code) => page.getByTestId(`station-${code}`).innerText()))
    for (const code of codes) await page.getByRole("checkbox", { name: `Select ${code}` }).click()
    await page.getByTestId("bulk-assign").click()
    const target = before.includes("Embroidery 2") ? "DTF press" : "Embroidery 2"
    await page.locator('[data-slot="picker-content"]').getByRole("option", { name: target }).click()
    await expect(toastNamed(page, `Assigned 2 jobs to ${target}`)).toBeVisible()
    for (const code of codes) await expect(page.getByTestId(`station-${code}`)).toContainText(target)
    await pressUndo(page)
    for (const [index, code] of codes.entries()) await expect(page.getByTestId(`station-${code}`)).toHaveText(before[index])
  })

  test("bulk Delete asks \"Delete 3 jobs\" first, and the rows go only after the confirm", async ({ page }) => {
    const codes = await codesOf(page, [0, 1, 2])
    for (const code of codes) await page.getByRole("checkbox", { name: `Select ${code}` }).click()
    await page.getByTestId("bulk-more").click()
    await page.getByRole("menuitem", { name: "Delete 3 jobs" }).click()
    const confirm = page.getByRole("alertdialog", { name: "Delete 3 jobs" })
    await expect(confirm).toBeVisible()
    await expect(confirm.getByRole("button", { name: "Cancel" })).toBeFocused()
    await confirm.getByRole("button", { name: "Cancel" }).click()
    await expect(confirm).toHaveCount(0)
    for (const code of codes) await expect(page.getByRole("checkbox", { name: `Select ${code}` })).toHaveCount(1)

    await page.getByTestId("bulk-more").click()
    await page.getByRole("menuitem", { name: "Delete 3 jobs" }).click()
    await page.getByRole("alertdialog", { name: "Delete 3 jobs" }).getByRole("button", { name: "Delete 3 jobs" }).click()
    await expect(page.getByRole("alertdialog")).toHaveCount(0)
    for (const code of codes) await expect(page.getByRole("checkbox", { name: `Select ${code}` })).toHaveCount(0)
    await expect(toastNamed(page, "Deleted 3 jobs")).toBeVisible()
  })

  test("a row's menu archives with its toast, and Ctrl+Z puts the row back", async ({ page }) => {
    const [code] = await codesOf(page, [3])
    const row = page.locator("tr[data-job]").nth(3)
    await row.locator("td").nth(3).click({ button: "right" })
    const menu = page.getByTestId("row-menu")
    await expect(menu).toBeVisible()
    const items = (await menu.getByRole("menuitem").allInnerTexts()).map((text) => text.trim())
    expect(items.at(-1), "Delete is last").toBe("Delete")
    expect(items.at(-2)).toBe("Archive")
    await menu.getByRole("menuitem", { name: "Archive" }).click()
    await expect(page.getByRole("checkbox", { name: `Select ${code}` })).toHaveCount(0)
    await expect(toastNamed(page, `Archived ${code}`)).toBeVisible()
    await pressUndo(page)
    await expect(page.getByRole("checkbox", { name: `Select ${code}` })).toHaveCount(1)
  })
})

test.describe("Project record (W2-24)", () => {
  test.beforeEach(async ({ page }) => {
    await openPage(page, "ops-record", "desktop")
  })

  test("the ••• menu holds Move to, Assign to, Copy link, Archive, then Delete job", async ({ page }) => {
    const before = await axeIds(page)
    const more = page.getByTestId("record-more")
    await expect(more).toHaveAccessibleName(/^More actions for /)
    await more.click()
    const menu = page.getByRole("menu", { name: /^Actions for / })
    await expect(menu).toBeVisible()
    const items = (await menu.getByRole("menuitem").allInnerTexts()).map((text) => text.trim())
    expect(items).toEqual(["Move to", "Assign to", "Copy link", "Archive", "Delete job"])
    expect(await newAxe(page, before, '[role="menu"]')).toEqual([])
    await menu.getByRole("menuitem", { name: "Copy link" }).click()
    await expect(toastNamed(page, "Link copied")).toBeVisible()
    await expect(more).toBeFocused()
  })

  test("Move to applies with its toast, and Ctrl+Z puts the status back", async ({ page }) => {
    const header = page.locator("header").filter({ has: page.getByTestId("record-more") })
    const statusBefore = await header.locator('[data-slot="badge"]').first().innerText()
    await page.getByTestId("record-more").click()
    await page.getByRole("menuitem", { name: "Move to" }).click()
    const statuses = page.getByRole("menu", { name: "Statuses" })
    const target = statuses.getByRole("menuitem").and(page.locator(":not([aria-disabled='true'])")).first()
    const targetName = (await target.innerText()).trim()
    await target.click()
    await expect(toastNamed(page, new RegExp(`^Moved .* to ${targetName}$`))).toBeVisible()
    await expect(header.locator('[data-slot="badge"]').first()).toHaveText(targetName)
    await pressUndo(page)
    await expect(header.locator('[data-slot="badge"]').first()).toHaveText(statusBefore)
  })

  test("Archive applies with its toast and Ctrl+Z after it closed; Delete job asks first and holds", async ({ page }) => {
    await page.getByTestId("record-more").click()
    await page.getByRole("menuitem", { name: "Archive" }).click()
    await expect(page.getByTestId("record-archived")).toBeVisible()
    const archived = toastNamed(page, /^Archived /)
    await expect(archived).toBeVisible()
    const title = (await archived.locator('[data-slot="toast-title"]').innerText()).trim()
    await closeToast(page, title)
    await pressUndo(page)
    await expect(page.getByTestId("record-archived")).toHaveCount(0)

    await page.getByTestId("record-more").click()
    await page.getByRole("menuitem", { name: "Delete job" }).click()
    const confirm = page.getByRole("alertdialog", { name: /^Delete / })
    await expect(confirm).toBeVisible()
    await expect(confirm.getByRole("button", { name: "Cancel" })).toBeFocused()
    const press = confirm.getByRole("button", { name: /^Delete / })
    await expect(press).toHaveAttribute("data-variant", "destructive")
    await page.keyboard.press("Escape")
    await expect(confirm).toHaveCount(0)
    await expect(page.getByTestId("record-more")).toBeFocused()
  })
})

/** A long press through the Chromium DevTools protocol: Base UI opens on its own 500ms timer. */
async function longPress(page: Page, point: { x: number; y: number }) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] })
  await page.waitForTimeout(700)
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
}

test.describe("Row menus on touch (W2-24)", () => {
  test.use({ hasTouch: true, isMobile: true })

  // Wave 4 (W4-34, Δ-215; Kaleb: "so long click to select then checkboxes appear"): on the queue's
  // phone rows a long press ticks the row and enters selection mode, so it no longer opens the row's
  // menu (W2-24's long press stays on the table, below). The menu is still a right click or the keys.
  test("a long press on a queue row at 375 ticks that row and opens no menu (W4-34)", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", NO_TOUCH_HOLD)
    await openPage(page, "ops-queue", "mobile")
    const row = page.locator("li[data-job]").nth(1)
    const title = (await row.locator('[data-slot="list-row-title"]').boundingBox())!
    await page.evaluate(() => {
      ;(window as unknown as { contextmenus: number }).contextmenus = 0
      document.addEventListener("contextmenu", () => ((window as unknown as { contextmenus: number }).contextmenus += 1), true)
    })
    await longPress(page, { x: title.x + Math.min(title.width / 2, 40), y: title.y + title.height / 2 })
    await expect(row.locator('[role="checkbox"]')).toHaveAttribute("aria-checked", "true")
    await expect(page.locator("#queue-list")).toHaveAttribute("data-selecting", "")
    await expect(page.getByTestId("queue-row-menu")).toHaveCount(0)
    expect(await page.evaluate(() => (window as unknown as { contextmenus: number }).contextmenus)).toBe(0)
  })

  test("a long press on a table row acts on that row, not the last right-clicked one", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", NO_TOUCH_HOLD)
    await page.setViewportSize({ width: 1024, height: 900 })
    await page.goto("/?embed=1&page=ops-table&design=operations&theme=light&viewport=desktop&tokens=current")
    await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
    const rows = page.locator("tr[data-job]")
    const first = (await rows.nth(0).locator("td").nth(1).innerText()).trim()
    const fourth = (await rows.nth(3).locator("td").nth(1).innerText()).trim()
    const menu = page.getByTestId("row-menu")
    await rows.nth(0).locator("td").nth(3).click({ button: "right" })
    await expect(menu).toHaveAccessibleName(`Actions for ${first}`)
    await page.keyboard.press("Escape")
    await expect(menu).toHaveCount(0)
    const box = (await rows.nth(3).locator("td").nth(3).boundingBox())!
    await longPress(page, { x: box.x + 8, y: box.y + box.height / 2 })
    await expect(menu).toBeVisible()
    await expect(menu).toHaveAccessibleName(`Actions for ${fourth}`)
    await expect(menu.locator('[data-slot="menu-label"]').first()).toHaveText(fourth)
  })
})

test.describe("Shop Floor's press screen at 375 (W2-24, Δ-143)", () => {
  test.use({ hasTouch: true, isMobile: true })

  test("Report a problem opens in the Drawer with a rounded top; Step done applies with the toast and Ctrl+Z puts it back", async ({ page }) => {
    await openPage(page, "ops-floor", "mobile")
    await page.getByRole("button", { name: "Report a problem" }).tap()
    const drawer = page.getByTestId("problem-drawer")
    await expect(drawer).toBeVisible()
    await drawer.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished.catch(() => undefined))))
    expect(await drawer.evaluate((el) => getComputedStyle(el).borderTopLeftRadius)).toBe("10px")
    expect((await drawer.boundingBox())!.width).toBeCloseTo(375, 0)
    await drawer.getByRole("button", { name: "Cancel" }).tap()
    await expect(drawer).toHaveCount(0)

    const stepNow = page.getByRole("region", { name: "Current job" })
    const before = await stepNow.innerText()
    await page.getByRole("button", { name: "Step done" }).tap()
    const done = toastNamed(page, / done on /)
    await expect(done).toBeVisible()
    await expect.poll(() => stepNow.innerText()).not.toBe(before)
    // No keycaps (v5.2.0, P-18); the Undo button stays.
    await expect(done.locator('[data-slot="kbd-group"]')).toHaveCount(0)
    await done.getByRole("button", { name: /Undo/ }).tap()
    await expect.poll(() => stepNow.innerText()).toBe(before)
  })

  // Kaleb, 2026-12-12: "Yep remove floor" (Δ-142) and "operations keep regular density but its for
  // mobile so take that in context" (Δ-143). The press screen is the operations profile at its normal
  // density, phone first: no data-density anywhere, its rows and controls the 44px touch targets.
  test("the press screen keeps the normal density on a phone: no floor, 44px targets, and the step toast's Undo and Close too", async ({ page }) => {
    await openPage(page, "ops-floor", "mobile")
    await expect(page.locator("[data-density]")).toHaveCount(0)
    const shell = page.locator('[data-slot="app-shell"]').first()
    const sizes = await shell.evaluate((el) => {
      const style = getComputedStyle(el)
      return { row: style.getPropertyValue("--row-height").trim(), control: style.getPropertyValue("--control-height").trim(), target: style.getPropertyValue("--touch-target-min").trim(), body: style.getPropertyValue("--text-body").trim() }
    })
    expect(sizes).toEqual({ row: "44px", control: "44px", target: "44px", body: "0.875rem" })
    const stepDone = (await page.getByRole("button", { name: "Step done" }).boundingBox())!
    expect(stepDone.height).toBeGreaterThanOrEqual(44)
    await page.getByRole("button", { name: "Step done" }).tap()
    const done = toastNamed(page, / done on /)
    await expect(done).toBeVisible()
    await expect(done).not.toHaveAttribute("data-density")
    for (const part of ["toast-action", "toast-close"]) {
      const size = (await done.locator(`[data-slot="${part}"]`).boundingBox())!
      expect(size.height, part).toBeGreaterThanOrEqual(44)
      expect(size.width, part).toBeGreaterThanOrEqual(44)
    }
  })
})

test.describe("Task tool in French (W2-24)", () => {
  test("a tick shows Annuler with the 3s bar; undone inside it, the task comes back; left alone, it stays done (what is sent: overlays-slice3.spec.ts)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto("/?embed=1&page=task&design=presentation&theme=light&viewport=desktop&tokens=current&lang=fr")
    await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
    const checks = page.locator('[data-slot="task-check"]')
    const name = (await checks.first().getAttribute("aria-label"))!
    await checks.first().click()
    const tick = toastNamed(page, `Fait : ${name}`)
    await expect(tick).toBeVisible()
    // The pointer on the toast holds its 3s window while it is checked.
    await tick.hover()
    await expect(tick).toHaveAttribute("lang", "fr")
    await expect(tick.getByRole("button", { name: /^Annuler/ })).toBeVisible()
    await expect(tick.getByRole("button", { name: "Fermer" })).toBeVisible()
    expect(await tick.locator('[data-slot="toast-countdown"]').evaluate((el) => getComputedStyle(el).animationDuration)).toBe("3s")
    await tick.getByRole("button", { name: /^Annuler/ }).click()
    await expect(page.getByRole("checkbox", { name })).toHaveAttribute("aria-checked", "false")
    await expect(toastNamed(page, "Annulé")).toBeVisible()

    // Left alone: the hold ends after 3s, the toast goes, and the task stays done.
    await page.mouse.move(0, 0)
    await expect(toastNamed(page, "Annulé")).toHaveCount(0, { timeout: 8000 })
    const second = (await checks.nth(1).getAttribute("aria-label"))!
    await checks.nth(1).click()
    const held = toastNamed(page, `Fait : ${second}`)
    await expect(held).toBeVisible()
    await expect(held).toHaveCount(0, { timeout: 6000 })
    await expect(page.getByRole("checkbox", { name: second })).toHaveCount(0)
  })
})
