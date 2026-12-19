import fs from "node:fs"
import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Wave 3 slice 2 (W3-09 to W3-14, D-89 and D-95 proposed): DataTable on the production table, end to
// end. The sort, the groups and their sums, the density (compact 36 by default, 44 once the person
// chose regular), the sticky header and column both ways, 10,000 virtual rows (fewer than 80 in the
// page, the last aria-rowindex 10001, the focus kept while scrolling, Tab through 30 rows) and the
// phone list at 375 with its one-line Pagination (Kaleb, 2026-12-12: "Previous, Page 5 of 12, Next
// (Recommended)"). The unit rules are in tests/components/data-table.test.tsx and pagination.test.tsx.
// W3-14: the 10,000-row measurements, the medians of five runs and each run, are written to W3_PERF_LOG
// when it is set, and attached.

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

  // Δ-180 (the wave 3 skeptic's finding 13): the order in words that fit the column.
  test("the sort line says soonest first for the due date, A to Z for a name, highest first for a figure", async ({ page }) => {
    await openTable(page)
    const line = page.getByText(/^(Grouped by status, sorted|Sorted) by /)
    await expect(line).toHaveText("Grouped by status, sorted by due date, soonest first")
    await page.getByRole("button", { name: "Due" }).click()
    await expect(line).toHaveText(/due date, latest first$/)
    await page.getByRole("button", { name: "Client" }).click()
    await expect(line).toHaveText(/client, A to Z$/)
    await page.getByRole("button", { name: "Qty" }).click()
    await expect(line).toHaveText(/, highest first$/)
  })

  // Δ-180 (finding 4): the selection bar's close is not a second "Clear" beside the filter bar's.
  test("with a filter set and a row ticked, one button is named Clear; the selection's is Clear selection", async ({ page }) => {
    await openTable(page, { extra: "&status=waiting" })
    await page.locator(`${ROW} button[role=checkbox]`).first().click()
    await expect(page.getByRole("button", { name: "Clear", exact: true })).toHaveCount(1)
    await page.getByRole("button", { name: "Clear selection" }).click()
    await expect(page.locator(`${ROW} button[role=checkbox][aria-checked="true"]`)).toHaveCount(0)
  })

  // Δ-180 (finding 12): on touch a row is 44, its 44 controls overlapping the 1px line; 36 on a mouse.
  for (const touch of [true, false]) {
    test(`at 1024 ${touch ? "on touch every row is 44" : "on a mouse every row is 36"}`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width: 1024, height: 800 }, hasTouch: touch })
      const page = await context.newPage()
      await page.goto(`/?embed=1&page=ops-table&design=operations&theme=light&viewport=desktop&tokens=current`)
      await expect(page.locator(ROW).first()).toBeVisible({ timeout: 30_000 })
      expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(touch)
      const heights = await page.locator(ROW).evaluateAll((rows) => [...new Set(rows.map((row) => (row as HTMLElement).getBoundingClientRect().height))])
      expect(heights).toEqual([touch ? 44 : 36])
      await context.close()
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

  // A speed limit (@timing): it runs alone, after the main run (`npm run test:e2e:timing`, playwright.config.ts).
  // Judged by the median of five runs (Kaleb, 2026-12-18: "Judge by median of 5 runs (Recommended)"):
  // one run alone can cross the second on a machine that holds it at the median (DECISIONS round 33).
  test("W3-14: the first render, the rendered rows and the long tasks while scrolling", { tag: "@timing" }, async ({ page }, info) => {
    const firstRow = async (rows: number) => {
      await page.setViewportSize({ width: 1440, height: 1000 })
      await page.goto(`/?embed=1&page=ops-table&design=operations&theme=light&viewport=desktop&tokens=current&rows=${rows}`)
      await page.locator(ROW).first().waitFor({ timeout: 30_000 })
      return page.evaluate(() => performance.now())
    }
    // Warm the server's cache, then measure 30 rows against 10,000, five times each and in turn: the
    // difference of the two medians is the rows' cost.
    const RUNS = 5
    const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]
    await firstRow(30)
    const smalls: number[] = []
    const larges: number[] = []
    for (let run = 0; run < RUNS; run += 1) {
      smalls.push(await firstRow(30))
      larges.push(await firstRow(10000))
    }
    const small = median(smalls)
    const large = median(larges)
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
      firstRowMs: { rows30: Math.round(small), rows10000: Math.round(large), cost: Math.round(large - small), runs: { rows30: smalls.map(Math.round), rows10000: larges.map(Math.round) } },
      renderedRows: { atLoad: rendered, afterScroll },
      scroll,
    }
    await info.attach("w3-14-perf.json", { body: JSON.stringify(result, null, 2), contentType: "application/json" })
    if (process.env.W3_PERF_LOG) fs.appendFileSync(process.env.W3_PERF_LOG, `${JSON.stringify(result)}\n`)
    // The hard gate: the rows in the page. The loose gate: 10,000 rows cost under a second to first
    // render, the median of five runs against the median of five.
    expect(rendered).toBeLessThan(80)
    expect(afterScroll).toBeLessThan(80)
    expect(large - small, `10,000 rows reach the first row within a second of 30 rows, at the median of ${RUNS} runs`).toBeLessThan(1000)
  })
})

