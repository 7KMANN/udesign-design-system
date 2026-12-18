import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import { cell, defineEditGrid, focusCell, focused, grid, openCosts, settled, shown, toastNamed } from "./edit-grid"

// Wave 5 slice 4 (W5-20 to W5-24; D-112, Δ-235 to Δ-238 proposed): the edit grid in Chromium. The
// checks every engine shares are in edit-grid.ts; here the clipboard, the choice cell, the header and
// row menus, the delete's confirm, a new line, the widths kept over a reload, the hidden columns and
// Display, Ctrl+Y, axe, and the workbench page with its matrix baseline. Kaleb, undo: "Apply now, 8s
// Annuler toast (Recommended)"; a delete confirms first.

defineEditGrid("chromium")

const lineCount = (page: Page) => grid(page).locator('tbody th[scope="row"]').count()

test.describe("the edit grid, Chromium only", () => {
  test("Ctrl+C copies a cell's text and Ctrl+V pastes it into another, read as the column reads it", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await openCosts(page)
    await focusCell(page, 2, 4)
    await page.keyboard.press("Control+c")
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe("$1.85")
    await focusCell(page, 3, 4)
    await page.keyboard.press("Control+v")
    await expect.poll(() => shown(cell(page, 3, 4))).toBe("$1.85")
    await expect(toastNamed(page, "Unit cost: $1.85")).toBeVisible({ timeout: 10_000 })
    // A value the column cannot read refuses, with its message, and changes nothing.
    await page.evaluate(() => navigator.clipboard.writeText("a lot"))
    await focusCell(page, 4, 3)
    await page.keyboard.press("Control+v")
    await expect(cell(page, 4, 3).locator('[data-slot="edit-grid-message"]')).toHaveText("Invalid number")
    await expect.poll(() => shown(cell(page, 4, 3))).toBe("18")
    await expect.poll(() => focused(page)).toBe("4,3")
  })

  test("a choice cell: F2 gives its select the focus; a pick commits at once; Ctrl+Z, then Ctrl+Y", async ({ page }) => {
    await openCosts(page)
    await focusCell(page, 1, 1)
    await page.keyboard.press("F2")
    await expect.poll(() => focused(page)).toBe("1,1 editing")
    await cell(page, 1, 1).locator("select").selectOption("dtf")
    await expect.poll(() => focused(page)).toBe("1,1")
    await expect.poll(() => shown(cell(page, 1, 1))).toBe("DTF")
    await expect(toastNamed(page, "Method: DTF")).toBeVisible({ timeout: 10_000 })
    await page.keyboard.press("Control+z")
    await expect.poll(() => shown(cell(page, 1, 1)), { timeout: 10_000 }).toBe("Garment")
    await settled(page, /^Undone$/)
    await page.keyboard.press("Control+y")
    await expect.poll(() => shown(cell(page, 1, 1)), { timeout: 10_000 }).toBe("DTF")
    await expect(toastNamed(page, "Redone: Method: DTF")).toBeVisible()
  })

  test("Delete clears an optional cell and refuses a required one, in place", async ({ page }) => {
    await openCosts(page)
    await focusCell(page, 2, 2)
    await page.keyboard.press("Delete")
    await expect.poll(() => shown(cell(page, 2, 2))).toBe("")
    await expect(toastNamed(page, "Supplier: cleared")).toBeVisible({ timeout: 10_000 })
    await focusCell(page, 2, 0)
    await page.keyboard.press("Delete")
    await expect(cell(page, 2, 0)).toHaveAttribute("aria-invalid", "true")
    await expect(cell(page, 2, 0)).toHaveAccessibleDescription("Required")
    await expect.poll(() => shown(cell(page, 2, 0))).toBe("DTF transfer, left chest")
    await page.keyboard.press("ArrowDown")
    await expect(cell(page, 2, 0)).not.toHaveAttribute("aria-invalid", "true")
  })

  test("Shift+F10 opens the row's menu; Delete line confirms first, then the focus moves to the next line", async ({ page }) => {
    await openCosts(page)
    const before = await lineCount(page)
    await focusCell(page, 4, 3)
    await page.keyboard.press("Shift+F10")
    const menu = page.getByRole("menu", { name: "Actions for Caps, structured, sand" })
    await expect(menu).toBeVisible()
    await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute("role"))).toBe("menuitem")
    // Escape closes it and gives the cell back.
    await page.keyboard.press("Escape")
    await expect(menu).toHaveCount(0)
    await expect.poll(() => focused(page)).toBe("4,3")
    await page.keyboard.press("Shift+F10")
    await menu.getByRole("menuitem", { name: "Delete line" }).click()
    const confirm = page.getByRole("alertdialog", { name: "Delete the line “Caps, structured, sand”" })
    await expect(confirm).toBeVisible()
    await confirm.getByRole("button", { name: "Delete line" }).click()
    await expect(confirm).toHaveCount(0, { timeout: 10_000 })
    await expect.poll(() => lineCount(page)).toBe(before - 1)
    await expect.poll(() => shown(cell(page, 4, 0))).toBe("Embroidery, cap front")
    await expect.poll(() => focused(page)).toMatch(/^4,/)
  })

  test("Duplicate adds the copy under its line; Add a line opens a new line's first cell", async ({ page }) => {
    await openCosts(page)
    const before = await lineCount(page)
    await focusCell(page, 2, 3)
    await page.keyboard.press("Shift+F10")
    await page.getByRole("menu", { name: "Actions for DTF transfer, left chest" }).getByRole("menuitem", { name: "Duplicate" }).click()
    await expect.poll(() => lineCount(page)).toBe(before + 1)
    await expect.poll(() => shown(cell(page, 3, 0))).toBe("DTF transfer, left chest")
    await expect.poll(() => focused(page)).toMatch(/^3,/)
    await page.getByRole("button", { name: "Add a line" }).click()
    await expect.poll(() => lineCount(page)).toBe(before + 2)
    await expect.poll(() => focused(page)).toBe(`${before + 2},0 editing`)
    await page.keyboard.type("Thread, black")
    await page.keyboard.press("Enter")
    await expect.poll(() => shown(cell(page, before + 2, 0))).toBe("Thread, black")
    await expect.poll(() => focused(page)).not.toBe("body")
  })

  // The skeptic's pass (fix list item 5): the sticky "Line" header paints over the headers that scroll
  // under it.
  test("scrolled sideways, the sticky Line header stays over the headers under it", async ({ page }) => {
    await openCosts(page, 1280)
    await page.setViewportSize({ width: 820, height: 900 })
    const region = grid(page).locator("xpath=..")
    await region.evaluate((node) => node.scrollTo({ left: 200 }))
    await expect.poll(() => region.evaluate((node) => node.scrollLeft)).toBeGreaterThan(0)
    const z = await grid(page).evaluate((table) => {
      const head = [...table.querySelectorAll<HTMLElement>('thead th[data-grid-row="0"]')]
      return head.map((th) => Number(getComputedStyle(th).zIndex))
    })
    expect(z[0]).toBeGreaterThan(Math.max(...z.slice(1)))
    const corner = (await cell(page, 0, 0).boundingBox())!
    const hit = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest("th")?.getAttribute("data-grid-col"), { x: corner.x + corner.width - 6, y: corner.y + corner.height / 2 })
    expect(hit).toBe("0")
  })

  // The skeptic's pass (fix list item 22): ops-costs' columns fit the showcase's 1200 preview with its
  // sidebar open, so no header is cut ("Billable" was cut mid-word).
  test("in the 1200 preview with the sidebar open, every header is whole and the grid does not scroll", async ({ page }) => {
    // A screen-reader-only label (the actions column's) is 1px wide on purpose, so it is left out.
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto("/?page=ops-costs&design=operations&theme=light&viewport=desktop")
    // The inline preview: the page drawn in a 1200 box beside the showcase's sidebar.
    const costs = page.getByRole("grid", { name: "Cost lines for J-2431" })
    await expect(costs.first()).toBeVisible({ timeout: 30_000 })
    const headers = await costs.first().locator("thead th").evaluateAll((cells) =>
      cells.map((th) => ({ text: (th.textContent ?? "").trim(), cut: [th, ...th.querySelectorAll("*")].some((node) => node.clientWidth > 1 && node.scrollWidth > node.clientWidth + 1 && getComputedStyle(node).overflow !== "visible") })),
    )
    expect(headers.filter((header) => header.cut).map((header) => header.text)).toEqual([])
    expect(headers.map((header) => header.text)).toEqual(expect.arrayContaining(["Line", "Method", "Supplier", "Qty", "Unit cost", "Total", "Billable"]))
    const scroll = await costs.first().evaluate((table) => {
      const box = table.closest('[data-slot="table-container"]') as HTMLElement
      return box.scrollWidth - box.clientWidth
    })
    expect(scroll).toBeLessThanOrEqual(0)
  })

  test("Alt+Right widens a column by 16px, said aloud, and the width is kept over a reload", async ({ page }) => {
    await openCosts(page)
    const header = cell(page, 0, 4)
    const width = () => header.evaluate((node) => Math.round(node.getBoundingClientRect().width))
    const start = await width()
    await focusCell(page, 0, 4)
    await page.keyboard.press("Alt+ArrowRight")
    await page.keyboard.press("Alt+ArrowRight")
    await expect.poll(width).toBe(start + 32)
    await expect(page.getByRole("status").filter({ hasText: `Unit cost: ${start + 32} px` })).toHaveCount(1)
    await page.reload()
    await expect(grid(page)).toBeVisible({ timeout: 30_000 })
    await expect.poll(width).toBe(start + 32)
    // A pointer drag on the header's end narrows it, never past its minimum (96).
    const handle = header.locator('[data-slot="edit-grid-resize"]')
    const box = (await handle.boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x - 400, box.y + box.height / 2, { steps: 4 })
    await page.mouse.up()
    await expect.poll(width).toBe(96)
  })

  test("the header menu hides a column; Display brings it back; a sort marks its header", async ({ page }) => {
    await openCosts(page)
    await focusCell(page, 0, 2)
    await page.keyboard.press("Enter")
    const menu = page.getByRole("menu", { name: "Supplier column options" })
    await expect(menu).toBeVisible()
    await menu.getByRole("menuitem", { name: "Hide column" }).click()
    await expect(grid(page).getByRole("columnheader", { name: /Supplier/ })).toHaveCount(0)
    await expect.poll(() => focused(page)).toBe("0,1")
    await page.getByRole("button", { name: "Display" }).click()
    const display = page.getByRole("dialog", { name: "Display" })
    const supplier = display.getByRole("button", { name: "Supplier" })
    await expect(supplier).toHaveAttribute("aria-pressed", "false")
    await supplier.click()
    await page.keyboard.press("Escape")
    await expect(grid(page).getByRole("columnheader", { name: /Supplier/ })).toHaveCount(1)
    // Sort by Unit cost, highest first.
    await focusCell(page, 0, 4)
    await page.keyboard.press("Enter")
    await page.getByRole("menu", { name: "Unit cost column options" }).getByRole("menuitem", { name: "Sort descending" }).click()
    await expect(grid(page).locator('[data-grid-row="0"][data-grid-col="4"]')).toHaveAttribute("aria-sort", "descending")
    await expect.poll(() => shown(cell(page, 1, 0))).toBe("Digitizing, cap logo")
    await expect.poll(() => focused(page)).not.toBe("body")
  })

  test("axe: the grid at rest, with an editor open and with a message, in both themes", async ({ page }) => {
    for (const theme of ["light", "dark"]) {
      await page.setViewportSize({ width: 1280, height: 900 })
      await page.goto(`/?embed=1&page=ops-costs&design=operations&theme=${theme}&viewport=desktop&tokens=current`)
      await expect(grid(page)).toBeVisible({ timeout: 30_000 })
      const findings = async () =>
        (await new AxeBuilder({ page }).include('[data-slot="edit-grid"]').analyze()).violations.flatMap((violation) => violation.nodes.map((node) => `${violation.id} ${String(node.target[0])}`))
      expect(await findings(), `${theme} at rest`).toEqual([])
      await focusCell(page, 3, 3)
      await page.keyboard.type("x")
      await page.keyboard.press("Enter")
      await expect(cell(page, 3, 3).locator('[data-slot="edit-grid-message"]')).toBeVisible()
      expect(await findings(), `${theme} editing, invalid`).toEqual([])
    }
  })
})

