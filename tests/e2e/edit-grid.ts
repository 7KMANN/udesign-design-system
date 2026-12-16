import { expect, test, type BrowserName, type Locator, type Page } from "@playwright/test"
import { goto } from "./navigate"

// Wave 5 slice 4 (W5-20 to W5-24; D-112, Δ-235 to Δ-238 proposed): the edit grid on ?page=ops-costs,
// in one engine. One engine per spec file (edit-grid.spec.ts for Chromium, edit-grid-firefox.spec.ts,
// edit-grid-webkit.spec.ts), each with a top-level test.use({ browserName }), as wave4-engines.ts
// does. Here the keys, the commit, the refusal, the totals while a figure saves, the lock, undo and
// redo, and the 375 list and drawer, which every engine shares; edit-grid.spec.ts adds the clipboard,
// the menus, the widths, the hidden columns, axe and the matrix in Chromium. The page is English; the
// fake server waits FAKE_DELAY (800ms) on every save and refuses a unit cost change on "Digitizing,
// cap logo".
//
// Rows: 0 is the header; 1 Tees, 2 DTF left chest, 3 DTF full back, 4 Caps, 5 Embroidery cap front,
// 6 Digitizing (refused), 7 Aprons, 8 Embroidery apron chest, 9 Setup and proof (locked, F-1042),
// 10 Packing; 11 the totals. Columns: 0 Line, 1 Method, 2 Supplier, 3 Qty, 4 Unit cost, 5 Total,
// 6 Billable, 7 the row's menu.

export async function openCosts(page: Page, width = 1280) {
  await page.setViewportSize({ width, height: width < 768 ? 812 : 900 })
  const viewport = width < 768 ? "mobile" : "desktop"
  await goto(page, `/?embed=1&page=ops-costs&design=operations&theme=light&viewport=${viewport}&tokens=current`)
  await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
  await expect(page.locator('[data-slot="app-shell-header"]')).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
}

export const grid = (page: Page) => page.getByRole("grid", { name: "Cost lines for J-2431" })
export const cell = (page: Page, row: number, col: number) => grid(page).locator(`[data-grid-row="${row}"][data-grid-col="${col}"]`)
/** What has the focus: its row and column in the grid, or its tag and name outside it. */
export const focused = (page: Page) =>
  page.evaluate(() => {
    const element = document.activeElement
    if (!element || element === document.body) return "body"
    const place = element.closest("[data-grid-row]")
    if (place) return `${place.getAttribute("data-grid-row")},${place.getAttribute("data-grid-col")}${element.matches("input, select") ? " editing" : ""}`
    return `${element.tagName.toLowerCase()} ${element.getAttribute("aria-label") ?? (element as HTMLElement).innerText.trim().slice(0, 30)}`
  })
export const toastNamed = (page: Page, title: string | RegExp) =>
  page.locator('[data-slot="toast"]', { has: page.locator('[data-slot="toast-title"]', { hasText: title }) })
/** A cell's shown value, without the lock's hidden reason. */
export const shown = (target: Locator) => target.evaluate((node) => ((node.querySelector("[data-grid-value]") ?? node) as HTMLElement).innerText.trim())

/** Puts the focus on the grid's cell, as a click on it does; a header's button takes it without a press, which would open its menu. */
export async function focusCell(page: Page, row: number, col: number) {
  if (row === 0) await cell(page, row, col).locator("[data-grid-target]").focus()
  else await cell(page, row, col).click()
  await expect.poll(() => focused(page)).toBe(`${row},${col}`)
}

/** An undo or a redo is done once its toast says so: the save under it takes FAKE_DELAY. */
export const settled = (page: Page, title: "Undone" | "Redone" | RegExp) => expect(toastNamed(page, title).first()).toBeVisible({ timeout: 10_000 })