// Δ-180 (finding 8): the trimmed widths fit the grouped 10,000-row table in the 1440 pane.
test("with 10,000 rows the grouped table fits the pane at 1440", async ({ page }) => {
  await openTable(page, { extra: "&rows=10000" })
  await expect(page.locator('tr[data-row="group"]').first()).toBeVisible()
  const fit = await region(page).evaluate((scroller) => ({ wide: scroller.scrollWidth, pane: scroller.clientWidth }))
  expect(fit.wide).toBeLessThanOrEqual(fit.pane)
  const station = (await page.getByRole("columnheader", { name: /Station/ }).boundingBox())!
  expect(station.x + station.width).toBeLessThanOrEqual((await region(page).boundingBox())!.x + fit.pane + 1)
})

test.describe("the production table at 375 (W3-13)", () => {
  test.use({ hasTouch: true, isMobile: true })

  // Δ-180 (finding 6): the phone list keeps the desk's group order, Waiting first, not Done. Since
  // v5.2.0 (P-20) the groups keep their headings on a phone, and a row leaves its status to its heading.
  test("the first heading is the first group's, as on the desk, and its rows leave the status out", async ({ page }) => {
    await openTable(page)
    const firstGroup = (await page.locator('tr[data-row="group"]').first().getByRole("button").innerText()).replace(/\d.*$/s, "").trim()
    await openTable(page, { width: "mobile" })
    const heading = page.locator('[data-slot="data-table-phone"] [data-slot="list-row-group-toggle"]').first()
    await expect(heading).toContainText(firstGroup)
    expect(firstGroup).toBe("Waiting")
    await expect(page.locator('[data-slot="data-table-phone"] [data-slot="list-row-group"]').first().locator('[data-slot="list-row"]').first()).not.toContainText(firstGroup)
  })

  // Δ-180 (findings 3 and 5): one action shows in the bar, Assign is in "•••", nothing pans; the
  // Display sheet holds no visible properties, which a phone row does not show.
  test("one row ticked: Move, \"•••\" with Assign first, and Clear fit 375; the Display sheet has no properties", async ({ page }) => {
    await openTable(page, { width: "mobile" })
    const list = page.locator('[data-slot="data-table-phone"]')
    // Since wave 4 no check shows at rest on a phone; a long press ticks the row (W4-34, Δ-215).
    const title = (await list.locator('[data-slot="list-row"]').first().locator('[data-slot="list-row-title"]').boundingBox())!
    const point = { x: title.x + Math.min(title.width / 2, 40), y: title.y + title.height / 2 }
    const cdp = await page.context().newCDPSession(page)
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] })
    await page.waitForTimeout(650)
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
    await cdp.detach()
    await expect(list.locator('[data-slot="list-row"]').first().getByRole("checkbox")).toHaveAttribute("aria-checked", "true")
    const clear = page.getByRole("button", { name: "Clear selection" })
    await expect(clear).toBeVisible()
    const box = (await clear.boundingBox())!
    expect(box.x + box.width).toBeLessThanOrEqual(375)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
    // No scroller pans sideways, the view tabs' own scrolling strip apart.
    const panning = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>(".showcase-embed *")]
        .filter((element) => /auto|scroll/.test(getComputedStyle(element).overflowX) && element.scrollWidth > element.clientWidth + 1 && !element.closest("nav"))
        .map((element) => `${element.getAttribute("data-slot") ?? element.className}: ${element.scrollWidth}`),
    )
    expect(panning).toEqual([])
    await expect(page.getByRole("button", { name: /^Assign 1 job to/ })).toBeHidden()
    await page.getByRole("button", { name: "More actions for 1 job" }).tap()
    const assign = page.getByRole("menuitem", { name: "Assign 1 job to" })
    await expect(page.getByRole("menuitem").first()).toHaveText("Assign 1 job to")
    await assign.tap()
    await expect(page.getByRole("menu", { name: "Stations" })).toBeVisible()
    await page.keyboard.press("Escape")
    await page.keyboard.press("Escape")
    await clear.tap()
    await page.getByRole("button", { name: "Display" }).tap()
    const sheet = page.getByRole("dialog", { name: "Display" })
    await expect(sheet.getByRole("combobox", { name: "Group by" })).toBeVisible()
    await expect(sheet.getByText("Visible properties")).toHaveCount(0)
  })


  for (const theme of ["light", "dark"] as const) {
    test(`${theme}: stacked ListRows, 25 a page, the one-line Pagination`, async ({ page }) => {
      await openTable(page, { width: "mobile", theme })
      await expect(page.locator('[data-slot="table"]')).toHaveCount(0)
      // Grouped by status: one list per group since v5.2.0 (P-20); the page counts rows, not headings.
      const list = page.locator('[data-slot="data-table-phone"]')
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
  // Δ-180 (the wave 3 skeptic's finding 9): the loading bars are --secondary, off the table's surface in
  // every quadrant (operations light: --muted is the canvas); none in the check and "•••" cells.
  test("the loading rows' bars differ from the table's surface in each quadrant; the check and actions cells stay empty", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto("/?component=data-table&quadrants=1")
    const bench = page.getByTestId("workbench")
    await expect(bench.locator('[data-quadrant] [data-slot="skeleton"]').first()).toBeVisible({ timeout: 30_000 })
    const found = await bench.locator("[data-quadrant]").evaluateAll((quadrants) =>
      quadrants.flatMap((quadrant) =>
        [...quadrant.querySelectorAll('[data-slot="data-table"]')]
          .filter((table) => table.querySelector('[data-slot="skeleton"]'))
          .map((table) => {
            const region = table.querySelector('[data-slot="table-container"]')!
            const probe = document.createElement("i")
            probe.style.background = "var(--table-surface)"
            region.append(probe)
            const surface = getComputedStyle(probe).backgroundColor
            probe.remove()
            const bar = table.querySelector('[data-slot="skeleton"]')!
            const cells = [...bar.closest("tr")!.children]
            return {
              quadrant: quadrant.getAttribute("data-quadrant"),
              surface,
              bar: getComputedStyle(bar).backgroundColor,
              ends: [cells[0], cells[cells.length - 1]].map((cell) => cell.querySelector('[data-slot="skeleton"]') !== null),
            }
          }),
      ),
    )
    expect(found.map((item) => item.quadrant).sort()).toEqual(["operations-dark", "operations-light", "presentation-dark", "presentation-light"])
    for (const item of found) {
      expect(item.bar, item.quadrant!).not.toBe(item.surface)
      expect(item.ends, item.quadrant!).toEqual([false, false])
    }
  })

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
