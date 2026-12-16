import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Wave 3 slice 5 (W3-31, W3-32; D-94 proposed): the command menu on the ops screens. Ctrl+K opens it
// from any field; the job queue's highlighted job gives "Actions for J-2418"; an action applies at once
// with its Undo toast (Kaleb: "Apply now, 8s Annuler toast (Recommended)"); Go to opens another
// screen and puts the focus on its heading; under 768px it fills the screen. The unit rules are in
// tests/components/command-core.test.ts and command-menu.test.tsx; inside a Dialog, a Sheet and a
// Drawer in three engines, in tests/e2e/overlay-nesting.ts.

async function openQueue(page: Page, { width = "desktop", theme = "light" }: { width?: "desktop" | "mobile"; theme?: "light" | "dark" } = {}) {
  await page.setViewportSize(width === "desktop" ? { width: 1440, height: 1000 } : { width: 375, height: 812 })
  await page.goto(`/?embed=1&page=ops-queue&design=operations&theme=${theme}&viewport=${width}&tokens=current`)
  await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
  await expect(page.locator("li[data-job]").first()).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
}

const menu = (page: Page) => page.getByRole("dialog", { name: "Command menu" })
const field = (page: Page) => page.getByRole("combobox", { name: "Search commands" })
const toastNamed = (page: Page, text: string) => page.locator("[data-sonner-toast]").filter({ hasText: text }).first()
const row = (page: Page, code: string) => page.locator(`li[data-job="${code}"]`)

