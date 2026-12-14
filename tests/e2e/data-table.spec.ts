import fs from "node:fs"
import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Wave 3 slice 2 (W3-09 to W3-14, D-89 and D-95 proposed): DataTable on the production table, end to
// end. The sort, the groups and their sums, the density (compact 36 by default, 44 once the person
// chose regular), the sticky header and column both ways, 10,000 virtual rows (fewer than 80 in the
// page, the last aria-rowindex 10001, the focus kept while scrolling, Tab through 30 rows) and the
// phone list at 375 with its one-line Pagination (Kaleb, 2026-12-12: "Previous, Page 5 of 12, Next
// (Recommended)"). The unit rules are in tests/components/data-table.test.tsx and pagination.test.tsx.
// W3-14: the 10,000-row measurements are written to W3_PERF_LOG when it is set, and attached.

async function openTable(page: Page, { width = "desktop", theme = "light", extra = "" }: { width?: "desktop" | "mobile"; theme?: "light" | "dark"; extra?: string } = {}) {
  await page.setViewportSize(width === "desktop" ? { width: 1440, height: 1000 } : { width: 375, height: 812 })
  await page.goto(`/?embed=1&page=ops-table&design=operations&theme=${theme}&viewport=${width}&tokens=current${extra}`)
  await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
  await expect(page.locator("[data-job]").first()).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
}

const region = (page: Page) => page.getByRole("region", { name: "Production jobs" })
const ROW = '[data-slot="table"] tbody tr[data-job]'
const rowCount = (page: Page) => page.locator(ROW).count()
const cellTexts = (page: Page, column: number) => page.locator(ROW).evaluateAll((rows, index) => rows.map((row) => (row.children[index] as HTMLElement).innerText.trim()), column)

/** Group by none, from Display (W3-29 moved Group by there from the toolbar at the merge). */
async function ungroup(page: Page) {
  await page.getByRole("button", { name: "Display" }).click()
  await page.getByRole("dialog", { name: "Display" }).getByRole("combobox", { name: "Group by" }).selectOption("")
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog", { name: "Display" })).toHaveCount(0)
  await expect(page.locator('tr[data-row="group"]')).toHaveCount(0)
}

// The pane, not the search landmark that W3-20 also names "Jobs".
const PANE = '[data-slot="app-shell-pane"][aria-label="Jobs"]'