export function defineEditGrid(engine: BrowserName) {
  test.describe(`the edit grid in ${engine}`, () => {
    test("1280: one Tab stop; the arrows, Home, End and Ctrl+Home move the cursor and stop at the edges", async ({ page }) => {
      await openCosts(page)
      // One Tab stop: the first editable cell, the rest -1.
      await expect(grid(page).locator('[tabindex="0"]')).toHaveCount(1)
      await page.getByRole("button", { name: "Display" }).focus()
      await page.keyboard.press("Tab")
      await expect.poll(() => focused(page)).toBe("1,0")
      await page.keyboard.press("ArrowRight")
      await page.keyboard.press("ArrowRight")
      await page.keyboard.press("ArrowDown")
      await expect.poll(() => focused(page)).toBe("2,2")
      await page.keyboard.press("End")
      await expect.poll(() => focused(page)).toBe("2,7")
      await page.keyboard.press("ArrowRight")
      await expect.poll(() => focused(page)).toBe("2,7")
      await page.keyboard.press("Home")
      await expect.poll(() => focused(page)).toBe("2,0")
      await page.keyboard.press("Control+End")
      await expect.poll(() => focused(page)).toMatch(/^11,/)
      await page.keyboard.press("Control+Home")
      await expect.poll(() => focused(page)).toBe("0,0")
      await page.keyboard.press("ArrowUp")
      await expect.poll(() => focused(page)).toBe("0,0")
      // Tab leaves the grid; Shift+Tab comes back to the cell it left.
      await focusCell(page, 3, 3)
      await page.keyboard.press("Tab")
      await expect.poll(() => focused(page)).not.toMatch(/^\d+,\d+/)
      await page.keyboard.press("Shift+Tab")
      await expect.poll(() => focused(page)).toBe("3,3")
    })

    test("1280: a typed figure replaces, Enter commits and moves down; the save shows at once; Annuler, Ctrl+Z and Ctrl+Shift+Z", async ({ page }) => {
      await openCosts(page)
      await focusCell(page, 1, 3)
      await page.keyboard.type("30")
      await expect.poll(() => focused(page)).toBe("1,3 editing")
      await page.keyboard.press("Enter")
      await expect.poll(() => focused(page)).toBe("2,3")
      // Pending: the new value at once, with the spinner and aria-busy, until FAKE_DELAY passes.
      await expect(cell(page, 1, 3)).toHaveAttribute("aria-busy", "true")
      await expect.poll(() => shown(cell(page, 1, 3))).toBe("30")
      await expect(cell(page, 1, 3)).not.toHaveAttribute("aria-busy", "true", { timeout: 10_000 })
      await expect.poll(() => shown(cell(page, 1, 5))).toBe("$192.00")
      const toast = toastNamed(page, "Qty: 30")
      await expect(toast).toBeVisible()
      await expect(toast).toContainText("Tees, unisex, black")
      // Ctrl+Z on a cell (not a field) undoes; the focus stays in the grid.
      await page.keyboard.press("Control+z")
      await expect.poll(() => shown(cell(page, 1, 3)), { timeout: 10_000 }).toBe("24")
      await expect.poll(() => focused(page)).toBe("2,3")
      await settled(page, /^Undone$/)
      // Ctrl+Shift+Z redoes.
      await page.keyboard.press("Control+Shift+z")
      await expect(toastNamed(page, "Redone: Qty: 30")).toBeVisible({ timeout: 10_000 })
      await expect.poll(() => shown(cell(page, 1, 3))).toBe("30")
      // A second edit replaces the open toast (one group), each still its own step.
      await page.keyboard.type("12")
      await page.keyboard.press("Enter")
      await expect(toastNamed(page, "Qty: 12")).toBeVisible({ timeout: 10_000 })
      await expect(toastNamed(page, "Qty: 30")).toHaveCount(0)
      // Annuler (Undo) on the toast puts it back.
      await toastNamed(page, "Qty: 12").getByRole("button", { name: /^Undo/ }).click()
      await expect.poll(() => shown(cell(page, 2, 3)), { timeout: 10_000 }).toBe("24")
    })

    test("1280: Escape puts the value back; Tab commits and moves to the next editable cell; F2 keeps the text", async ({ page }) => {
      await openCosts(page)
      await focusCell(page, 4, 4)
      await page.keyboard.type("99")
      await page.keyboard.press("Escape")
      await expect.poll(() => focused(page)).toBe("4,4")
      await expect.poll(() => shown(cell(page, 4, 4))).toBe("$7.95")
      await page.keyboard.press("F2")
      await expect(cell(page, 4, 4).locator("input")).toHaveValue("7.95")
      await page.keyboard.press("Backspace")
      await page.keyboard.press("Backspace")
      await page.keyboard.type("50")
      // Tab skips the computed Total and lands on Billable.
      await page.keyboard.press("Tab")
      await expect.poll(() => focused(page)).toBe("4,6")
      await expect.poll(() => shown(cell(page, 4, 4))).toBe("$7.50")
      await expect.poll(() => shown(cell(page, 4, 5)), { timeout: 10_000 }).toBe("$135.00")
      // Space toggles the Billable box once.
      await page.keyboard.press("Space")
      await expect(cell(page, 4, 6).getByRole("checkbox")).toHaveAttribute("aria-checked", "false")
      // A bad figure stays in the editor, marked, with its message; Escape gives up.
      await page.keyboard.press("ArrowLeft")
      await page.keyboard.press("ArrowLeft")
      await page.keyboard.press("ArrowLeft")
      await expect.poll(() => focused(page)).toBe("4,3")
      await page.keyboard.type("lots")
      await page.keyboard.press("Enter")
      const input = cell(page, 4, 3).locator("input")
      await expect(input).toHaveAttribute("aria-invalid", "true")
      await expect(cell(page, 4, 3).locator('[data-slot="edit-grid-message"]')).toHaveText("Invalid number")
      await page.keyboard.press("Escape")
      await expect.poll(() => focused(page)).toBe("4,3")
      await expect.poll(() => shown(cell(page, 4, 3))).toBe("18")
    })

    test("1280: a refused save puts the value back, says why, and keeps the focus", async ({ page }) => {
      await openCosts(page)
      await focusCell(page, 6, 4)
      await page.keyboard.type("50")
      await page.keyboard.press("Enter")
      await expect.poll(() => shown(cell(page, 6, 4))).toBe("$50.00")
      const refusal = toastNamed(page, "Unit cost: not saved")
      await expect(refusal).toBeVisible({ timeout: 10_000 })
      await expect(refusal).toContainText("invoiced on F-1043")
      await expect.poll(() => shown(cell(page, 6, 4))).toBe("$45.00")
      await expect.poll(() => focused(page)).toBe("7,4")
      // Nothing went on the stack: Ctrl+Z has nothing of this grid to undo.
      await expect(toastNamed(page, "Unit cost: $50.00")).toHaveCount(0)
    })

    // Kaleb, question 69 (w5-q-totals, D-112): "Count it at once". While a figure saves (FAKE_DELAY),
    // the line's Total and the footer count it, as a spreadsheet does; a refused save puts both back.
    test("1280: while a figure saves, the line's Total and the footer count it; a refused save puts both back", async ({ page }) => {
      await openCosts(page)
      /** The cell's saving mark, the line's Total and the footer's, read at one instant. */
      const now = (row: number, col: number) =>
        grid(page).evaluate(
          (table, [row, col]) => {
            const at = (r: number, c: number) => table.querySelector<HTMLElement>(`[data-grid-row="${r}"][data-grid-col="${c}"]`)!
            const text = (node: HTMLElement) => ((node.querySelector("[data-grid-value]") ?? node) as HTMLElement).innerText.trim()
            return { saving: at(row, col).getAttribute("aria-busy") === "true", total: text(at(row, 5)), footer: text(at(11, 5)) }
          },
          [row, col],
        )
      expect(await now(1, 3)).toEqual({ saving: false, total: "$153.60", footer: "$780.50" })
      // Qty 24 to 30 on the tees: the Total and the footer change before the save returns.
      await focusCell(page, 1, 3)
      await page.keyboard.type("30")
      await page.keyboard.press("Enter")
      await expect.poll(() => now(1, 3)).toEqual({ saving: true, total: "$192.00", footer: "$818.90" })
      await expect(cell(page, 1, 3)).not.toHaveAttribute("aria-busy", "true", { timeout: 10_000 })
      expect(await now(1, 3)).toEqual({ saving: false, total: "$192.00", footer: "$818.90" })
      // The digitizing line's unit cost is refused: $50.00 counts while it saves, then both go back.
      await focusCell(page, 6, 4)
      await page.keyboard.type("50")
      await page.keyboard.press("Enter")
      await expect.poll(() => now(6, 4)).toEqual({ saving: true, total: "$50.00", footer: "$823.90" })
      await expect(toastNamed(page, "Unit cost: not saved")).toBeVisible({ timeout: 10_000 })
      await expect.poll(() => now(6, 4)).toEqual({ saving: false, total: "$45.00", footer: "$818.90" })
      await expect.poll(() => shown(cell(page, 6, 4))).toBe("$45.00")
    })

    test("1280: the invoiced line is read only, with its lock and reason", async ({ page }) => {
      await openCosts(page)
      const lock = cell(page, 9, 0).getByRole("button", { name: /On invoice F-1042/ })
      await expect(lock).toBeVisible()
      await expect(cell(page, 9, 0)).toHaveAccessibleDescription(/On invoice F-1042/)
      for (const col of [0, 1, 2, 3, 4, 6]) await expect(cell(page, 9, col)).toHaveAttribute("aria-readonly", "true")
      await focusCell(page, 9, 3)
      await page.keyboard.type("5")
      await page.keyboard.press("Enter")
      await expect(cell(page, 9, 3).locator("input")).toHaveCount(0)
      await expect.poll(() => shown(cell(page, 9, 3))).toBe("1")
      await expect.poll(() => focused(page)).not.toBe("body")
    })

    // The skeptic's pass (fix list items 8 and 21): what a cell that cannot change, or a required one
    // left empty, shows on screen, not only to a screen reader.
    test("1280: a key on the locked line shows its reason under the cell until the next move", async ({ page }) => {
      await openCosts(page)
      await focusCell(page, 9, 3)
      await page.keyboard.type("5")
      const notice = cell(page, 9, 3).locator('[data-slot="edit-grid-notice"]')
      await expect(notice).toBeVisible()
      await expect(notice).toHaveText(/^Read only: On invoice F-1042/)
      await expect(cell(page, 9, 3)).not.toHaveAttribute("aria-invalid", "true")
      await page.keyboard.press("ArrowLeft")
      await expect(page.locator('[data-slot="edit-grid-notice"]')).toHaveCount(0)
      // The lock's press shows it too: a tooltip never opens on touch.
      await cell(page, 9, 0).getByRole("button", { name: /On invoice F-1042/ }).click()
      await expect(cell(page, 9, 0).locator('[data-slot="edit-grid-notice"]')).toBeVisible()
    })

    test("1280: Add a line, then Escape, leaves the new line marked Required", async ({ page }) => {
      await openCosts(page)
      await page.getByRole("button", { name: "Add a line" }).click()
      await expect.poll(() => focused(page)).toBe("11,0 editing")
      await page.keyboard.press("Escape")
      await expect.poll(() => focused(page)).toBe("11,0")
      await expect(cell(page, 11, 0)).toHaveAttribute("aria-invalid", "true")
      await expect(cell(page, 11, 0).locator('[data-slot="edit-grid-message"]')).toHaveText("Required")
      // A danger outline, as a refused value has.
      const ring = await cell(page, 11, 0).evaluate((node) => getComputedStyle(node).outlineStyle)
      expect(ring).toBe("solid")
    })

    test.describe("at 375 on touch", () => {
      test.use({ hasTouch: true })

      test("375: a list and its totals, no sideways scroll; a line opens a full drawer that edits with Undo", async ({ page }) => {
        await openCosts(page, 375)
        await expect(page.getByRole("grid")).toHaveCount(0)
        const list = page.getByRole("list", { name: "Cost lines for J-2431" })
        await expect(list.getByRole("listitem")).toHaveCount(10)
        await expect(page.getByRole("region", { name: "Totals" })).toContainText("$780.50")
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
        const drawer = page.getByRole("dialog")
        // A fresh page's first tap can arrive with no click after it in Firefox (wave4-engines.ts).
        await expect(async () => {
          await list.getByRole("button", { name: "Caps, structured, sand", exact: true }).tap()
          await expect(drawer).toBeVisible({ timeout: 2_000 })
        }).toPass({ timeout: 15_000 })
        await expect(drawer).toHaveAttribute("data-size", "full")
        await expect(drawer.getByRole("heading", { name: "Caps, structured, sand" })).toBeVisible()
        await drawer.getByRole("button", { name: /Qty/ }).tap()
        const field = drawer.getByRole("textbox")
        await field.fill("20")
        await field.press("Enter")
        const toast = toastNamed(page, "Qty: 20")
        await expect(toast).toBeVisible({ timeout: 10_000 })
        await toast.getByRole("button", { name: /^Undo/ }).tap()
        await expect(drawer.getByRole("button", { name: /Qty/ })).toContainText("18", { timeout: 10_000 })
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
      })

      // The skeptic's pass (fix list items 6 and 7): the drawer's figure fields.
      test("375: the drawer's Qty is 16px and decimal; -3 keeps it open with its message, and no toast", async ({ page }) => {
        await openCosts(page, 375)
        const list = page.getByRole("list", { name: "Cost lines for J-2431" })
        const drawer = page.getByRole("dialog")
        await expect(async () => {
          await list.getByRole("button", { name: "Caps, structured, sand", exact: true }).tap()
          await expect(drawer).toBeVisible({ timeout: 2_000 })
        }).toPass({ timeout: 15_000 })
        await drawer.getByRole("button", { name: /Qty/ }).tap()
        const field = drawer.getByRole("textbox")
        await expect(field).toHaveAttribute("inputmode", "decimal")
        expect(await field.evaluate((node) => parseFloat(getComputedStyle(node).fontSize))).toBeGreaterThanOrEqual(16)
        await field.fill("-3")
        await field.press("Enter")
        await expect(field).toBeVisible()
        await expect(field).toHaveValue("-3")
        await expect(field).toHaveAttribute("aria-invalid", "true")
        await expect(drawer.getByText("A whole number, 0 or more")).toBeVisible()
        await expect(toastNamed(page, "Qty: not saved")).toHaveCount(0)
        await field.fill("20")
        await field.press("Enter")
        await expect(toastNamed(page, "Qty: 20")).toBeVisible({ timeout: 10_000 })
      })
    })
  })
}