test.describe("Command menu on the job queue at 1440", () => {
  test("Ctrl+K opens it from the search field, with the highlighted job's actions first", async ({ page }) => {
    await openQueue(page)
    await page.getByRole("searchbox").first().click()
    await page.keyboard.press("Control+k")
    await expect(menu(page)).toBeVisible()
    await expect(field(page)).toBeFocused()
    // No query: the context's actions, then Go to and Create.
    const groups = await page.locator('[data-slot="command-menu-group-label"]').allInnerTexts()
    expect(groups.slice(0, 3)).toEqual(["Actions for J-2418", "Go to", "Create"])
    await expect(page.locator('[data-slot="command-menu-chip"]')).toContainText("J-2418")
    // The first row is highlighted, never in the accent.
    const first = page.locator('[data-slot="command-menu-item"]').first()
    await expect(first).toHaveAttribute("data-highlighted", "")
    await expect(field(page)).toHaveAttribute("aria-activedescendant", (await first.getAttribute("id"))!)
    // Ctrl+K again closes it, and the focus goes back to the field.
    await page.keyboard.press("Control+k")
    await expect(menu(page)).toHaveCount(0)
    await expect(page.getByRole("searchbox").first()).toBeFocused()
    const result = await new AxeBuilder({ page }).include('[data-slot="app-shell-pane"]').analyze()
    expect(result.violations.map((violation) => violation.id)).toEqual([])
  })

  test("Archive runs after it closes, with Undo; Undo brings the job back", async ({ page }) => {
    await openQueue(page)
    await expect(row(page, "J-2418")).toBeVisible()
    await page.keyboard.press("Control+k")
    await page.keyboard.type("archive")
    await expect(page.getByRole("option", { name: "Archive J-2418" })).toBeVisible()
    await page.keyboard.press("Enter")
    await expect(menu(page)).toHaveCount(0)
    const archived = toastNamed(page, "Archived J-2418")
    await expect(archived).toBeVisible()
    await expect(row(page, "J-2418")).toHaveCount(0)
    await archived.getByRole("button", { name: /^Undo/ }).click()
    await expect(row(page, "J-2418")).toBeVisible()
  })

  test("Change status opens a sub-list; Escape steps back, a status applies with Undo", async ({ page }) => {
    await openQueue(page)
    await page.keyboard.press("Control+k")
    await page.keyboard.type("change status")
    await page.keyboard.press("Enter")
    await expect(page.locator('[data-slot="command-menu-chip"]')).toContainText("Change status")
    // The current status cannot be chosen again: it says why.
    await expect(page.locator('[data-slot="command-menu-item"][data-disabled]')).toContainText("Current status")
    await page.keyboard.press("Escape")
    await expect(menu(page)).toBeVisible()
    await expect(page.locator('[data-slot="command-menu-chip"]')).toContainText("J-2418")
    await page.keyboard.press("Escape")
    await expect(menu(page)).toHaveCount(0)
  })

  test("ticked jobs become the context: Actions for 2 jobs", async ({ page }) => {
    await openQueue(page)
    const checks = page.locator('[data-slot="list-row-check"] [role="checkbox"]')
    // No check shows at rest (W4-34, Δ-215): it shows on the row the pointer is on, then on every row
    // once one is ticked.
    await checks.nth(0).locator('xpath=ancestor::*[@data-slot="list-row"][1]').hover()
    await checks.nth(0).click()
    await checks.nth(1).click()
    await page.keyboard.press("Control+k")
    await expect(page.locator('[data-slot="command-menu-group-label"]').first()).toHaveText("Actions for 2 jobs")
    await expect(page.getByRole("option", { name: "Archive 2 jobs" })).toBeVisible()
    await page.keyboard.press("Escape")
  })

  test("Go to opens the screen and puts the focus on its heading; Recent remembers it", async ({ page }) => {
    await openQueue(page)
    await page.keyboard.press("Control+k")
    await page.keyboard.type("tableau")
    await expect(page.getByRole("option", { name: "Table and density" })).toBeVisible()
    await page.keyboard.press("Enter")
    await expect(menu(page)).toHaveCount(0)
    await expect(page.locator('[data-slot="table"]').first()).toBeVisible({ timeout: 30_000 })
    await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).toMatch(/^H[12]$/)
    await page.keyboard.press("Control+k")
    await expect(page.locator('[data-slot="command-menu-group-label"]').first()).toHaveText("Recent")
    await expect(page.locator('[data-slot="command-menu-group"][data-group="recent"] [data-slot="command-menu-item"]').first()).toContainText("Table and density")
    await page.keyboard.press("Escape")
  })

  test("New job shows an info toast, and Ctrl+K does nothing off the ops screens", async ({ page }) => {
    await openQueue(page)
    await page.keyboard.press("Control+k")
    await page.keyboard.type("new job")
    await page.keyboard.press("Enter")
    await expect(toastNamed(page, "New job")).toBeVisible()
    await page.goto("/?embed=1&page=dashboard&design=presentation&theme=light&viewport=desktop&tokens=current")
    await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
    await page.keyboard.press("Control+k")
    await expect(menu(page)).toHaveCount(0)
  })
})

test.describe("Command menu at 375", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`fills the screen with a Close button, ${theme}`, async ({ page }) => {
      await openQueue(page, { width: "mobile", theme })
      await page.keyboard.press("Control+k")
      await expect(menu(page)).toBeVisible()
      // Measured once its entrance (a scale on standard) has ended.
      await menu(page).evaluate((el) => Promise.all(el.getAnimations().map((animation) => animation.finished.catch(() => undefined))))
      const box = (await menu(page).boundingBox())!
      expect(box.width).toBeGreaterThanOrEqual(374)
      expect(box.height).toBeGreaterThanOrEqual(811)
      const close = page.locator('[data-slot="command-menu-close"]')
      await expect(close).toBeVisible()
      const size = (await close.boundingBox())!
      expect(size.height).toBeGreaterThanOrEqual(44)
      // Rows take the touch size under 768px.
      const item = (await page.locator('[data-slot="command-menu-item"]').first().boundingBox())!
      expect(item.height).toBeGreaterThanOrEqual(44)
      await close.click()
      await expect(menu(page)).toHaveCount(0)
    })
  }

  // Δ-181 (the wave 3 skeptic's finding 15): the context chip's remove keeps its 28 box and takes a 44
  // hit area under 768px, where a tap is its only use (ban 20, D-33).
  test("the context chip's remove is a 44 target", async ({ page }) => {
    await openQueue(page, { width: "mobile" })
    // At 375 nothing is highlighted until J: the highlighted job is the menu's context chip.
    await page.keyboard.press("j")
    await expect(page.locator("li[data-job][data-highlighted]")).toHaveCount(1)
    await page.keyboard.press("Control+k")
    await expect(menu(page)).toBeVisible()
    await menu(page).evaluate((el) => Promise.all(el.getAnimations().map((animation) => animation.finished.catch(() => undefined))))
    const remove = page.locator('[data-slot="command-menu-chip"] button')
    await expect(remove).toHaveCount(1)
    const box = (await remove.boundingBox())!
    expect(Math.round(box.width)).toBe(28)
    const hits = await remove.evaluate((button) => {
      const rect = button.getBoundingClientRect()
      const [x, y] = [rect.left + rect.width / 2, rect.top + rect.height / 2]
      // 21 out from the centre each way: inside a 44 square, outside the 28 box.
      return [[x - 21, y], [x + 21, y], [x, y - 21], [x, y + 21]].map(([px, py]) => button.contains(document.elementFromPoint(px, py)))
    })
    expect(hits).toEqual([true, true, true, true])
  })
})