test.describe("DataTable on the production table at 1440", () => {
  test("sorts one column at a time, a figure column highest first", async ({ page }) => {
    await openTable(page)
    await ungroup(page)
    await expect(page.getByRole("columnheader", { name: /Due/ })).toHaveAttribute("aria-sort", "ascending")
    await page.getByRole("button", { name: "Client" }).click()
    await expect(page.getByRole("columnheader", { name: /Client/ })).toHaveAttribute("aria-sort", "ascending")
    await expect(page.getByRole("columnheader", { name: /Due/ })).not.toHaveAttribute("aria-sort", /.+/)
    // Column 2: the check, the code, then the client.
    const clients = await cellTexts(page, 2)
    expect(clients).toEqual([...clients].sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })))
    await page.getByRole("button", { name: "Qty" }).click()
    await expect(page.getByRole("columnheader", { name: /Qty/ })).toHaveAttribute("aria-sort", "descending")
    const qty = (await cellTexts(page, 5)).map((text) => Number(text.replace(/\D/g, "")))
    expect(qty).toEqual([...qty].sort((a, b) => b - a))
  })

  test("groups by status in its order, each heading with its fold, its count and its sum", async ({ page }) => {
    await openTable(page)
    const groups = page.locator('tr[data-row="group"]')
    expect(await groups.count()).toBeGreaterThan(1)
    // The grouped column hides: each heading names it.
    await expect(page.getByRole("columnheader", { name: /^Status/ })).toHaveCount(0)
    const first = groups.first()
    const fold = first.getByRole("button")
    await expect(fold).toHaveAttribute("aria-expanded", "true")
    // The fold reads "Waiting 5 jobs": its one figure is the count.
    const count = Number((await fold.innerText()).replace(/\D/g, ""))
    const body = page.locator(`#${await fold.getAttribute("aria-controls")}`)
    await expect(body.locator("tr[data-job]")).toHaveCount(count)
    // The heading's total is the sum of its rows' totals.
    const money = (text: string) => Number(text.replace(/[^\d.]/g, ""))
    const totalIndex = await page.locator('[data-slot="table"] thead th').evaluateAll((heads) => heads.findIndex((head) => (head as HTMLElement).innerText.trim() === "Total"))
    const rows = await body.locator("tr[data-job]").evaluateAll((trs, index) => trs.map((tr) => (tr.children[index] as HTMLElement).innerText), totalIndex)
    const sum = rows.reduce((total, text) => total + money(text), 0)
    expect(money(await first.locator("td").filter({ hasText: "$" }).first().innerText())).toBeCloseTo(sum, 2)
    await fold.click()
    await expect(fold).toHaveAttribute("aria-expanded", "false")
    await expect(body.locator("tr[data-job]")).toHaveCount(0)
  })

  test("rows are compact (36) by default and 44 once the person chose regular density", async ({ page }) => {
    const height = () => page.locator(ROW).first().evaluate((row) => (row as HTMLElement).offsetHeight)
    await openTable(page)
    expect(await height()).toBe(36)
    await openTable(page, { extra: "&density=standard" })
    expect(await height()).toBe(44)
  })

  for (const theme of ["light", "dark"] as const) {
    test(`${theme}: the header sticks on the pane's fill going down, the code column going sideways`, async ({ page }) => {
      await page.setViewportSize({ width: 1024, height: 700 })
      await page.goto(`/?embed=1&page=ops-table&design=operations&theme=${theme}&viewport=desktop&tokens=current`)
      await expect(page.locator(ROW).first()).toBeVisible({ timeout: 30_000 })
      const scroller = region(page)
      const head = page.locator('[data-slot="table"] thead th').nth(2)
      const pane = await page.locator(PANE).evaluate((el) => getComputedStyle(el).backgroundColor)
      // Down: the header stays at the region's top, on the pane's own fill (wave 1 issue 3).
      const top = (await scroller.boundingBox())!.y
      await scroller.evaluate((el) => (el.scrollTop = 400))
      await expect.poll(async () => Math.round((await head.boundingBox())!.y - top)).toBe(0)
      expect(await head.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(pane)
      // Sideways: the code column stays after the check column, on its row's fill, and draws its edge.
      await scroller.evaluate((el) => (el.scrollTop = 0))
      const code = page.locator(`${ROW} td[data-sticky-edge]`).first()
      const check = page.locator(`${ROW} [data-slot="data-table-check"]`).first()
      const before = (await code.boundingBox())!.x
      const scrollable = await scroller.evaluate((el) => el.scrollWidth - el.clientWidth)
      expect(scrollable, "the table is wider than the region at 1024").toBeGreaterThan(40)
      await scroller.evaluate((el) => (el.scrollLeft = 200))
      await expect(scroller).toHaveAttribute("data-scrolled", "true")
      expect(Math.round((await code.boundingBox())!.x)).toBe(Math.round(before))
      const checkBox = (await check.boundingBox())!
      expect(Math.round(checkBox.x + checkBox.width)).toBe(Math.round(before))
      expect(await code.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(pane)
      expect(await code.evaluate((el) => getComputedStyle(el, "::after").backgroundColor)).not.toBe("rgba(0, 0, 0, 0)")
      // A cell that is not sticky has scrolled under it.
      const client = page.locator(ROW).first().locator("td").nth(2)
      expect((await client.boundingBox())!.x).toBeLessThan(before)
    })
  }

  test("has no axe violations, grouped and ticked", async ({ page }) => {
    await openTable(page)
    await page.locator(`${ROW} button[role=checkbox]`).first().click()
    const results = await new AxeBuilder({ page }).include(PANE).analyze()
    expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`)).toEqual([])
  })
})

test.describe("10,000 virtual rows (W3-10, W3-14)", () => {
  test("renders fewer than 80 rows, places the last at aria-rowindex 10001, keeps the focus and Tabs through 30 rows", async ({ page }) => {
    await openTable(page, { extra: "&rows=10000" })
    await ungroup(page)
    const table = page.locator('[data-slot="table"]')
    await expect(table).toHaveAttribute("data-virtual", "true")
    await expect(table).toHaveAttribute("aria-rowcount", "10001")
    expect(await rowCount(page)).toBeLessThan(80)
    await expect(page.locator("tbody tr[data-spacer]").first()).toHaveAttribute("aria-hidden", "true")
    // Tab through 30 rows from the first check: the focus walks row by row and never leaves the table.
    await page.locator(`${ROW} button[role=checkbox]`).first().focus()
    const reached = new Set<string>()
    for (let press = 0; press < 400 && reached.size < 31; press += 1) {
      await page.keyboard.press("Tab")
      const at = await page.evaluate(() => document.activeElement?.closest("tr[aria-rowindex]")?.getAttribute("aria-rowindex") ?? null)
      expect(at, `Tab ${press + 1} stays in the rows`).not.toBeNull()
      reached.add(at!)
    }
    expect(reached.size).toBeGreaterThanOrEqual(31)
    expect(await rowCount(page)).toBeLessThan(80)
    // The focus is kept while the rows scroll away from it.
    const focused = await page.evaluate(() => document.activeElement?.closest("tr")?.getAttribute("aria-rowindex"))
    await region(page).evaluate((el) => (el.scrollTop = el.scrollHeight / 2))
    await page.waitForTimeout(200)
    expect(await page.evaluate(() => document.activeElement?.closest("tr")?.getAttribute("aria-rowindex"))).toBe(focused)
    expect(await rowCount(page)).toBeLessThan(80)
    // The end: the last row is 10001 (the header row is 1).
    await region(page).evaluate((el) => (el.scrollTop = el.scrollHeight))
    await expect.poll(() => page.locator(ROW).last().getAttribute("aria-rowindex")).toBe("10001")
    expect(await rowCount(page)).toBeLessThan(80)
  })

  test("W3-14: the first render, the rendered rows and the long tasks while scrolling", async ({ page }, info) => {
    const firstRow = async (rows: number) => {
      await page.setViewportSize({ width: 1440, height: 1000 })
      await page.goto(`/?embed=1&page=ops-table&design=operations&theme=light&viewport=desktop&tokens=current&rows=${rows}`)
      await page.locator(ROW).first().waitFor({ timeout: 30_000 })
      return page.evaluate(() => performance.now())
    }
    // Warm the server's cache, then measure 30 rows against 10,000: the difference is the rows' cost.
    await firstRow(30)
    const small = await firstRow(30)
    const large = await firstRow(10000)
    const rendered = await rowCount(page)
    // Two seconds of scripted scroll, a step a frame, with the long tasks counted.
    const scroll = await region(page).evaluate(
      (el) =>
        new Promise<{ longTasks: number; longest: number; frames: number }>((resolve) => {
          const tasks: number[] = []
          const observer = new PerformanceObserver((list) => list.getEntries().forEach((entry) => tasks.push(entry.duration)))
          observer.observe({ type: "longtask", buffered: false })
          const start = performance.now()
          let frames = 0
          const step = () => {
            frames += 1
            el.scrollTop += 120
            if (performance.now() - start < 2000) requestAnimationFrame(step)
            else {
              observer.disconnect()
              resolve({ longTasks: tasks.length, longest: Math.round(Math.max(0, ...tasks)), frames })
            }
          }
          requestAnimationFrame(step)
        }),
    )
    const afterScroll = await rowCount(page)
    const result = {
      when: new Date().toISOString(),
      firstRowMs: { rows30: Math.round(small), rows10000: Math.round(large), cost: Math.round(large - small) },
      renderedRows: { atLoad: rendered, afterScroll },
      scroll,
    }
    await info.attach("w3-14-perf.json", { body: JSON.stringify(result, null, 2), contentType: "application/json" })
    if (process.env.W3_PERF_LOG) fs.appendFileSync(process.env.W3_PERF_LOG, `${JSON.stringify(result)}\n`)
    // The hard gate: the rows in the page. The loose gate: 10,000 rows cost under a second to first render.
    expect(rendered).toBeLessThan(80)
    expect(afterScroll).toBeLessThan(80)
    expect(large - small, "10,000 rows reach the first row within a second of 30 rows").toBeLessThan(1000)
  })
})

test.describe("the production table at 375 (W3-13)", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`${theme}: stacked ListRows, 25 a page, the one-line Pagination`, async ({ page }) => {
      await openTable(page, { width: "mobile", theme })
      await expect(page.locator('[data-slot="table"]')).toHaveCount(0)
      const list = page.getByRole("list", { name: "Production jobs" })
      await expect(list.locator('[data-slot="list-row"]')).toHaveCount(25)
      const nav = page.getByRole("navigation", { name: "Pagination" })
      await expect(nav.locator(".ud-pagination-page")).toHaveText("Page 1 of 2")
      await expect(nav.locator(".ud-pagination-page")).toBeVisible()
      // One line: Previous, the page line, Next; the numbers hide under 768px.
      const boxes = await nav.locator(":scope > :visible").evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().top)))
      expect(boxes).toHaveLength(3)
      expect(new Set(boxes).size).toBe(1)
      await expect(nav.getByRole("button", { name: "Previous" })).toHaveAttribute("aria-disabled", "true")
      await nav.getByRole("button", { name: "Next" }).click()
      await expect(nav.locator(".ud-pagination-page")).toHaveText("Page 2 of 2")
      await expect(list.locator('[data-slot="list-row"]')).toHaveCount(5)
      const results = await new AxeBuilder({ page }).include(PANE).analyze()
      expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`)).toEqual([])
    })
  }
})

test.describe("the workbench pages (W3-09, W3-12)", () => {
  for (const name of ["data-table", "pagination"] as const) {
    test(`${name}: every example renders, without axe violations`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 1000 })
      await page.goto(`/?component=${name}&design=operations&theme=light`)
      const bench = page.getByTestId("workbench")
      await expect(bench).toBeVisible({ timeout: 30_000 })
      await expect(bench.locator(name === "data-table" ? '[data-slot="data-table"]' : 'nav[data-slot="pagination"]').first()).toBeVisible()
      const results = await new AxeBuilder({ page }).include('[data-testid="workbench"]').analyze()
      expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`)).toEqual([])
    })
  }
})