// The workbench page: it opens, passes axe in all four quadrants, fits 375, and matches its baseline.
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

const QUADRANTS = ["presentation-light", "presentation-dark", "operations-light", "operations-dark"] as const

test.describe("the edit-grid workbench page", () => {
  test("its React rows, axe in every quadrant, and 375", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const bench = await openWorkbench(page, "component=edit-grid&design=operations&theme=light&quadrants=1")
    await expect(bench.getByRole("heading", { level: 1 })).toHaveText("EditGrid")
    const empty = await bench
      .locator('td[data-wb-cell][data-wb-kind="react"] .wbx-example')
      .evaluateAll((nodes) => nodes.filter((node) => node.childElementCount === 0).length)
    expect(empty).toBe(0)
    for (const quadrant of QUADRANTS) {
      const result = await new AxeBuilder({ page }).include(`[data-quadrant="${quadrant}"]`).exclude("iframe").analyze()
      expect(result.violations.map((violation) => `${violation.id} ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`), quadrant).toEqual([])
    }
    await page.setViewportSize({ width: 375, height: 812 })
    for (const view of ["design=operations&theme=dark", "design=presentation&theme=light"]) {
      await openWorkbench(page, `component=edit-grid&${view}`)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, `edit-grid at 375, ${view}`).toBeLessThanOrEqual(0)
    }
  })

  // v5.1.0 (Δ-266, proposed): the approval step of v510-money-3, as written for Kaleb. A click makes
  // the cell current and a typed key replaces its value; a double click opens the editor at the end of
  // "0,035", so typed figures would join it.
  test("the approval step: click Fil's 0,035 $, type 0,0045 and press Enter: it saves 0,005 (Δ-266)", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openWorkbench(page, "component=edit-grid&quadrants=1")
    const costs = page.getByRole("grid", { name: /^Coûts unitaires, / }).first()
    const at = (col: number) => costs.locator(`[data-grid-row="1"][data-grid-col="${col}"]`)
    const text = async (col: number) => (await shown(at(col))).replace(/\s/g, " ")
    expect(await text(0)).toBe("Fil, par 1 000 points")
    expect(await text(2)).toBe("0,035 $")
    await at(2).click()
    await page.keyboard.type("0,0045")
    await page.keyboard.press("Enter")
    await expect.poll(() => text(2), { timeout: 10_000 }).toBe("0,005 $")
    await expect(at(2)).not.toHaveAttribute("aria-invalid", "true")
    await expect(at(2).locator('[data-slot="edit-grid-message"]')).toHaveCount(0)
  })

  test("the edit-grid matrix matches its baseline", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const bench = await openWorkbench(page, "embed=1&component=edit-grid&quadrants=1&viewport=desktop")
    // The phone frames load their own page: wait for each to draw its list.
    await expect(bench.locator(".wbx-frame-loading")).toHaveCount(0, { timeout: 30_000 })
    await expect(bench.locator('[data-slot="spinner"]').first()).toBeVisible()
    // As tests/e2e/workbench-controls.spec.ts takes its matrices: exact colour, a few pixels of slack.
    await expect(bench.locator(".wb-quadrants")).toHaveScreenshot("edit-grid-matrix.png", { animations: "disabled", threshold: 0, maxDiffPixels: 100, timeout: 30_000 })
  })
})