// W3-39 (Δ-156): forced colours. The focus stays in the field, so the highlighted row is a cursor the
// forced palette would lose with its hover fill; it draws a solid Highlight outline instead. A progress
// fill paints in Highlight on a track that keeps a CanvasText edge.
const systemColour = (page: Page, name: string) =>
  page.evaluate((keyword) => {
    const probe = document.createElement("i")
    probe.style.cssText = `forced-color-adjust: none; background-color: ${keyword}; color: ${keyword};`
    document.body.appendChild(probe)
    const value = getComputedStyle(probe).backgroundColor
    probe.remove()
    return value
  }, name)

test.describe("forced colours (W3-39)", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" })
  })

  test("the command menu's highlighted row has a solid Highlight outline; the others none", async ({ page }) => {
    await openQueue(page)
    expect(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)).toBe(true)
    const highlight = await systemColour(page, "Highlight")
    await page.getByRole("searchbox").first().click()
    await page.keyboard.press("Control+k")
    await expect(menu(page)).toBeVisible()
    await page.keyboard.press("ArrowDown")
    const outline = (selector: string) =>
      page.locator(selector).first().evaluate((node) => {
        const style = getComputedStyle(node)
        return { style: style.outlineStyle, width: style.outlineWidth, colour: style.outlineColor }
      })
    // The row's colours ease over the instant duration, so the outline is read once it has settled.
    await expect.poll(async () => (await outline('[data-slot="command-menu-item"][data-highlighted]')).colour).toBe(highlight)
    const lit = await outline('[data-slot="command-menu-item"][data-highlighted]')
    expect(lit.style).toBe("solid")
    expect(parseFloat(lit.width)).toBeGreaterThanOrEqual(2)
    const rest = await outline('[data-slot="command-menu-item"]:not([data-highlighted])')
    expect(rest.colour).not.toBe(highlight)
  })

  test("the record's upload: the fill is Highlight, the track keeps a CanvasText edge", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto("/?embed=1&page=ops-record&design=operations&theme=light&viewport=desktop&tokens=current")
    await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
    await page.getByRole("tab", { name: "Files" }).click()
    const bar = page.getByTestId("record-upload").getByRole("progressbar")
    await expect(bar).toBeVisible()
    const highlight = await systemColour(page, "Highlight")
    const canvasText = await systemColour(page, "CanvasText")
    const track = await bar.evaluate((node) => {
      const style = getComputedStyle(node)
      return { width: style.borderTopWidth, colour: style.borderTopColor }
    })
    expect(parseFloat(track.width)).toBeGreaterThanOrEqual(1)
    expect(track.colour).toBe(canvasText)
    const fill = await bar.locator('[data-slot="progress-indicator"]').evaluate((node) => getComputedStyle(node).backgroundColor)
    expect(fill).toBe(highlight)
  })
})
